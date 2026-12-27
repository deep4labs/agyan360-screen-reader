# Makes audio/chN.wav for free-book chapters that don't have audio yet.
import base64, json, os, pathlib, urllib.request

DB = "https://vzaomlrebciotqabwzja.supabase.co/rest/v1/"
DB_KEY = "sb_publishable_jR267TXZtI6NROWetyZAJg_X9QNcgmO"  # public key
GEMINI_KEY = os.environ["GEMINI_API_KEY"]                  # GitHub secret
URL = "https://generativelanguage.googleapis.com/v1beta/models/gemini-3.8-flash-tts:generateContent"

def call(url, headers, body=None):
    data = json.dumps(body).encode() if body else None
    with urllib.request.urlopen(urllib.request.Request(url, data, headers), timeout=180) as r:
        return json.load(r)

def db(query):
    return call(DB + query, {"apikey": DB_KEY})

pathlib.Path("audio").mkdir(exist_ok=True)
books = db("books?select=id&is_free=eq.true&is_published=eq.true&limit=1")
if not books:
    raise SystemExit("No free book found. Run free-book.sql first.")

for c in db(f"chapters?select=id,chapter_number&book_id=eq.{books[0]['id']}&is_published=eq.true&order=chapter_number"):
    out = pathlib.Path(f"audio/ch{c['chapter_number']}.wav")
    if out.exists():
        continue
    pages = db(f"chapter_pages?select=content&chapter_id=eq.{c['id']}&order=page_number")
    if not pages:
        continue
    res = call(URL, {"x-goog-api-key": GEMINI_KEY, "Content-Type": "application/json"}, {
        "contents": [{"role": "user", "parts": [{
            "text": "\n\n".join(p["content"] for p in pages),
            "speech_metadata": {"style": "warm, cheerful teacher, natural Hinglish"}}]}],
        "generationConfig": {"responseModalities": ["AUDIO"],
                             "speechConfig": {"voiceConfig": {"voice": "Kore"}}}})
    out.write_bytes(base64.b64decode(res["candidates"][0]["content"]["parts"][0]["inlineData"]["data"]))
    print("Created", out)
