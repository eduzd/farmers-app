/**
 * Admin cleanup (ডেটা পরিষ্কার): remove data the admin picks, never the whole database.
 *
 * Two kinds of cleanup, both for super admins only, both logged in the audit log:
 *  1. Old records by type (read notifications, rejected news, closed reports, chat photos of deleted
 *     accounts ...), each with a minimum age. The admin first sees how many would go, then must send that
 *     same number back with the word DELETE; if the number changed in between, nothing is deleted.
 *  2. Chosen accounts: the admin searches and ticks accounts (test accounts, spam), then types
 *     "DELETE <how many>". Admin accounts, official accounts and the admin's own account can't be chosen.
 *
 *  GET  /api/admin/manage/cleanup?days=N            how many records each type would remove
 *  POST /api/admin/manage/cleanup/run               {category, days, expected, confirm: "DELETE"}
 *  GET  /api/admin/manage/cleanup/users?q=&filter=all|inactive|banned
 *  POST /api/admin/manage/cleanup/users/delete      {ids[], confirm: "DELETE <n>"}
 */
import type { Express } from "express";
import { sql, type SQL } from "drizzle-orm";
import { db } from "./db";
import { rows, iso, str, wrap, requireAdmin, audit, ensurePlatform } from "./platformRoutes";
import { hardDeleteUser } from "./moderationRoutes";
import { NEWS_AUTHOR_ID } from "./newsAgents";

type Cat = {
  key: string;
  en: string;
  bn: string;
  detailEn: string;
  detailBn: string;
  minDays: number;
  count: (cut: Date) => SQL;
  remove: (cut: Date) => SQL;
};

