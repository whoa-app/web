"""Rebuilds the images and sound in public/eye and public/play.

usage: python3 scripts/prepare-assets.py <photos> <media>
  photos  the reel's graded photos (eye.jpg, tovel.jpg)
  media   the originals listed in lib/credits.ts, named as in MEDIA below
needs: pillow, playwright and ffmpeg. Set CHROMIUM to use a browser playwright did not install.
"""
import io, os, subprocess, sys
from pathlib import Path
from PIL import Image, ImageDraw, ImageEnhance
from playwright.sync_api import sync_playwright

photos, media = Path(sys.argv[1]), Path(sys.argv[2])
root = Path(__file__).resolve().parent.parent
out = root / "public"
MEDIA = "earth.jpg moon.jpg snow.jpg astronaut.jpg jupiter.jpg eclipse.jpg nebula.jpg medusa.jpg bloop.wav"
TW, TH = 320, 480


def save(im, name, q=78, **kw):
    p = out / f"{name}.webp"
    p.parent.mkdir(exist_ok=True)
    im.save(p, quality=q, method=6, **kw)


def crop(im, box, size):
    """box is the centre x, centre y and height, as shares of the picture."""
    w, h = im.size
    ch = box[2] * h
    cw = ch * size[0] / size[1]
    x = min(max(box[0] * w - cw / 2, 0), w - cw)
    y = min(max(box[1] * h - ch / 2, 0), h - ch)
    return im.crop((round(x), round(y), round(x + cw), round(y + ch))).resize(size, Image.LANCZOS)


def disc(im, size, inset=0.0):
    """A square picture cut to the circle in it."""
    s = size * 4
    mask = Image.new("L", (s, s))
    ImageDraw.Draw(mask).ellipse([inset * s, inset * s, s - inset * s, s - inset * s], fill=255)
    im = im.convert("RGB").resize((size, size), Image.LANCZOS)
    im.putalpha(mask.resize((size, size), Image.LANCZOS))
    return im


op = lambda p: Image.open(p).convert("RGB")
play = lambda n: op(media / f"{n}.jpg")
sky = lambda n: op(out / f"skyline/{n}-900.webp")

# --- the wall: 23 portraits, a few pictures among type, sounds, polls and questions ---
CSS = """
*{margin:0;box-sizing:border-box}
@font-face{font-family:C;src:url(FONT) format('woff2');font-weight:200 700}
body{width:320px;height:480px;font-family:C;background:#0b0a09;color:#f6f1ea;letter-spacing:-.025em;overflow:hidden}
.c{position:absolute;inset:0;padding:30px 28px;display:flex;flex-direction:column;justify-content:flex-end;font-size:58px;line-height:.94;font-weight:600}
.l{background:#f6f1ea;color:#0a0908}.r{background:#c9462c;color:#fff}.m{align-items:center;justify-content:center;text-align:center}
.t{font-weight:300}svg{position:absolute;inset:0}
"""
WAVE = [18, 34, 60, 44, 92, 150, 210, 128, 236, 300, 188, 260, 140, 92, 170, 74, 40, 22]
bars = "".join(f'<rect x="{26 + i * 15.2:.1f}" y="{240 - h / 2}" width="8" height="{h}" rx="4" fill="#f6f1ea"/>' for i, h in enumerate(WAVE))
rings = "".join(f'<circle cx="160" cy="240" r="{r}" fill="none" stroke="#f6f1ea" stroke-width="13"/>' for r in range(14, 330, 27))
bend = "".join(
    '<path d="' + "M" + " L".join(f"{x + 34 * 2.718 ** (-(((y - 240) / 95) ** 2)) * (1 if x > 160 else -1) * 2.718 ** (-(((x - 160) / 90) ** 2)):.1f},{y}" for y in range(-10, 500, 10)) + '" fill="none" stroke="#0a0908" stroke-width="9"/>'
    for x in range(5, 330, 20)
)
wind = "".join(
    f'<path d="M-20,{y} C70,{y - 90 + (i * 37) % 60} 170,{y + 100 - (i * 53) % 80} 340,{y - 50 + (i * 29) % 70}" fill="none" stroke="#f6f1ea" stroke-opacity="{.3 + (i * 7 % 10) / 14:.2f}" stroke-width="{2 + i % 3 * 2}"/>'
    for i, y in enumerate(range(110, 520, 22))
)
CARDS = {
    "older": '<div class="c l"><span class="t">Sharks are</span>older than trees.</div>',
    "sound": f'<div class="c"></div><svg>{bars}</svg>',
    "guess": '<div class="c m r" style="font-size:380px">?</div>',
    "poll": '<div class="c m l" style="bottom:50%;font-size:92px">this</div><div class="c m" style="top:50%;font-size:92px;font-weight:300">that</div>',
    "rings": f'<svg style="background:#0b0a09">{rings}</svg>',
    "line": '<div class="c l" style="justify-content:flex-start;font-size:66px;font-weight:500">Today<br>I saw<i style="width:7px;height:62px;background:#0a0908;margin-top:12px"></i></div>',
    "site": f'<div class="c" style="background:#121110"></div><svg>{wind}</svg><div style="position:absolute;inset:26px 24px auto;height:56px;border-radius:28px;background:#f6f1ea;color:#0a0908;font-size:27px;font-weight:500;padding:12px 22px">https://</div>',
    "whoa": '<div class="c m" style="font-size:100px">whoa</div>',
    "bend": f'<svg style="background:#f6f1ea">{bend}</svg>',
    "count": '<div class="c m l" style="font-size:420px;padding:0 0 30px">5</div>',
    "far": '<div class="c"><span style="font-size:176px;line-height:.8;letter-spacing:-.04em">30</span><span class="t" style="margin-top:22px;font-size:44px">Earths to the Moon</span></div>',
    "deep": '<div class="c r"><span class="t" style="font-size:44px">Down to</span><span style="font-size:76px">10,935</span><span class="t" style="font-size:44px">metres</span></div>',
}


