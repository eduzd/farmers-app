// News agents + admin cleanup on a throwaway local server, with a fake newspaper (RSS + article pages)
// and a fake Omni route AI gateway.
//   node tests/check-news-cleanup.mjs
import { createServer } from "node:http";
process.env.NEWS_ALLOW_LOCAL = "1";
process.env.NEWS_AGENTS_DISABLED = "1";
const { ok, call, setup, finish } = await import("./harness.mjs");

const P = 8100 + Math.floor(Math.random() * 800);
const H = `http://127.0.0.1:${P}`;
const rss = `<?xml version="1.0"?><rss><channel>
<item><title><![CDATA[মাছের খাদ্যের দাম কমল]]></title><link>${H}/a1</link><description>মৎস্যচাষিরা খুশি</description><media:content url="${H}/img1.jpg" medium="image"/><pubDate>Mon, 28 Dec 2026 10:00:00 +0600</pubDate></item>
<item><title>ক্রিকেট দলের জয়</title><link>${H}/a2</link><description>খেলা</description></item>
<item><title>আমন ধানের ফলন ভালো</title><link>${H}/a3</link><description>কৃষক</description><pubDate>Mon, 28 Dec 2026 09:00:00 +0600</pubDate></item>
</channel></rss>`;
const page = (t, img) => `<html><head><meta property="og:image" content="${img}"><meta property="og:description" content="সারসংক্ষেপ এখানে।"></head><body><p>${t} এই খবরের মূল লেখা এখানে আছে, কৃষকেরা এবার ভালো দাম পাচ্ছেন।</p></body></html>`;
let aiCalls = 0;
const srv = createServer((req, res) => {
  let b = [];
  req.on("data", (d) => b.push(d));
  req.on("end", () => {
    const j = (c, o) => { res.writeHead(c, { "Content-Type": "application/json" }); res.end(JSON.stringify(o)); };
    if (req.url === "/feed.xml") { res.writeHead(200, { "Content-Type": "application/rss+xml" }); return res.end(rss); }
    if (req.url === "/a1") { res.writeHead(200, { "Content-Type": "text/html" }); return res.end(page("খাদ্যের দাম কমেছে।", `${H}/og1.jpg`)); }
    if (req.url === "/a3") { res.writeHead(200, { "Content-Type": "text/html" }); return res.end(page("ধানের ফলন বেড়েছে।", `${H}/og3.jpg`)); }
    if (req.url === "/v1/models") return j(200, { data: [{ id: "gpt-4o-mini" }] });
    if (req.url === "/v1/chat/completions") {
      const body = JSON.parse(Buffer.concat(b).toString() || "{}");
      const last = body.messages?.[body.messages.length - 1]?.content || "";
      if (last === "Reply with just: OK") return j(200, { choices: [{ message: { content: "OK" } }] });
      aiCalls++;
      const fish = String(last).includes("মাছ");
      return j(200, { choices: [{ message: { content: JSON.stringify({ relevant: true, title: fish ? "মাছের খাদ্য সস্তা" : "আমন ধানে ভালো ফলন", body: fish ? "এ বছর মাছের খাদ্যের দাম কমেছে।" : "কৃষকেরা ভালো ফলন পেয়েছেন।" }) } }] });
    }
    res.writeHead(404); res.end();
  });
}).listen(P);