export const CATEGORIES: Cat[] = [
  {
    key: "read_notifications", minDays: 7,
    en: "Read notifications", bn: "পড়া হয়ে যাওয়া নোটিফিকেশন",
    detailEn: "Notifications people already opened.", detailBn: "যে নোটিফিকেশন ইতিমধ্যে খোলা হয়েছে।",
    count: (c) => sql`SELECT count(*)::int AS n FROM app_notifications WHERE read_at IS NOT NULL AND created_at < ${c}`,
    remove: (c) => sql`DELETE FROM app_notifications WHERE read_at IS NOT NULL AND created_at < ${c}`,
  },
  {
    key: "old_notifications", minDays: 60,
    en: "All old notifications", bn: "সব পুরোনো নোটিফিকেশন",
    detailEn: "Read or not, older than the days you choose.", detailBn: "পড়া হোক বা না হোক, বেছে নেওয়া দিনের চেয়ে পুরোনো।",
    count: (c) => sql`SELECT count(*)::int AS n FROM app_notifications WHERE created_at < ${c}`,
    remove: (c) => sql`DELETE FROM app_notifications WHERE created_at < ${c}`,
  },
  {
    key: "closed_reports", minDays: 30,
    en: "Handled post reports", bn: "মীমাংসা হওয়া রিপোর্ট",
    detailEn: "Reports that are no longer open, or whose post is gone.", detailBn: "যে রিপোর্ট আর খোলা নেই, বা যার পোস্ট আর নেই।",
    count: (c) => sql`SELECT count(*)::int AS n FROM post_reports r WHERE r.created_at < ${c} AND (r.status <> 'open' OR NOT EXISTS (SELECT 1 FROM posts p WHERE p.id = r.post_id))`,
    remove: (c) => sql`DELETE FROM post_reports r WHERE r.created_at < ${c} AND (r.status <> 'open' OR NOT EXISTS (SELECT 1 FROM posts p WHERE p.id = r.post_id))`,
  },
  {
    key: "news_rejected", minDays: 7,
    en: "Rejected and skipped news", bn: "বাদ দেওয়া ও অপ্রাসঙ্গিক খবর",
    detailEn: "News agent drafts you rejected or the AI skipped. Published news stays.", detailBn: "যে খসড়া খবর বাদ দেওয়া হয়েছে বা AI বাদ দিয়েছে। প্রকাশিত খবর থাকবে।",
    count: (c) => sql`SELECT count(*)::int AS n FROM news_items WHERE status IN ('rejected', 'skipped') AND created_at < ${c}`,
    remove: (c) => sql`DELETE FROM news_items WHERE status IN ('rejected', 'skipped') AND created_at < ${c}`,
  },
  {
    key: "news_posts", minDays: 30,
    en: "Old news posts in the feed", bn: "ফিডের পুরোনো খবরের পোস্ট",
    detailEn: "Posts by the news account (কৃষি সংবাদ), with their likes and comments. People's own posts are not touched.", detailBn: "কৃষি সংবাদ অ্যাকাউন্টের পোস্ট, লাইক ও মন্তব্যসহ। মানুষের নিজের পোস্ট থাকবে।",
    count: (c) => sql`SELECT count(*)::int AS n FROM posts WHERE author_id = ${NEWS_AUTHOR_ID} AND created_at < ${c}`,
    remove: (c) => sql`DELETE FROM posts WHERE author_id = ${NEWS_AUTHOR_ID} AND created_at < ${c}`,
  },
  {
    key: "orphan_chat_media", minDays: 1,
    en: "Chat photos and voice of deleted accounts", bn: "মুছে ফেলা অ্যাকাউন্টের চ্যাটের ছবি ও ভয়েস",
    detailEn: "Files left behind when either person's account no longer exists.", detailBn: "যে ফাইলের প্রেরক বা প্রাপকের অ্যাকাউন্ট আর নেই।",
    count: (c) => sql`SELECT count(*)::int AS n FROM dm_media m WHERE m.created_at < ${c} AND (NOT EXISTS (SELECT 1 FROM users u WHERE u.id = m.sender_id AND u.deleted_at IS NULL) OR NOT EXISTS (SELECT 1 FROM users u WHERE u.id = m.recipient_id AND u.deleted_at IS NULL))`,
    remove: (c) => sql`DELETE FROM dm_media m WHERE m.created_at < ${c} AND (NOT EXISTS (SELECT 1 FROM users u WHERE u.id = m.sender_id AND u.deleted_at IS NULL) OR NOT EXISTS (SELECT 1 FROM users u WHERE u.id = m.recipient_id AND u.deleted_at IS NULL))`,
  },
  {
    key: "audit_logs", minDays: 180,
    en: "Old admin activity log", bn: "পুরোনো অ্যাডমিন কাজের লগ",
    detailEn: "At least 6 months old. Cleanup runs themselves are always kept.", detailBn: "কমপক্ষে ৬ মাস পুরোনো। পরিষ্কারের লগ সবসময় থাকে।",
    count: (c) => sql`SELECT count(*)::int AS n FROM audit_logs WHERE created_at < ${c} AND action NOT LIKE 'CLEANUP%'`,
    remove: (c) => sql`DELETE FROM audit_logs WHERE created_at < ${c} AND action NOT LIKE 'CLEANUP%'`,
  },
];

const cutoff = (days: number) => new Date(Date.now() - days * 86400000);
const one = async (q: SQL): Promise<number | null> => {
  try {
    return Number(rows(await db.execute(q))[0]?.n ?? 0);
  } catch {
    return null; // the table isn't there yet on this server
  }
};

const PROTECTED_IDS = new Set([NEWS_AUTHOR_ID]);

