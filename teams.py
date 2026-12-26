"""Builds the other families' pages from index.html, so every fix reaches all of them. Run after each change to index.html."""
import re
from pathlib import Path

ROOT = Path(__file__).parent
TEAMS = {
    "ia": """const TEAM={
  key:'duck-game-ia',names:['איתי','עלמה'],pets:[['איתיצ׳וק'],['מוקה']],boy:[true,false],together:'ממשיכים',
  hair:['#1d1b1f','#3d2314'],shade:['#000','#29160b'],cut:['short','wavy'],col:['#2f7de0','#d9641e'],card:['#0f7a5c','#0f8fa3'],shell:['#d8e8ff','#ffe3cf'],skin:['#ffe6d5','#f5cdb2'],
  level:[0,2],say:'איתי אִיתַי|עלמה Alma|איתיצ׳וק אִיתַיצ׳וּק|מוקה מוּקָה'
};
""",
    # Players are typed in on the page and stay on that device
    "play": (ROOT / "setup-team.js").read_text(encoding="utf-8"),
}

page = (ROOT / "index.html").read_text(encoding="utf-8")
for folder, team in TEAMS.items():
    built, n = re.subn(r"(// TEAM-START[^\n]*\n).*?(// TEAM-END)", lambda m: m[1] + team + m[2], page, flags=re.S)
    assert n == 1
    if folder == "play":
        assert built.count("// SETUP-HERE") == 1
        built = built.replace("// SETUP-HERE", (ROOT / "setup.js").read_text(encoding="utf-8") + "// SETUP-HERE")
    (ROOT / folder).mkdir(exist_ok=True)
    (ROOT / folder / "index.html").write_text(built, encoding="utf-8", newline="\n")
