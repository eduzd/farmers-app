/**
 * AI news agents (কৃষি সংবাদ).
 *
 * Each agent reads Bangla newspaper RSS feeds, keeps the stories whose title or summary mention one of
 * its topics (মাছ, কৃষি, ধান ...), opens each story's page for its text and photo, and has the admin's
 * AI (AI settings: chat model + Omni route key) write a short Bangla post from that text only. The post
 * ends with the paper's name and the story's link, and carries the story's photo.
 *
 * By default nothing is published by itself: posts wait in the admin's review list (Admin app > More >
 * AI news agents) where an admin edits, publishes or rejects them. An agent can be switched to publish
 * on its own. Posts appear in the chosen community's feed from the "কৃষি সংবাদ" account.
 *
 * Agents run on their own every few hours while the server is awake (Render's free plan sleeps when
 * nobody uses the app; the next run happens after it wakes), and an admin can run one now.
 *
 *  Admins  GET    /api/admin/manage/news                      agents, default feeds, communities, counts
 *          POST   /api/admin/manage/news/agents               {name, communityId, topics[], feeds[], autoPublish, active, intervalHours, maxPerRun}
 *          PUT    /api/admin/manage/news/agents/:id           same fields
 *          DELETE /api/admin/manage/news/agents/:id           (its published posts stay)
 *          POST   /api/admin/manage/news/agents/:id/run       run now, answers with what it found
 *          GET    /api/admin/manage/news/items?status=pending|published|rejected|skipped
 *          PUT    /api/admin/manage/news/items/:id            {title, content} edit before publishing
 *          POST   /api/admin/manage/news/items/:id/publish
 *          POST   /api/admin/manage/news/items/:id/reject
 */
import type { Express, Request, Response } from "express";
import crypto from "crypto";
import { sql } from "drizzle-orm";
import { db, dbReady } from "./db";
import { rows, iso, str, wrap, requireAdmin, audit } from "./platformRoutes";
import { runFeatureJson, AiError } from "./aiEngine";

export const NEWS_AUTHOR_ID = "farmers-news";
const NEWS_AUTHOR_NAME = "কৃষি সংবাদ";

export const DEFAULT_FEEDS: { name: string; url: string }[] = [
  { name: "প্রথম আলো", url: "https://www.prothomalo.com/feed/" },
  { name: "জাগো নিউজ", url: "https://www.jagonews24.com/rss/rss.xml" },
  { name: "রাইজিংবিডি", url: "https://www.risingbd.com/rss/rss.xml" },
  { name: "ঢাকা পোস্ট", url: "https://www.dhakapost.com/rss/rss.xml" },
];
export const DEFAULT_TOPICS = [
  "কৃষি", "কৃষক", "মাছ", "মৎস্য", "চিংড়ি", "চাষ", "ফসল", "ধান", "খামার", "পোল্ট্রি", "মুরগি", "হাঁস",
  "গবাদি", "গরু", "ছাগল", "সবজি", "বীজ", "সেচ", "সারের", "পশুখাদ্য", "মাছের খাদ্য",
];

const UA = "Mozilla/5.0 (compatible; FarmersNewsBot/1.0; +https://farmers-8y5j.onrender.com)";

let ready: Promise<void> | null = null;
export function ensureNews() {
  if (!ready) {
    ready = (async () => {
      await dbReady;
      await db.execute(sql`CREATE TABLE IF NOT EXISTS news_agents (
        id text PRIMARY KEY, name text NOT NULL, community_id text, topics jsonb NOT NULL DEFAULT '[]'::jsonb,
        feeds jsonb NOT NULL DEFAULT '[]'::jsonb, auto_publish boolean NOT NULL DEFAULT false, active boolean NOT NULL DEFAULT true,
        interval_hours integer NOT NULL DEFAULT 6, max_per_run integer NOT NULL DEFAULT 3, last_run_at timestamp,
        last_result text, created_at timestamp DEFAULT now())`);
      await db.execute(sql`CREATE TABLE IF NOT EXISTS news_items (
        id text PRIMARY KEY, agent_id text NOT NULL, url text NOT NULL, source text, title text, image text, content text,
        status text NOT NULL DEFAULT 'pending', post_id text, note text, article_at timestamp,
        reviewed_by text, reviewed_at timestamp, created_at timestamp DEFAULT now(), UNIQUE (agent_id, url))`);
      await db.execute(sql`CREATE INDEX IF NOT EXISTS news_items_status_idx ON news_items (status, created_at DESC)`);
      await db.execute(sql`ALTER TABLE news_agents ADD COLUMN IF NOT EXISTS author_id text NOT NULL DEFAULT 'farmers-news'`);
      // The account the posts come from.
      await db.execute(sql`INSERT INTO users (id, username, password, name, verified, role)
        VALUES (${NEWS_AUTHOR_ID}, 'farmers_news', ${"!" + crypto.randomBytes(24).toString("hex")}, ${NEWS_AUTHOR_NAME}, true, 'user')
        ON CONFLICT (id) DO NOTHING`);
    })().catch((e) => {
      ready = null;
      throw e;
    });
  }
  return ready;
}

