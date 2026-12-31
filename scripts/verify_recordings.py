"""Offline release check. Never downloads content, accesses a key, or calls Gemini.

The original three files remain byte-for-byte pinned. Extra files are ready only
when a human-approved chapter-specific recording and source fingerprint have been
recorded; this is a necessary metadata/audio integrity gate, not semantic review.
"""
from pathlib import Path
import hashlib
import json
import math
import re
import wave
import uuid

BOOK_ID = "cd8ea2ab-a7c1-4fb2-97a8-a19f70cdd2f1"
ORIGINALS = {
    "ch1.wav": "6f117a6f4e6cb3460720f4bfe3f39eb1506c250e45d43dca6b1d7a9a07b9aca0",
    "ch2.wav": "cc7b7c403c92b37bf60675171c8267fb0856c566cee1093c449f7a0e91dd9f13",
    "ch3.wav": "2616b82b5f378c274b19d40603f711b18825738136920e385731f57ed1741cfa",
    "ch1.wav.wav": "0aff90623bd83020580fd0bbcb078f03fb919081e65c43aa3d2f28ed310b373b",
}
SHA = re.compile(r"^[a-f0-9]{64}$")


def digest(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def inspect_wav(path):
    with wave.open(str(path), "rb") as reader:
        if (reader.getnchannels(), reader.getsampwidth(), reader.getframerate(), reader.getcomptype()) != (1, 2, 24000, "NONE"):
            raise ValueError(f"Unexpected PCM format: {path.name}")
        frames = reader.getnframes()
        # Also verify RIFF length is real and not merely a header claiming duration.
        pcm = reader.readframes(frames)
        if len(pcm) != frames * 2 or not any(pcm) or frames < 24000:
            raise ValueError(f"Empty, truncated, silent or implausibly short recording: {path.name}")
        return frames / 24000


def verify(directory):
    directory = Path(directory)
    for name, expected in ORIGINALS.items():
        path = directory / name
        if not path.is_file() or digest(path) != expected:
            raise ValueError(f"Original recording missing/modified: {name}")
        inspect_wav(path)
    m = json.loads((directory / "verified-recordings.json").read_text())
    if m.get("schemaVersion") != 1 or m.get("bookId") != BOOK_ID or not isinstance(m.get("recordings"), list):
        raise ValueError("Invalid approved manifest for free book")
    chapters, used_ids, used_hashes = set(), set(), set(ORIGINALS.values())
    for r in m["recordings"]:
        if not isinstance(r, dict):
            raise ValueError("Invalid recording entry")
        n = r.get("chapterNumber")
        if type(n) is not int or n not in range(4, 31) or n in chapters:
            raise ValueError("Invalid or duplicate chapter number")
        try:
            valid_uuid = str(uuid.UUID(r.get("chapterId", ""))) == r.get("chapterId")
        except (ValueError, AttributeError, TypeError):
            valid_uuid = False
        if not valid_uuid or r.get("chapterId") in used_ids or not all(isinstance(r.get(k), str) and SHA.fullmatch(r[k]) for k in ("fileSha256", "sourceSha256")):
            raise ValueError(f"Invalid source/file mapping for chapter {n}")
        if r.get("model") != "gemini-3.8-flash-tts" or r.get("voice") != "Kore" or r.get("reviewed") is not True or r.get("answersExcluded") is not True:
            raise ValueError(f"Missing required recorded Gemini provenance/review for chapter {n}")
        seconds = r.get("durationSeconds")
        if type(seconds) not in (int, float) or not math.isfinite(seconds) or seconds <= 0:
            raise ValueError(f"Invalid recorded duration for chapter {n}")
        name = directory / f"ch{n}.wav"
        if not name.is_file() or digest(name) != r["fileSha256"] or r["fileSha256"] in used_hashes:
            raise ValueError(f"Missing, mismatched or duplicate audio for chapter {n}")
        actual = inspect_wav(name)
        if not math.isclose(seconds, actual, abs_tol=0.05, rel_tol=0):
            raise ValueError(f"Duration mismatch for chapter {n}")
        used_hashes.add(r["fileSha256"])
        chapters.add(n)
        used_ids.add(r["chapterId"])
    # A new recording on disk without a reviewed entry must not be called ready.
    actual_extras = {n for n in range(4, 31) if (directory / f"ch{n}.wav").is_file()}
    if actual_extras != chapters:
        raise ValueError("Extra WAVs not represented in reviewed manifest")
    return [1, 2, 3, *sorted(chapters)]


if __name__ == "__main__":
    ready = verify(Path(__file__).resolve().parents[1] / "audio")
    print(f"Offline WAV/manifest integrity: {len(ready)}/30 recorded chapters ready; {30-len(ready)} missing")
    print("Ready chapters:", ", ".join(map(str, ready)))
