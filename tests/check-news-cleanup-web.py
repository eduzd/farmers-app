"""Web check: Admin > More > AI news agents and Data cleanup, Bangla + English, phone + computer.
Fake newspaper RSS on a local port.   python3 tests/check-news-cleanup-web.py  (needs ./dist)
"""
import asyncio, threading, os, sys
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from playwright.async_api import async_playwright
sys.path.insert(0, os.path.dirname(__file__))
from webharness import H as Harness, T

P = 8961
HOST = f"http://127.0.0.1:{P}"
RSS = f"""<?xml version="1.0"?><rss><channel>
<item><title>মাছের খাদ্যের দাম কমল</title><link>{HOST}/a1</link><description>মৎস্যচাষিরা খুশি</description><media:content url="{HOST}/img.png" medium="image"/></item>
<item><title>ক্রিকেট দলের জয়</title><link>{HOST}/a2</link><description>খেলা</description></item>
</channel></rss>"""
PNG = bytes.fromhex("89504e470d0a1a0a0000000d4948445200000001000000010806000000" + "1f15c4890000000d49444154789c6360f8cfc0000003010100c9fe92ef0000000049454e44ae426082")
class S(BaseHTTPRequestHandler):
    def log_message(self, *a): pass
    def do_GET(self):
        if self.path == "/feed.xml": body, ct = RSS.encode(), "application/rss+xml"
        elif self.path == "/a1": body, ct = "<html><head><meta property='og:description' content='মাছের খাদ্যের দাম এ মাসে কেজিতে ৫ টাকা কমেছে।'></head><body><p>মাছের খাদ্যের দাম এ মাসে কেজিতে ৫ টাকা কমেছে, মৎস্যচাষিরা খুশি।</p></body></html>".encode(), "text/html"
        elif self.path == "/img.png": body, ct = PNG, "image/png"
        else: self.send_response(404); self.end_headers(); return
        self.send_response(200); self.send_header("Content-Type", ct); self.send_header("Content-Length", str(len(body))); self.end_headers(); self.wfile.write(body)
srv = ThreadingHTTPServer(("127.0.0.1", P), S)
threading.Thread(target=srv.serve_forever, daemon=True).start()

h = Harness("newsweb")
h.env["NEWS_ALLOW_LOCAL"] = "1"; h.env["NEWS_AGENTS_DISABLED"] = "1"
for k in list(h.env.keys()):
    if k.startswith("GOOGLE_API_KEY") or k.startswith("GEMINI_API_KEY"): h.env[k] = ""
h.start()
admin = h.signup("boss", "Admin Rahim"); farmer = h.signup("farmer", "Karim Mia")
spams = [h.signup(f"spam{i}", f"Spam {i}") for i in range(4)]
h.make_admin(admin); h.login(admin); h.login(farmer)
ok = h.ok
BN = lambda s: any("\u0980" <= c <= "\u09ff" for c in s)

async def open_panel(pg, en, bn):
    await pg.locator(T("admin-tab-more")).first.click(); await pg.wait_for_timeout(900)
    await pg.get_by_text(en if en else bn, exact=True).first.click(); await pg.wait_for_timeout(1500)

async def news(b, lang, w, first):
    tag = f"news {lang} {w}px"
    ctx, pg = await h.page(b, admin, lang, w, "/admin", h=860)
    ok(await h.wait_for(pg, "admin-app", 120000), f"{tag}: admin opens")
    await open_panel(pg, "AI news agents" if lang == "en" else None, "এআই সংবাদ এজেন্ট")
    ok(await h.wait_for(pg, "admin-news"), f"{tag}: news agents page opens")
    if first:
        await pg.get_by_text("Agents" if lang == "en" else "এজেন্ট", exact=False).last.click(); await pg.wait_for_timeout(800)
        await pg.locator(T("news-add-agent")).first.click(); await pg.wait_for_timeout(800)
        ok(await h.wait_for(pg, "agent-new-feed"), f"{tag}: agent form opens with default feeds")
        txt = await pg.inner_text("body")
        ok("প্রথম আলো" in txt, f"{tag}: form shows Prothom Alo feed and Bangla topics")
        # replace the real feeds with the fake paper
        for _ in range(8):
            if await pg.locator(T("agent-feed-remove-0")).count() == 0: break
            await pg.locator(T("agent-feed-remove-0")).first.click(); await pg.wait_for_timeout(200)
        await pg.locator(T("agent-new-feed")).locator("input").first.fill(f"{HOST}/feed.xml") if await pg.locator(T("agent-new-feed")).locator("input").count() else await pg.locator(T("agent-new-feed")).first.fill(f"{HOST}/feed.xml")
        await pg.locator(T("agent-add-feed")).first.click(); await pg.wait_for_timeout(300)
        await pg.screenshot(path=f"{h.shots}/agent-form-{lang}-{w}.png", full_page=True)
        await pg.locator(T("agent-save")).first.click(); await pg.wait_for_timeout(1500)
        ok(await h.wait_for(pg, "news-add-agent"), f"{tag}: agent saved, back to list")
        run = pg.locator('[data-testid^="news-run-"]').first
        await run.click(); await pg.wait_for_timeout(4000)
        m = await pg.locator(T("news-msg")).first.inner_text() if await pg.locator(T("news-msg")).count() else ""
        ok("1" in m, f"{tag}: Run now finds the fish story only", m)
    await pg.get_by_text("To review" if lang == "en" else "রিভিউ", exact=False).first.click(); await pg.wait_for_timeout(1500)
    items = pg.locator('[data-testid^="news-item-"]')
    ok(await items.count() == 1, f"{tag}: one draft waiting", await items.count())
    body = await pg.inner_text("body")
    ok("সূত্র:" in body and f"{HOST}/a1" in body, f"{tag}: draft shows source name and link")
    await pg.screenshot(path=f"{h.shots}/news-review-{lang}-{w}.png", full_page=True)
    if not first:
        await pg.locator('[data-testid^="news-edit-"]').first.click(); await pg.wait_for_timeout(500)
        ta = pg.locator(T("news-edit-text")).locator("textarea")
        if await ta.count() == 0: ta = pg.locator(T("news-edit-text"))
        await ta.first.fill("মাছের খাদ্য সস্তা হলো।\n\nসূত্র: নমুনা\n" + f"{HOST}/a1")
        await pg.locator('[data-testid^="news-publish-"]').first.click(); await pg.wait_for_timeout(2000)
        ok(await pg.locator('[data-testid^="news-item-"]').count() == 0, f"{tag}: edited draft published")
    await ctx.close()