// ------------------------------------------------------------------ fetching and reading
const decode = (s: string) =>
  s.replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
    .replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'")
    .replace(/&nbsp;/g, " ").replace(/&#(\d+);/g, (_m, n) => String.fromCharCode(Number(n)));
const stripTags = (s: string) => decode(s).replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/gi, " ").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
const tag = (x: string, name: string) => {
  const m = x.match(new RegExp(`<${name}[^>]*>([\\s\\S]*?)</${name}>`, "i"));
  return m ? decode(m[1]).trim() : "";
};

/** Only public web addresses (an admin can add feeds; this keeps them off the server's own network). */
export function safeUrl(u: string): string | null {
  try {
    const url = new URL(u);
    if (url.protocol !== "https:" && url.protocol !== "http:") return null;
    const h = url.hostname.toLowerCase();
    if (process.env.NEWS_ALLOW_LOCAL === "1" && h === "127.0.0.1") return url.toString();
    if (h === "localhost" || h.endsWith(".local") || h.endsWith(".internal") || /^(10|127|0)\./.test(h) || /^192\.168\./.test(h) ||
      /^172\.(1[6-9]|2\d|3[01])\./.test(h) || /^169\.254\./.test(h) || h.includes(":") || /^\d+$/.test(h)) return null;
    return url.toString();
  } catch {
    return null;
  }
}

async function fetchText(u: string, ms = 15000): Promise<string> {
  let url: string | null = safeUrl(u);
  if (!url) throw new Error("Not a public web address");
  const ctl = new AbortController();
  const t = setTimeout(() => ctl.abort(), ms);
  try {
    // Redirects are followed by hand so every hop is re-checked against safeUrl
    // (a public feed must not bounce the server onto its own network).
    for (let hop = 0; hop <= 5; hop++) {
      const r: any = await fetch(url as string, { headers: { "User-Agent": UA, Accept: "text/html,application/xml,application/rss+xml,*/*" }, signal: ctl.signal, redirect: "manual" });
      if (r.status >= 300 && r.status < 400) {
        const loc: string | null = r.headers.get("location");
        const next: string | null = loc ? safeUrl(new URL(loc, url as string).toString()) : null;
        if (!next) throw new Error("Redirect to a non-public address");
        url = next;
        continue;
      }
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
      const len = Number(r.headers.get("content-length") || 0);
      if (len > 3_000_000) throw new Error("Response too large");
      const text = await r.text();
      return text.slice(0, 1_500_000);
    }
    throw new Error("Too many redirects");
  } finally {
    clearTimeout(t);
  }
}

export type FeedItem = { title: string; link: string; description: string; image: string; date: string | null; source: string };

export function parseFeed(xml: string, source: string): FeedItem[] {
  const out: FeedItem[] = [];
  const blocks = xml.match(/<item[\s>][\s\S]*?<\/item>/gi) || xml.match(/<entry[\s>][\s\S]*?<\/entry>/gi) || [];
  for (const b of blocks.slice(0, 150)) {
    const title = stripTags(tag(b, "title"));
    let link = stripTags(tag(b, "link"));
    if (!link) link = (b.match(/<link[^>]+href="([^"]+)"/i) || [])[1] || "";
    const description = stripTags(tag(b, "description") || tag(b, "summary")).slice(0, 600);
    const image =
      (b.match(/<media:content[^>]+url="([^"]+)"/i) || [])[1] ||
      (b.match(/<media:thumbnail[^>]+url="([^"]+)"/i) || [])[1] ||
      (b.match(/<enclosure[^>]+url="([^"]+)"[^>]*type="image/i) || [])[1] ||
      (decode(b).match(/<img[^>]+src="([^"]+)"/i) || [])[1] || "";
    const d = tag(b, "pubDate") || tag(b, "published") || tag(b, "updated");
    const t = d ? Date.parse(d) : NaN;
    if (title && /^https?:\/\//.test(link)) out.push({ title, link: link.trim(), description, image: decode(image), date: Number.isFinite(t) ? new Date(t).toISOString() : null, source });
  }
  return out;
}

