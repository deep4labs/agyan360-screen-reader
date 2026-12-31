"""Offline candidate tests using temporary byte fixtures, never Gemini calls."""
import hashlib
import json
import pathlib
import shutil
import tempfile
import unittest
import wave

from scripts.verify_recordings import BOOK_ID, ORIGINALS, verify

ROOT = pathlib.Path(__file__).resolve().parents[1]

class ReviewedRecordingManifestTests(unittest.TestCase):
    def setUp(self):
        self.temp = tempfile.TemporaryDirectory()
        self.addCleanup(self.temp.cleanup)
        self.audio = pathlib.Path(self.temp.name)
        for name in ORIGINALS:
            shutil.copyfile(ROOT / "audio" / name, self.audio / name)
        self.write_manifest([])

    def write_manifest(self, records):
        (self.audio / "verified-recordings.json").write_text(json.dumps({"schemaVersion":1,"bookId":BOOK_ID,"recordings":records}))

    def fixture(self, n=4, duplicate=False, **overrides):
        # Temporary byte-level test fixture only, never publish or label as chapter narration.
        data = bytearray((self.audio / "ch1.wav").read_bytes())
        if not duplicate:
            data[-1] ^= 1
        path = self.audio / f"ch{n}.wav"
        path.write_bytes(data)
        with wave.open(str(path), "rb") as w:
            duration = w.getnframes()/w.getframerate()
        r = {"chapterNumber":n,"chapterId":f"12345678-1234-4abc-8abc-0123456789{n:02d}","sourceSha256":"a"*64,"fileSha256":hashlib.sha256(data).hexdigest(),"durationSeconds":duration,"model":"gemini-3.8-flash-tts","voice":"Kore","reviewed":True,"answersExcluded":True}
        r.update(overrides)
        return r

    def test_actual_repository_recordings_pass_release_gate(self):
        # Existing reader-tests CI discovers this test before browser tests. Verify
        # actual shipped audio bytes, not just the temporary fixtures below.
        ready = verify(ROOT / "audio")
        self.assertEqual(ready[:3], [1, 2, 3])

    def test_originals_resolved_without_new_files(self):
        self.assertEqual(verify(self.audio), [1,2,3])

    def test_original_changed_fails(self):
        (self.audio/"ch2.wav").write_bytes(b"changed")
        with self.assertRaisesRegex(ValueError,"Original recording"):
            verify(self.audio)

    def test_unreviewed_asset_not_ready(self):
        self.fixture()
        with self.assertRaisesRegex(ValueError,"not represented"):
            verify(self.audio)

    def test_reviewed_integrity_fixture(self):
        self.write_manifest([self.fixture()])
        self.assertEqual(verify(self.audio),[1,2,3,4])

    def test_duplicate_original_audio_rejected(self):
        self.write_manifest([self.fixture(duplicate=True)])
        with self.assertRaisesRegex(ValueError,"duplicate audio"):
            verify(self.audio)

    def test_wrong_voice_or_duration_rejected(self):
        r=self.fixture(voice="Other voice")
        self.write_manifest([r])
        with self.assertRaisesRegex(ValueError,"provenance"):
            verify(self.audio)
        r["voice"]="Kore";r["durationSeconds"]=1
        self.write_manifest([r])
        with self.assertRaisesRegex(ValueError,"Duration mismatch"):
            verify(self.audio)

if __name__ == '__main__':
    unittest.main()
