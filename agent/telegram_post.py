#!/usr/bin/env python3
"""Posts today's three puzzles to the Telegram channel, once a day."""
import datetime as dt, json, os, re, sys, urllib.parse, urllib.request
from pathlib import Path
ROOT = Path(__file__).resolve().parent.parent
C = json.loads((ROOT / "config.json").read_text(encoding="utf-8"))
STATE = ROOT / "state" / "telegram_sent.json"

def main():
    found = re.search(r"\d{6,12}:[A-Za-z0-9_-]{30,40}", os.environ.get("TELEGRAM_BOT_TOKEN") or "")
    channel = C.get("telegram_channel", "").lstrip("@")
    if not found or not channel:
        return print("Telegram is not configured, skipping.")
    token = found.group(0)
    if "--check" in sys.argv:
        with urllib.request.urlopen(f"https://api.telegram.org/bot{token}/getMe", timeout=30) as r:
            return print("::warning::token works for bot @" + json.loads(r.read())["result"].get("username", ""))
    day = dt.datetime.now(dt.timezone.utc).date(); sent = json.loads(STATE.read_text()) if STATE.exists() else []
    if str(day) in sent:
        return print("Already posted today.")
    url = C["site_url"].rstrip("/"); w = day.weekday()   # Monday = 0
    lv = lambda fri: "easy" if w < 2 else "medium" if w < 4 else fri if w == 4 else "hard"
    text = "\n".join([f"<b>{day:%A, %B} {day.day}</b>: three new puzzles", "",
        f'<a href="{url}/games/sudoku/?play=1">Daily Sudoku</a> ({"expert" if w == 6 else lv("hard")})',
        f'<a href="{url}/games/word-search/?play=1">Word Search</a> ({lv("medium")}): the leftover letters spell a true fact',
        f'<a href="{url}/games/daily-case/?play=1">The Daily Case</a> ({lv("medium")}): one thief, one answer', "",
        f'More games: <a href="{url}/games/">{url.split("//")[-1]}</a>'])
    body = urllib.parse.urlencode({"chat_id": "@" + channel, "text": text, "parse_mode": "HTML", "disable_web_page_preview": "true"}).encode()
    try:
        with urllib.request.urlopen(f"https://api.telegram.org/bot{token}/sendMessage", data=body, timeout=30) as r:
            ok = json.loads(r.read()).get("ok")
    except Exception as ex:
        return print(f"::warning::Telegram post failed: {type(ex).__name__}")
    if ok:
        STATE.parent.mkdir(exist_ok=True); STATE.write_text(json.dumps((sent + [str(day)])[-30:])); print("Posted to Telegram.")

if __name__ == "__main__":
    main()