export const matchesTopics = (it: { title: string; description: string }, topics: string[]) => {
  const hay = `${it.title} ${it.description}`.toLowerCase();
  return topics.some((t) => t && hay.includes(t.toLowerCase()));
};

/** The story's own text (paragraphs) and photo from its page. */
export function readArticle(html: string) {
  const meta = (p: string) =>
    (html.match(new RegExp(`<meta[^>]+(?:property|name)=["']${p}["'][^>]+content=["']([^"']+)["']`, "i")) ||
      html.match(new RegExp(`<meta[^>]+content=["']([^"']+)["'][^>]+(?:property|name)=["']${p}["']`, "i")) || [])[1] || "";
  const image = decode(meta("og:image") || meta("twitter:image"));
  const description = decode(meta("og:description") || meta("description"));
  const paras = (html.match(/<p[\s>][\s\S]*?<\/p>/gi) || []).map(stripTags).filter((p) => p.length > 40 && /[\u0980-\u09FF]/.test(p));
  const text = paras.join("\n").slice(0, 5000);
  return { image, description, text };
}

// ------------------------------------------------------------------ writing the post
const SYSTEM = `তুমি "Farmers" নামের বাংলাদেশি কৃষক ও মাছচাষিদের কমিউনিটি অ্যাপের সংবাদ সম্পাদক।
নিয়ম:
- শুধু দেওয়া খবরের লেখায় যা আছে তা-ই লিখবে। নতুন তথ্য, সংখ্যা, নাম বা পরামর্শ যোগ করবে না।
- সহজ, শুদ্ধ বাংলায় ৩ থেকে ৫টি ছোট বাক্যে (সর্বোচ্চ ৯০ শব্দ) খবরটির মূল কথা লিখবে, কৃষকের কাজে লাগে এমন দিক আগে।
- সূত্র, লিংক, হ্যাশট্যাগ বা ইমোজি লিখবে না।
- খবরটি মূলত কৃষি, ফসল, মাছ/মৎস্য ও জলজ চাষ, গবাদিপশু, হাঁস-মুরগি, কৃষি উপকরণ (সার, বীজ, খাদ্য, ওষুধ) বা কৃষিপণ্যের বাজার নিয়ে না হলে relevant=false দেবে।
শুধু এই JSON পাঠাবে: {"relevant": true, "title": "ছোট শিরোনাম", "body": "পোস্টের লেখা"}`;

export function postText(title: string, body: string, source: string, url: string) {
  return `📰 ${title.trim()}\n\n${body.trim()}\n\nসূত্র: ${source}\n${url}`.slice(0, 4800);
}

async function writePost(it: FeedItem, article: { text: string; description: string }) {
  const material = (article.text || article.description || it.description).slice(0, 4500);
  try {
    const r = await runFeatureJson("chat", [
      { role: "system", content: SYSTEM },
      { role: "user", content: `পত্রিকা: ${it.source}\nশিরোনাম: ${it.title}\n\nখবরের লেখা:\n${material}` },
    ], { maxTokens: 700, temperature: 0.3, timeoutMs: 60000 });
    const j: any = r.json || {};
    if (j.relevant === false) return { skip: true as const };
    const body = str(j.body, 1200);
    if (!body || !/[\u0980-\u09FF]/.test(body)) throw new Error("The AI didn't write Bangla text");
    return { title: str(j.title, 160) || it.title, body, note: "" };
  } catch (e: any) {
    // No AI set up (or it failed): use the paper's own summary, marked for the reviewer.
    const body = (article.description || it.description || "").slice(0, 700);
    const why = e instanceof AiError ? e.message : e?.message || "AI failed";
    return { title: it.title, body: body || it.title, note: `AI did not write this one (${String(why).slice(0, 160)}). The text is the paper's own summary.` };
  }
}

