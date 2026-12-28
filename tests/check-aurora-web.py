"""Aurora Midnight look check: main tabs + admin, light (default) and dark, Bangla + English, phone + computer.
   python3 tests/check-aurora-web.py   (needs ./dist)"""
import asyncio, os, sys
from playwright.async_api import async_playwright
sys.path.insert(0, os.path.dirname(__file__))
from webharness import H as Harness, T

h = Harness("aurora")
h.start()
admin = h.signup("aurboss", "Admin Rahim"); farmer = h.signup("aurfarmer", "Karim Mia")
h.make_admin(admin); h.login(admin); h.login(farmer)
ok = h.ok

async def shot(b, user, lang, w, path, name, dark=None):
    ctx, pg = await h.page(b, user, lang, w, path, h=860)
    if dark is not None:
        await pg.evaluate("(d)=>{localStorage.setItem('theme_preference', d?'dark':'light')}", dark)
        await pg.reload(); 
    await pg.wait_for_timeout(9000)
    errs = []
    pg.on("pageerror", lambda e: errs.append(str(e)))
    bg = await pg.evaluate("()=>getComputedStyle(document.body).backgroundColor")
    await pg.screenshot(path=f"{h.shots}/{name}.png")
    txt = await pg.inner_text("body")
    ok(len(txt) > 30 and "Something went wrong" not in txt, f"{name}: page draws", txt[:80])
    await ctx.close()
    return bg

async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch()
        await shot(b, farmer, "en", 390, "/", "home-en-390-light")
        await shot(b, farmer, "bn", 390, "/", "home-bn-390-light")
        await shot(b, farmer, "bn", 390, "/", "home-bn-390-dark", dark=True)
        await shot(b, farmer, "en", 1280, "/", "home-en-1280-light")
        await shot(b, admin, "bn", 390, "/admin", "admin-bn-390-light")
        await shot(b, admin, "en", 1280, "/admin", "admin-en-1280-dark", dark=True)
        await b.close()

asyncio.run(main())
h.done()