let e0;
try {
  const [admin, farmer, spam] = await setup(["newsadm", "newsfarmer", "spamacct"]);
  const N = "/api/admin/manage/news";
  let r = await call("GET", N, farmer.token);
  ok(r.status === 403, "normal user can't open news agents", r.status);
  r = await call("GET", N, admin.token);
  ok(r.status === 200 && r.data.defaultFeeds.length >= 3 && r.data.communities.length > 0, "admin sees default Bangla feeds and communities", r.data);
  const community = r.data.communities[0].id;

  r = await call("POST", `${N}/agents`, admin.token, { name: "x", topics: ["মাছ"], feeds: [{ name: "bad", url: "http://10.0.0.5/feed" }] });
  ok(r.status === 400, "private network feed address refused", r.data);
  r = await call("POST", `${N}/agents`, admin.token, { name: "মাছ ও কৃষি", communityId: community, topics: ["মাছ", "ধান"], feeds: [{ name: "নমুনা পত্রিকা", url: `${H}/feed.xml` }], maxPerRun: 5 });
  ok(r.status === 201 && r.data.autoPublish === false, "admin creates agent (review first by default)", r.data);
  const agent = r.data.id;

  // Without AI keys: drafts use the paper's own summary, marked for review.
  r = await call("POST", `${N}/agents/${agent}/run`, admin.token);
  ok(r.status === 200 && r.data.found === 2 && r.data.added === 2, "run finds only the 2 farming stories (cricket skipped)", r.data);
  r = await call("GET", `${N}/items?status=pending`, admin.token);
  ok(r.data.length === 2 && r.data.every((i) => i.note.includes("AI did not write")), "without AI, drafts are marked as the paper's summary", r.data);
  for (const i of r.data) await call("POST", `${N}/items/${i.id}/reject`, admin.token);
  r = await call("POST", `${N}/agents/${agent}/run`, admin.token);
  ok(r.data.added === 0, "the same stories aren't drafted twice", r.data);

  // With AI set up
  const AI = "/api/admin/manage/ai";
  await call("POST", `${AI}/keys`, admin.token, { provider: "custom", label: "Fake", baseUrl: `${H}/v1`, apiKey: "sk-fake-good-1234" });
  await call("PUT", `${AI}/settings`, admin.token, { features: { chat: { enabled: true, model: "gpt-4o-mini" } }, limits: { perMinute: 120, userDaily: 1000, guestDaily: 1000 } });
  const r2 = await call("POST", `${N}/agents`, admin.token, { name: "দ্বিতীয়", communityId: community, topics: "মাছ, ধান", feeds: [{ name: "নমুনা পত্রিকা", url: `${H}/feed.xml` }] });
  r = await call("POST", `${N}/agents/${r2.data.id}/run`, admin.token);
  ok(r.data.added === 2 && aiCalls >= 2, "with AI, the agent writes 2 drafts", { r: r.data, aiCalls });
  r = await call("GET", `${N}/items?status=pending`, admin.token);
  const fish = r.data.find((i) => i.url.endsWith("/a1"));
  ok(fish && fish.content.includes("মাছের খাদ্য সস্তা") && fish.content.includes("সূত্র: নমুনা পত্রিকা") && fish.content.includes(`${H}/a1`) && fish.image === `${H}/img1.jpg` && !fish.note,
    "draft is Bangla, ends with source name + link, carries the story photo", fish);
  r = await call("PUT", `${N}/items/${fish.id}`, admin.token, { content: fish.content.replace("সস্তা", "সস্তা হলো") });
  ok(r.status === 200 && r.data.content.includes("সস্তা হলো"), "admin edits a draft", r.data);
  r = await call("POST", `${N}/items/${fish.id}/publish`, admin.token);
  ok(r.status === 200 && r.data.postId, "admin publishes it", r.data);
  r = await call("POST", `${N}/items/${fish.id}/publish`, admin.token);
  ok(r.status === 409, "publishing twice is refused", r.status);
  r = await call("GET", `/api/posts?communityId=${community}`, farmer.token);
  const posts = Array.isArray(r.data) ? r.data : r.data?.posts || [];
  const np = posts.find((p) => String(p.content).includes("সস্তা হলো"));
  ok(np && JSON.stringify(np).includes("img1.jpg") && JSON.stringify(np).includes("কৃষি সংবাদ"), "post shows in the community feed from কৃষি সংবাদ with the photo", np || posts.slice(0, 1));

  // Auto-publish agent
  const r3 = await call("POST", `${N}/agents`, admin.token, { name: "auto", communityId: community, topics: ["ধান"], feeds: [{ name: "নমুনা", url: `${H}/feed.xml` }], autoPublish: true });
  r = await call("POST", `${N}/agents/${r3.data.id}/run`, admin.token);
  ok(r.data.added === 1 && r.data.published === 1, "auto-publish agent posts by itself", r.data);

  // ---------------- cleanup
  const C = "/api/admin/manage/cleanup";
  r = await call("GET", `${C}?days=30`, farmer.token);
  ok(r.status === 403, "normal user can't open cleanup", r.status);
  r = await call("GET", `${C}?days=0`, admin.token);
  ok(r.status === 200 && r.data.categories.length >= 5 && r.data.categories.every((c) => c.days >= c.minDays), "cleanup lists types with minimum ages", r.data);
  const rej = r.data.categories.find((c) => c.key === "news_rejected");
  r = await call("POST", `${C}/run`, admin.token, { category: "news_rejected", days: 0, expected: 0, confirm: "DELETE" });
  ok(r.status === 400, "too-young records refused", r.data);
  r = await call("POST", `${C}/run`, admin.token, { category: "news_rejected", days: 7, expected: rej.count });
  ok(r.status === 400 && r.data.code === "CONFIRM", "needs DELETE typed", r.data);
  r = await call("POST", `${C}/run`, admin.token, { category: "news_rejected", days: 7, expected: rej.count + 5, confirm: "DELETE" });
  ok(r.status === 409, "a changed count stops the delete", r.data);
  r = await call("POST", `${C}/run`, admin.token, { category: "news_rejected", days: 7, expected: rej.count, confirm: "DELETE" });
  ok(r.status === 200 && r.data.deleted === rej.count, "cleanup runs with matching count", r.data);
  r = await call("GET", `${N}/items?status=rejected`, admin.token);
  ok(r.data.length === 2, "fresh rejected news (under 7 days) kept", r.data.length);

  r = await call("GET", `${C}/users?q=`, admin.token);
  ok(r.status === 200 && !r.data.some((u) => u.id === admin.id || u.id === "farmers-news") && r.data.some((u) => u.id === spam.id), "user list hides admins and the news account", r.data.map((u) => u.username));
  r = await call("POST", `${C}/users/delete`, admin.token, { ids: [admin.id], confirm: "DELETE 1" });
  ok(r.status === 403, "admin account can't be deleted here", r.data);
  r = await call("POST", `${C}/users/delete`, admin.token, { ids: [spam.id], confirm: "DELETE" });
  ok(r.status === 400, "needs DELETE <n>", r.data);
  r = await call("POST", `${C}/users/delete`, admin.token, { ids: [spam.id], confirm: "DELETE 1" });
  ok(r.status === 200 && r.data.deleted === 1, "chosen account deleted", r.data);
  r = await call("GET", `${C}/users?q=`, admin.token);
  ok(!r.data.some((u) => u.id === spam.id) && r.data.some((u) => u.id === farmer.id), "only the chosen account is gone", r.data.map((u) => u.username));
} catch (e) {
  e0 = e;
}
srv.close();
await finish(e0);