def film(im):
    """A picture with a play mark on it."""
    s = 4
    d = Image.new("RGBA", (TW * s, TH * s))
    g = ImageDraw.Draw(d)
    x, y = 160 * s, 240 * s
    g.ellipse([x - 58 * s, y - 58 * s, x + 58 * s, y + 58 * s], fill=(246, 241, 234, 255))
    g.polygon([(x - 17 * s, y - 27 * s), (x - 17 * s, y + 27 * s), (x + 29 * s, y)], fill=(10, 9, 8, 255))
    im.paste(d.resize((TW, TH), Image.LANCZOS), (0, 0), d.resize((TW, TH), Image.LANCZOS))
    return im


P = (TW, TH)
PICTURES = {
    "earth": lambda: crop(play("earth"), (0.5, 0.505, 1.0), P),
    "moon": lambda: crop(play("moon"), (0.36, 0.5, 0.9), P),
    "snow": lambda: crop(play("snow"), (0.5, 0.505, 0.86), P),
    "medusa": lambda: crop(play("medusa"), (0.56, 0.5, 1.0), P),
    "astronaut": lambda: film(crop(play("astronaut"), (0.54, 0.36, 0.72), P)),
    "jupiter": lambda: crop(play("jupiter"), (0.34, 0.5, 0.78), P),
    "eclipse": lambda: crop(play("eclipse"), (0.7, 0.42, 0.8), P),
    "nebula": lambda: crop(play("nebula"), (0.5, 0.5, 1.0), P),
    "bridge": lambda: crop(sky("bridge"), (0.53, 0.5, 0.8), P),
    "lights": lambda: crop(sky("lights"), (0.5, 0.5, 0.9), P),
    "lake": lambda: crop(op(photos / "tovel.jpg"), (0.5, 0.5, 0.86), P),
}
# Keep the count in step with TILE_COUNT in lib/eye-engine.ts. Neighbours in this list sit near each other on the wall.
ORDER = "older earth sound guess medusa poll rings snow line astronaut site moon whoa nebula bend lights count jupiter far eclipse deep lake bridge".split()

with sync_playwright() as p:
    b = p.chromium.launch(executable_path=os.environ.get("CHROMIUM"))
    page = b.new_page(viewport={"width": TW, "height": TH})
    css = CSS.replace("FONT", (root / "app/fonts/ClashDisplay-Variable.woff2").as_uri())
    tmp = root / "scripts/.card.html"
    sheet = Image.new("RGB", (TW, TH * len(ORDER)))
    for i, n in enumerate(ORDER):
        if n in CARDS:
            tmp.write_text(f"<style>{css} svg{{width:320px;height:480px}}</style>{CARDS[n]}")
            page.goto(tmp.as_uri())
            page.evaluate("document.fonts.ready")
            im = Image.open(io.BytesIO(page.screenshot())).convert("RGB")
        else:
            im = PICTURES[n]()
        sheet.paste(im, (0, TH * i))
    tmp.unlink()
    b.close()
save(sheet, "eye/tiles", 80)
print(len(ORDER), "tiles")

# --- the eye ---
eye = op(photos / "eye.jpg")
save(eye.resize((1200, 1080), Image.LANCZOS), "eye/eye", 72)
r = 400
save(eye.crop((1200 - r, 1030 - r, 1200 + r, 1030 + r)).resize((560, 560), Image.LANCZOS), "eye/iris", 86)
# the picture the intro pulls back from
save(crop(play("earth"), (0.5, 0.505, 1.0), (1400, 2100)), "eye/first", 78)

# --- things to play with ---
w = play("earth").width
save(disc(play("earth").crop([round(w * k) for k in (0.0567, 0.0527, 0.9387, 0.9347)]), 640, 0.002), "play/earth", 84)
w = play("moon").width
save(disc(play("moon").crop([round(w * k) for k in (0.001, 0.0, 0.999, 0.998)]), 420, 0.004), "play/moon", 84)
subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", "1.7", "-t", "5.6", "-i", media / "bloop.wav", "-af",
                "highpass=f=45,volume=3dB,alimiter=limit=0.89:level=0,afade=in:d=0.35,afade=out:st=4.6:d=1",
                "-ar", "44100", "-ac", "1", "-b:a", "96k", out / "play/bloop.mp3"], check=True)