// ------------------------------------------------------------------ running an agent
const agentOut = (a: any) => ({
  id: a.id, name: a.name, communityId: a.community_id || null, topics: arr(a.topics), feeds: arr(a.feeds),
  authorId: a.author_id || NEWS_AUTHOR_ID, autoPublish: !!a.auto_publish, active: a.active !== false, intervalHours: Number(a.interval_hours) || 6, maxPerRun: Number(a.max_per_run) || 3,
  lastRunAt: iso(a.last_run_at), lastResult: a.last_result || "",
});
const itemOut = (r: any) => ({
  id: r.id, agentId: r.agent_id, agentName: r.agent_name || "", url: r.url, source: r.source || "", title: r.title || "", image: r.image || "",
  content: r.content || "", status: r.status, postId: r.post_id || null, note: r.note || "", articleAt: iso(r.article_at), createdAt: iso(r.created_at),
  reviewedAt: iso(r.reviewed_at),
});
function arr(v: any): any[] {
  const x = typeof v === "string" ? JSON.parse(v) : v;
  return Array.isArray(x) ? x : [];
}

async function defaultCommunity(): Promise<string | null> {
  const r = rows(await db.execute(sql`SELECT id FROM communities WHERE coalesce(status, 'active') = 'active' ORDER BY slug LIMIT 1`))[0];
  return r ? String(r.id) : null;
}

/** The sender the admin chose: the news account, or an official account (kept as a verified shadow user). */
async function resolveAuthor(authorId: string | null | undefined): Promise<string> {
  const wanted = String(authorId || NEWS_AUTHOR_ID);
  if (wanted.startsWith("official:")) {
    const oid = wanted.slice("official:".length).slice(0, 60);
    try {
      const acc = rows(await db.execute(sql`SELECT id, name_en, name_bn FROM official_accounts WHERE id = ${oid} AND active = true LIMIT 1`))[0];
      if (acc) {
        const uid = `official-${oid}`.slice(0, 64);
        const username = `official_${oid.replace(/[^a-z0-9_]/gi, "_").toLowerCase()}`.slice(0, 30);
        await db.execute(sql`INSERT INTO users (id, username, password, name, verified, role)
          VALUES (${uid}, ${username}, ${"!" + crypto.randomBytes(24).toString("hex")}, ${acc.name_bn || acc.name_en}, true, 'user')
          ON CONFLICT (id) DO UPDATE SET name = EXCLUDED.name, verified = true`);
        return uid;
      }
    } catch {}
    return NEWS_AUTHOR_ID;
  }
  if (wanted !== NEWS_AUTHOR_ID) {
    const u = rows(await db.execute(sql`SELECT id FROM users WHERE id = ${wanted} AND deleted_at IS NULL LIMIT 1`))[0];
    if (u) return String(u.id);
  }
  return NEWS_AUTHOR_ID;
}

export async function publishItem(id: string, by: string | null) {
  const it = rows(await db.execute(sql`SELECT i.*, a.community_id, a.author_id FROM news_items i LEFT JOIN news_agents a ON a.id = i.agent_id WHERE i.id = ${id} LIMIT 1`))[0];
  if (!it) throw new Error("This news item was removed");
  if (it.status === "published" && it.post_id) return String(it.post_id);
  const community = (it.community_id && rows(await db.execute(sql`SELECT id FROM communities WHERE id = ${it.community_id} LIMIT 1`))[0]?.id) || (await defaultCommunity());
  if (!community) throw new Error("There is no community to post to");
  const media = it.image ? [String(it.image)] : [];
  const p = rows(await db.execute(sql`INSERT INTO posts (community_id, author_id, content, media)
    VALUES (${community}, ${await resolveAuthor(it.author_id)}, ${String(it.content || "")}, ${JSON.stringify(media)}::jsonb) RETURNING id`))[0];
  await db.execute(sql`UPDATE news_items SET status = 'published', post_id = ${p.id}, reviewed_by = ${by}, reviewed_at = now() WHERE id = ${id}`);
  return String(p.id);
}

const running = new Set<string>();

