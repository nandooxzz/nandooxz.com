import json, re, sys
SKILL = r"C:/Users/ferna/Documents/Claude 4 Nandooxz/Videos Gen/.claude/skills/nandooxz-esquetes"
sys.path.insert(0, SKILL + "/scripts")
src = open(SKILL + "/scripts/build_sketch.py", encoding="utf-8").read()
# pega o tema verde direto do script do esquete, para não divergir
ns = {}
exec(src[src.index("THEMES = {"):src.index("\n}\n", src.index("THEMES = {")) + 3], ns)
theme = {**ns["THEMES"]["verde"], "bpm": 140.0, "bpmKnown": False, "style": "polido", "glow": 1.0,
         "fx": True, "bokeh": 1.0, "rig": True}
chars = {
    "nando": {"skin": "#a78b7c", "hair": "#3a2b23", "shirt": "#0d0d0f", "stripe": None, "headphones": "#1c1c1f"},
    "claude": {"neon": theme["accent"], "body": theme["claudeBody"], "eyes": "#000000", "mustache": "#000000", "hat": theme["hat"]},
}
# uma "fala" só, sem texto: plano aberto, Bro curtindo (pulsa, olho feliz), nando no headbang
timeline = [{"start": 0, "end": 1e6, "talk_end": 1e6, "who": "claude", "shot": "wide", "mood": "happy",
             "prop": None, "gesture": "headbang"}]
S = int(sys.argv[1])
page = open(SKILL + "/assets/scene.html", encoding="utf-8").read()
for k, v in {
    "__DURATION__": "60", "__TIMELINE__": json.dumps(timeline), "__PROPS__": "[]",
    "__THEME__": json.dumps(theme), "__CHARS__": json.dumps(chars), "__CAPTIONS__": "", "__AUDIO__": "",
    "__FONT_FACE__": "@font-face { font-family: 'JetBrains Mono'; font-weight: 500; src: url('media/jetbrains-mono-500.woff2') format('woff2'); }",
    "__FONT_STACK__": "'JetBrains Mono', monospace", "__CAPTION_COLOR__": theme["caption"], "__TAG_COLOR__": theme["accent"],
    "__TAG_GLOW__": "rgba(0,255,29,0.6)", "__BG__": theme["bg"], "__TITLE__": "vibe loop",
}.items():
    page = page.replace(k, v)
# quadro quadrado e câmera do plano aberto mais perto (o original é pensado para 9:16)
reps = [
    ('content="width=1080, height=1920"', f'content="width={S}, height={S}"'),
    ('width="1080" height="1920"', f'width="{S}" height="{S}"'),
    ("const W = 1080, H = 1920;", f"const W = {S}, H = {S};"),
    ("new THREE.PerspectiveCamera(50, W / H", "new THREE.PerspectiveCamera(40, W / H"),
    ("wide: { pos: [0, 2.0, 6.0], look: [0, 1.1, -0.4] }", "wide: { pos: [0, 1.75, 4.4], look: [0, 1.3, -0.4] }"),
]
for a, b in reps:
    assert page.count(a) == 1, a
    page = page.replace(a, b)
open("index.html", "w", encoding="utf-8").write(page)
print("ok")