export function registerCleanupRoutes(app: Express) {
  const A = "/api/admin/manage/cleanup";

  app.get(A, requireAdmin, wrap(async (req, res) => {
    const asked = Math.round(Number(req.query.days) || 30);
    const out = [];
    for (const c of CATEGORIES) {
      const days = Math.max(c.minDays, Math.min(3650, asked));
      const n = await one(c.count(cutoff(days)));
      if (n === null) continue;
      out.push({ key: c.key, en: c.en, bn: c.bn, detailEn: c.detailEn, detailBn: c.detailBn, minDays: c.minDays, days, count: n });
    }
    res.json({ categories: out });
  }));

  app.post(`${A}/run`, requireAdmin, wrap(async (req, res) => {
    const c = CATEGORIES.find((x) => x.key === str(req.body?.category, 60));
    if (!c) return res.status(400).json({ error: "Choose what to clean" });
    if (str(req.body?.confirm, 20) !== "DELETE") return res.status(400).json({ error: "Type DELETE to confirm", code: "CONFIRM" });
    const days = Math.round(Number(req.body?.days));
    if (!Number.isFinite(days) || days < c.minDays) return res.status(400).json({ error: `This can only remove records at least ${c.minDays} days old` });
    const cut = cutoff(days);
    const now = await one(c.count(cut));
    if (now === null) return res.status(400).json({ error: "Nothing of this type on this server" });
    const expected = Math.round(Number(req.body?.expected));
    if (expected !== now) {
      return res.status(409).json({ error: `The number changed from ${expected} to ${now}. Check it again before deleting.`, code: "CHANGED", count: now });
    }
    if (now === 0) return res.json({ deleted: 0 });
    const r: any = await db.execute(c.remove(cut));
    const deleted = Number(r?.rowCount ?? r?.count ?? now);
    await audit(req, `CLEANUP_${c.key.toUpperCase()}`, "cleanup", c.key, { days, deleted });
    res.json({ deleted });
  }));

  app.get(`${A}/users`, requireAdmin, wrap(async (req, res) => {
    await ensurePlatform();
    const q = str(req.query.q, 80).toLowerCase();
    const like = `%${q}%`;
    const filter = str(req.query.filter, 20);
    const me = (req as any).uid;
    const r = rows(await db.execute(sql`SELECT u.id, u.name, u.username, u.email, u.banned, u.created_at,
        (SELECT count(*)::int FROM posts p WHERE p.author_id = u.id) AS posts
      FROM users u
      WHERE u.deleted_at IS NULL AND coalesce(u.is_super_admin, false) = false AND u.id <> ${me} AND u.id <> ${NEWS_AUTHOR_ID}
        AND coalesce(u.role, 'user') NOT IN ('admin', 'official')
        AND (${q} = '' OR lower(coalesce(u.name,'')) LIKE ${like} OR lower(u.username) LIKE ${like} OR lower(coalesce(u.email,'')) LIKE ${like})
        AND (${filter} <> 'banned' OR u.banned = true)
        AND (${filter} <> 'inactive' OR (NOT EXISTS (SELECT 1 FROM posts p WHERE p.author_id = u.id)
             AND NOT EXISTS (SELECT 1 FROM post_comments pc WHERE pc.user_id = u.id) AND u.created_at < now() - interval '14 days'))
      ORDER BY u.created_at DESC LIMIT 100`));
    res.json(r.map((u: any) => ({ id: u.id, name: u.name || "", username: u.username, email: u.email || "", banned: !!u.banned, posts: Number(u.posts) || 0, createdAt: iso(u.created_at) })));
  }));

  app.post(`${A}/users/delete`, requireAdmin, wrap(async (req, res) => {
    const ids: string[] = [...new Set<string>((Array.isArray(req.body?.ids) ? req.body.ids : []).map((x: any) => str(x, 80)).filter(Boolean))];
    if (!ids.length) return res.status(400).json({ error: "Choose at least one account" });
    if (ids.length > 50) return res.status(400).json({ error: "At most 50 accounts at a time" });
    if (str(req.body?.confirm, 40) !== `DELETE ${ids.length}`) return res.status(400).json({ error: `Type DELETE ${ids.length} to confirm`, code: "CONFIRM" });
    const me = (req as any).uid;
    const found = rows(await db.execute(sql`SELECT id, username, is_super_admin, role, deleted_at FROM users WHERE id IN (${sql.join(ids.map((i) => sql`${i}`), sql`, `)})`));
    const blocked = found.filter((u: any) => u.is_super_admin || u.id === me || PROTECTED_IDS.has(u.id) || ["admin", "official"].includes(String(u.role || "")));
    if (blocked.length) return res.status(403).json({ error: `These accounts can't be deleted here: ${blocked.map((b: any) => b.username).join(", ")}` });
    let deleted = 0;
    const failed: string[] = [];
    for (const u of found.filter((x: any) => !x.deleted_at)) {
      try {
        await hardDeleteUser(String(u.id));
        deleted++;
      } catch {
        failed.push(String(u.username));
      }
    }
    await audit(req, "CLEANUP_USERS", "cleanup", "users", { deleted, usernames: found.map((u: any) => u.username).slice(0, 50), failed });
    res.json({ deleted, failed });
  }));
}