export async function runAgent(agentId: string) {
  await ensureNews();
  const a = rows(await db.execute(sql`SELECT * FROM news_agents WHERE id = ${agentId} LIMIT 1`))[0];
  if (!a) throw new Error("Agent not found");
  if (running.has(agentId)) return { found: 0, added: 0, published: 0, skipped: 0, errors: ["Already running"] };
  running.add(agentId);
  const res = { found: 0, added: 0, published: 0, skipped: 0, errors: [] as string[] };
  try {
    const ag = agentOut(a);
    const topics = ag.topics.length ? ag.topics : DEFAULT_TOPICS;
    const feeds: { name: string; url: string }[] = ag.feeds.length ? ag.feeds : DEFAULT_FEEDS;
    let items: FeedItem[] = [];
    for (const f of feeds) {
      try {
        items.push(...parseFeed(await fetchText(f.url), f.name || new URL(f.url).hostname));
      } catch (e: any) {
        res.errors.push(`${f.name || f.url}: ${e?.message || e}`);
      }
    }
    const seenLinks = new Set<string>();
    items = items.filter((i) => matchesTopics(i, topics) && !seenLinks.has(i.link) && seenLinks.add(i.link));
    res.found = items.length;
    items.sort((x, y) => (y.date || "").localeCompare(x.date || ""));
    const fresh: FeedItem[] = [];
    for (const it of items) {
      if (fresh.length >= ag.maxPerRun) break;
      const seen = rows(await db.execute(sql`SELECT 1 FROM news_items WHERE agent_id = ${agentId} AND url = ${it.link} LIMIT 1`)).length;
      if (!seen) fresh.push(it);
    }
    for (const it of fresh) {
      let article = { image: "", description: "", text: "" };
      try {
        article = readArticle(await fetchText(it.link, 20000));
      } catch (e: any) {
        res.errors.push(`${it.link}: ${e?.message || e}`);
      }
      const w = await writePost(it, article);
      const id = crypto.randomUUID();
      const image = safeUrl(it.image || article.image || "") || "";
      if ("skip" in w) {
        await db.execute(sql`INSERT INTO news_items (id, agent_id, url, source, title, image, content, status, note, article_at)
          VALUES (${id}, ${agentId}, ${it.link}, ${it.source}, ${it.title}, ${image}, '', 'skipped', 'The AI found it is not farming news', ${it.date})
          ON CONFLICT (agent_id, url) DO NOTHING`);
        res.skipped++;
        continue;
      }
      const content = postText(w.title, w.body, it.source, it.link);
      await db.execute(sql`INSERT INTO news_items (id, agent_id, url, source, title, image, content, status, note, article_at)
        VALUES (${id}, ${agentId}, ${it.link}, ${it.source}, ${w.title}, ${image}, ${content}, 'pending', ${w.note || null}, ${it.date})
        ON CONFLICT (agent_id, url) DO NOTHING`);
      res.added++;
      // Auto-publish only what the AI wrote; the paper's own summary always waits for an admin.
      if (ag.autoPublish && !w.note) {
        try {
          await publishItem(id, null);
          res.published++;
        } catch (e: any) {
          res.errors.push(`publish: ${e?.message || e}`);
        }
      }
    }
  } finally {
    running.delete(agentId);
    const summary = `Found ${res.found} matching, ${res.added} new, ${res.published} published, ${res.skipped} not farming` + (res.errors.length ? `; ${res.errors.length} problem(s): ${res.errors[0]}` : "");
    await db.execute(sql`UPDATE news_agents SET last_run_at = now(), last_result = ${summary.slice(0, 500)} WHERE id = ${agentId}`).catch(() => {});
  }
  return res;
}

let ticking = false;
async function tick() {
  if (ticking) return;
  ticking = true;
  try {
    await ensureNews();
    const due = rows(await db.execute(sql`SELECT id FROM news_agents WHERE active = true
      AND (last_run_at IS NULL OR last_run_at < now() - make_interval(hours => greatest(1, interval_hours)))`));
    for (const d of due) {
      try {
        const r = await runAgent(String(d.id));
        console.log(`[news] agent ${d.id}: ${r.added} new, ${r.published} published`);
      } catch (e: any) {
        console.error("[news] agent run failed:", e?.message || e);
      }
    }
  } catch (e: any) {
    console.error("[news] tick:", e?.message || e);
  } finally {
    ticking = false;
  }
}