async def feed_check(b):
    ctx, pg = await h.page(b, farmer, "bn", 390, "/", h=860)
    await pg.wait_for_timeout(6000)
    for _ in range(6):
        if "সস্তা হলো" in await pg.inner_text("body"): break
        await pg.mouse.wheel(0, 600); await pg.wait_for_timeout(800)
    txt = await pg.inner_text("body")
    ok("সস্তা হলো" in txt and "কৃষি সংবাদ" in txt, "farmer app: news post shows in the feed from কৃষি সংবাদ")
    await pg.screenshot(path=f"{h.shots}/feed-news-bn-390.png")
    await ctx.close()

async def cleanup(b, lang, w, idx):
    tag = f"cleanup {lang} {w}px"
    ctx, pg = await h.page(b, admin, lang, w, "/admin", h=860)
    ok(await h.wait_for(pg, "admin-app", 120000), f"{tag}: admin opens")
    await open_panel(pg, "Data cleanup" if lang == "en" else None, "ডেটা পরিষ্কার")
    ok(await h.wait_for(pg, "admin-cleanup"), f"{tag}: cleanup page opens")
    ok(await pg.locator('[data-testid^="cleanup-cat-"]').count() >= 5, f"{tag}: record types listed with counts")
    txt = await pg.inner_text("body")
    ok(("Delete everything" not in txt) and ("সব মুছুন" not in txt), f"{tag}: no delete-everything button")
    if lang == "bn": ok(BN(txt) and "Read notifications" not in txt, f"{tag}: page is in Bangla")
    await pg.screenshot(path=f"{h.shots}/cleanup-records-{lang}-{w}.png", full_page=True)
    await pg.get_by_text("Chosen accounts" if lang == "en" else "বাছাই অ্যাকাউন্ট", exact=False).first.click(); await pg.wait_for_timeout(800)
    await pg.locator(T("cleanup-filter-all")).first.click(); await pg.wait_for_timeout(1500)
    t2 = await pg.inner_text("body")
    ok("Admin Rahim" not in t2, f"{tag}: admin account not listed")
    u = spams[idx]
    sel = pg.locator(f'[data-testid^="cleanup-user-"]', has_text=u["name"] if isinstance(u, dict) and "name" in u else f"Spam {idx}")
    await sel.first.click(); await pg.wait_for_timeout(500)
    btn = pg.locator(T("cleanup-users-run")).first
    ok(await btn.is_disabled() or await btn.get_attribute("aria-disabled") == "true", f"{tag}: delete stays off until DELETE 1 typed")
    f = pg.locator(T("cleanup-users-word")).locator("input")
    if await f.count() == 0: f = pg.locator(T("cleanup-users-word"))
    await f.first.fill("DELETE 1"); await pg.wait_for_timeout(300)
    await pg.screenshot(path=f"{h.shots}/cleanup-accounts-{lang}-{w}.png", full_page=True)
    await btn.click(); await pg.wait_for_timeout(2500)
    m = await pg.locator(T("cleanup-msg")).first.inner_text() if await pg.locator(T("cleanup-msg")).count() else ""
    ok("1" in m, f"{tag}: one chosen account deleted", m)
    ok(f"Spam {idx}" not in await pg.inner_text("body"), f"{tag}: it's gone from the list")
    await ctx.close()

async def safe(name, coro):
    try: await coro
    except Exception as e: ok(False, f"{name}: crashed", str(e).splitlines()[0])

async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch()
        await safe("news en 390", news(b, "en", 390, True))
        await safe("news bn 1280", news(b, "bn", 1280, False))
        await safe("feed", feed_check(b))
        await safe("cleanup bn 390", cleanup(b, "bn", 390, 0))
        await safe("cleanup en 1280", cleanup(b, "en", 1280, 1))
        await b.close()

asyncio.run(main())
srv.shutdown()
h.done()
