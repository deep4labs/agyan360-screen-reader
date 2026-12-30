# Makes audio/chN.wav for free-book chapters that don't have audio yet.
# Safe default: only the original three chapters. One extra chapter requires
# a deliberately authorized, bounded manual dispatch; scheduled jobs cannot opt in.
import base64, json, os, pathlib, urllib.request

DB = "https://vzaomlrebciotqabwzja.supabase.co/rest/v1/"
DB_KEY = "sb_publishable_jR267TXZtI6NROWetyZAJg_X9QNcgmO"  # public key
URL = "https://generativelanguage.googleapis.com/v1beta/models/gemini-3.8-flash-tts:generateContent"
ORIGINAL_CHAPTERS = frozenset(range(1, 4))

def allowed_chapters(env):
    # A mistaken manual dispatch on an isolated QA/design branch must never
    # fall through to legacy Gemini. The dedicated free-quarantine workflow
    # handles its own exact branch and does not invoke this entrypoint.
    if env.get("GITHUB_ACTIONS") == "true" and env.get("GITHUB_REF") != "refs/heads/main":
        raise ValueError("Legacy audio is restricted to the main branch; use the guarded free-quarantine runner.")
    extra = env.get("AUDIO_EXTRA_CHAPTER", "").strip()
    approved = env.get("AUDIO_APPROVE_POTENTIAL_COST", "").lower() == "true"
    if not extra and not approved:
        return ORIGINAL_CHAPTERS
    # Fail closed, before database reads or TTS calls. Restrict to one new
    # chapter (4–30); a new owner-approved dispatch is required for each.
    if env.get("GITHUB_EVENT_NAME") != "workflow_dispatch" or not approved:
        raise ValueError("Extra chapter requires manual dispatch and explicit potential cost approval.")
    if extra not in {str(n) for n in range(4, 31)}:
        raise ValueError("Specify exactly one extra chapter number from 4 to 30.")
    return ORIGINAL_CHAPTERS | {int(extra)}

def call(url, headers, body=None):
    data = json.dumps(body).encode() if body else None
    with urllib.request.urlopen(urllib.request.Request(url, data, headers), timeout=180) as r:
        return json.load(r)

def db(query):
    return call(DB + query, {"apikey": DB_KEY})

def generate(env, output_dir, db_fn=db, call_fn=call):
    allowed = allowed_chapters(env)
    output_dir = pathlib.Path(output_dir)
    output_dir.mkdir(exist_ok=True)
    books = db_fn("books?select=id&is_free=eq.true&is_published=eq.true&limit=1")
    if not books:
        raise SystemExit("No free book found. Run free-book.sql first.")
    chapters = db_fn(f"chapters?select=id,chapter_number&book_id=eq.{books[0]['id']}&is_published=eq.true&order=chapter_number")
    for c in chapters:
        number = c.get("chapter_number")
        if type(number) is not int or number not in allowed:
            print("Skipped chapter", number, "(outside approved audio scope)")
            continue
        out = output_dir / f"ch{number}.wav"
        if out.exists():
            continue
        pages = db_fn(f"chapter_pages?select=content&chapter_id=eq.{c['id']}&order=page_number")
        if not pages:
            continue
        # Read the secret lazily, only when a missing allowed recording exists.
        res = call_fn(URL, {"x-goog-api-key": env["GEMINI_API_KEY"], "Content-Type": "application/json"}, {
            "contents": [{"role": "user", "parts": [{
                "text": "\n\n".join(p["content"] for p in pages),
                "speech_metadata": {"style": "warm, cheerful teacher, natural Hinglish"}}]}],
            "generationConfig": {"responseModalities": ["AUDIO"],
                                 "speechConfig": {"voiceConfig": {"voice": "Kore"}}}})
        out.write_bytes(base64.b64decode(res["candidates"][0]["content"]["parts"][0]["inlineData"]["data"]))
        print("Created", out)

if __name__ == "__main__":
    generate(os.environ, "audio")