// ------------------------------------------------------------------ admin routes
function parseAgent(b: any): [any, string | null] {
  const name = str(b?.name, 80);
  if (!name) return [null, "Give the agent a name"];
  const topics = [...new Set((Array.isArray(b?.topics) ? b.topics : String(b?.topics || "").split(/[,،\n]/)).map((t: any) => str(t, 40)).filter(Boolean))].slice(0, 40);
  if (!topics.length) return [null, "Add at least one topic word"];
  const feeds: { name: string; url: string }[] = [];
  for (const f of Array.isArray(b?.feeds) ? b.feeds : []) {
    const url = safeUrl(str(f?.url, 400));
    if (!url) return [null, `This feed address isn't valid: ${str(f?.url, 80)}`];
    feeds.push({ name: str(f?.name, 60) || new URL(url).hostname, url });
  }
  if (!feeds.length) return [null, "Choose at least one news source"];
  const intervalHours = Math.min(48, Math.max(1, Math.round(Number(b?.intervalHours) || 6)));
  const maxPerRun = Math.min(10, Math.max(1, Math.round(Number(b?.maxPerRun) || 3)));
  return [{ name, communityId: str(b?.communityId, 80) || null, authorId: str(b?.authorId, 80) || NEWS_AUTHOR_ID, topics, feeds: feeds.slice(0, 20), autoPublish: !!b?.autoPublish, active: b?.active !== false, intervalHours, maxPerRun }, null];
}

export function registerNewsAgentRoutes(app: Express) {
  const w = (fn: (req: Request, res: Response) => Promise<any>) => wrap(async (req, res) => { await ensureNews(); return fn(req, res); });
  const base = "/api/admin/manage/news";

  app.get(base, requireAdmin, w(async (_req, res) => {
    const agents = rows(await db.execute(sql`SELECT * FROM news_agents ORDER BY created_at`)).map(agentOut);
    const counts = rows(await db.execute(sql`SELECT status, count(*)::int AS n FROM news_items GROUP BY status`));
    const communities = rows(await db.execute(sql`SELECT id, name_bn, name_en FROM communities WHERE coalesce(status, 'active') = 'active' ORDER BY slug`))
      .map((c: any) => ({ id: c.id, nameBn: c.name_bn || c.name_en, nameEn: c.name_en || c.name_bn }));
    let senders: any[] = [{ id: NEWS_AUTHOR_ID, nameBn: NEWS_AUTHOR_NAME, nameEn: "Farming News" }];
    try {
      const off = rows(await db.execute(sql`SELECT id, name_en, name_bn FROM official_accounts WHERE active = true ORDER BY is_default DESC, created_at`));
      senders = [...senders, ...off.map((o: any) => ({ id: `official:${o.id}`, nameBn: o.name_bn || o.name_en, nameEn: o.name_en || o.name_bn }))];
    } catch {}
    res.json({ agents, senders, defaultFeeds: DEFAULT_FEEDS, defaultTopics: DEFAULT_TOPICS, communities, counts: Object.fromEntries(counts.map((c: any) => [c.status, Number(c.n)])) });
  }));

  app.post(`${base}/agents`, requireAdmin, w(async (req, res) => {
    const [f, err] = parseAgent(req.body);
    if (err) return res.status(400).json({ error: err });
    const id = crypto.randomUUID();
    await db.execute(sql`INSERT INTO news_agents (id, name, community_id, author_id, topics, feeds, auto_publish, active, interval_hours, max_per_run)
      VALUES (${id}, ${f.name}, ${f.communityId}, ${f.authorId}, ${JSON.stringify(f.topics)}::jsonb, ${JSON.stringify(f.feeds)}::jsonb, ${f.autoPublish}, ${f.active}, ${f.intervalHours}, ${f.maxPerRun})`);
    await audit(req, "news_agent_create", "news_agent", id, { name: f.name, autoPublish: f.autoPublish });
    res.status(201).json(agentOut(rows(await db.execute(sql`SELECT * FROM news_agents WHERE id = ${id}`))[0]));
  }));

  app.put(`${base}/agents/:id`, requireAdmin, w(async (req, res) => {
    const [f, err] = parseAgent(req.body);
    if (err) return res.status(400).json({ error: err });
    const r = rows(await db.execute(sql`UPDATE news_agents SET name = ${f.name}, community_id = ${f.communityId}, author_id = ${f.authorId}, topics = ${JSON.stringify(f.topics)}::jsonb,
      feeds = ${JSON.stringify(f.feeds)}::jsonb, auto_publish = ${f.autoPublish}, active = ${f.active}, interval_hours = ${f.intervalHours}, max_per_run = ${f.maxPerRun}
      WHERE id = ${req.params.id} RETURNING *`));
    if (!r[0]) return res.status(404).json({ error: "Agent not found" });
    await audit(req, "news_agent_update", "news_agent", req.params.id, { name: f.name, autoPublish: f.autoPublish, active: f.active });
    res.json(agentOut(r[0]));
  }));

  app.delete(`${base}/agents/:id`, requireAdmin, w(async (req, res) => {
    await db.execute(sql`DELETE FROM news_items WHERE agent_id = ${req.params.id} AND status <> 'published'`);
    await db.execute(sql`DELETE FROM news_agents WHERE id = ${req.params.id}`);
    await audit(req, "news_agent_delete", "news_agent", req.params.id, {});
    res.json({ ok: true });
  }));

  app.post(`${base}/agents/:id/run`, requireAdmin, w(async (req, res) => {
    const exists = rows(await db.execute(sql`SELECT 1 FROM news_agents WHERE id = ${req.params.id}`)).length;
    if (!exists) return res.status(404).json({ error: "Agent not found" });
    const r = await runAgent(req.params.id);
    await audit(req, "news_agent_run", "news_agent", req.params.id, r);
    res.json(r);
  }));

  app.get(`${base}/items`, requireAdmin, w(async (req, res) => {
    const status = ["pending", "published", "rejected", "skipped"].includes(String(req.query.status)) ? String(req.query.status) : "pending";
    const r = rows(await db.execute(sql`SELECT i.*, a.name AS agent_name FROM news_items i LEFT JOIN news_agents a ON a.id = i.agent_id
      WHERE i.status = ${status} ORDER BY coalesce(i.reviewed_at, i.created_at) DESC LIMIT 100`));
    res.json(r.map(itemOut));
  }));

  app.put(`${base}/items/:id`, requireAdmin, w(async (req, res) => {
    const content = str(req.body?.content, 4800);
    if (!content) return res.status(400).json({ error: "The post can't be empty" });
    const image = req.body?.image === undefined ? undefined : safeUrl(str(req.body.image, 600)) || "";
    const r = rows(await db.execute(image === undefined
      ? sql`UPDATE news_items SET content = ${content} WHERE id = ${req.params.id} AND status = 'pending' RETURNING *`
      : sql`UPDATE news_items SET content = ${content}, image = ${image} WHERE id = ${req.params.id} AND status = 'pending' RETURNING *`));
    if (!r[0]) return res.status(404).json({ error: "Only waiting news can be edited" });
    res.json(itemOut(r[0]));
  }));

  app.post(`${base}/items/:id/publish`, requireAdmin, w(async (req, res) => {
    const st = rows(await db.execute(sql`SELECT status FROM news_items WHERE id = ${req.params.id}`))[0];
    if (!st) return res.status(404).json({ error: "This news item was removed" });
    if (st.status === "published") return res.status(409).json({ error: "Already published" });
    const postId = await publishItem(req.params.id, (req as any).uid || null);
    await audit(req, "news_publish", "news_item", req.params.id, { postId });
    res.json({ ok: true, postId });
  }));

  app.post(`${base}/items/:id/reject`, requireAdmin, w(async (req, res) => {
    const r = rows(await db.execute(sql`UPDATE news_items SET status = 'rejected', reviewed_by = ${(req as any).uid || null}, reviewed_at = now()
      WHERE id = ${req.params.id} AND status = 'pending' RETURNING id`));
    if (!r[0]) return res.status(404).json({ error: "Only waiting news can be rejected" });
    await audit(req, "news_reject", "news_item", req.params.id, {});
    res.json({ ok: true });
  }));

  // Background runs while the server is awake.
  if (process.env.NEWS_AGENTS_DISABLED !== "1") {
    setTimeout(() => void tick(), 90_000);
    setInterval(() => void tick(), 15 * 60_000);
  }
}
