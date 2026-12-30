"""Isolated no-network coverage of the cost guard. Every DB/TTS call is injected."""
import base64
import pathlib
import tempfile
import unittest

from generate_audio import ORIGINAL_CHAPTERS, allowed_chapters, generate

class AudioCostGuardTests(unittest.TestCase):
    def fixtures(self, directory):
        output = pathlib.Path(directory)
        originals = {i: f"existing chapter {i}".encode() for i in range(1, 4)}
        for i, data in originals.items():
            (output / f"ch{i}.wav").write_bytes(data)
        return output, originals

    def test_schedule_skips_27_additional_chapters_and_preserves_originals(self):
        reads, calls = [], []
        def fake_db(query):
            reads.append(query)
            if query.startswith("books?"):
                return [{"id": "book"}]
            if query.startswith("chapters?"):
                return [{"id": str(i), "chapter_number": i} for i in range(1, 31)]
            self.fail("Unexpected page read: " + query)
        def fake_tts(*args):
            calls.append(args)
            self.fail("Unexpected TTS call")
        with tempfile.TemporaryDirectory() as temp:
            output, originals = self.fixtures(temp)
            generate({"GITHUB_EVENT_NAME": "schedule"}, output, fake_db, fake_tts)
            self.assertEqual(len(reads), 2)
            self.assertEqual(calls, [])
            self.assertEqual({p.name for p in output.iterdir()}, {"ch1.wav", "ch2.wav", "ch3.wav"})
            for i, data in originals.items():
                self.assertEqual((output / f"ch{i}.wav").read_bytes(), data)

    def test_default_and_manual_without_optin_are_original_only(self):
        self.assertEqual(allowed_chapters({}), ORIGINAL_CHAPTERS)
        self.assertEqual(allowed_chapters({"GITHUB_EVENT_NAME": "workflow_dispatch",
                                            "AUDIO_APPROVE_POTENTIAL_COST": "false"}), ORIGINAL_CHAPTERS)

    def test_invalid_or_scheduled_optins_fail_closed_before_network(self):
        for event, extra, approve in [
            ("schedule", "4", "true"), ("workflow_dispatch", "4", "false"),
            ("workflow_dispatch", "4,5", "true"), ("workflow_dispatch", "31", "true"),
            ("workflow_dispatch", "", "true"), ("workflow_dispatch", "3", "true"),
        ]:
            with self.subTest(event=event, extra=extra, approve=approve):
                with tempfile.TemporaryDirectory() as temp:
                    def no_network(*args):
                        self.fail("Invalid optin must not access network")
                    with self.assertRaises(ValueError):
                        generate({"GITHUB_EVENT_NAME": event, "AUDIO_EXTRA_CHAPTER": extra,
                                  "AUDIO_APPROVE_POTENTIAL_COST": approve},
                                 temp, no_network, no_network)

    def test_misdirected_actions_dispatch_never_reaches_legacy_network(self):
        for ref in ["refs/heads/qa/ai-masterni-reskin-20261230",
                    "refs/heads/qa/reader-recorded-audio-readiness-20261230",
                    "refs/heads/other", "refs/tags/v1", ""]:
            for extra, approved in [("", "false"), ("17", "true"), ("13-21", "false")]:
                with self.subTest(ref=ref, extra=extra, approved=approved):
                    with tempfile.TemporaryDirectory() as temp:
                        def no_network(*args):
                            self.fail("Non-main legacy dispatch must not access network")
                        with self.assertRaises(ValueError):
                            generate({"GITHUB_ACTIONS":"true", "GITHUB_REF":ref,
                                      "GITHUB_EVENT_NAME":"workflow_dispatch",
                                      "AUDIO_EXTRA_CHAPTER":extra,
                                      "AUDIO_APPROVE_POTENTIAL_COST":approved},
                                     temp, no_network, no_network)

    def test_main_scheduled_and_explicit_optin_route_remain_intact(self):
        self.assertEqual(allowed_chapters({"GITHUB_ACTIONS":"true",
                                            "GITHUB_REF":"refs/heads/main",
                                            "GITHUB_EVENT_NAME":"schedule"}), ORIGINAL_CHAPTERS)
        self.assertEqual(allowed_chapters({"GITHUB_ACTIONS":"true",
                                            "GITHUB_REF":"refs/heads/main",
                                            "GITHUB_EVENT_NAME":"workflow_dispatch",
                                            "AUDIO_EXTRA_CHAPTER":"17",
                                            "AUDIO_APPROVE_POTENTIAL_COST":"true"}),
                         ORIGINAL_CHAPTERS | {17})

    def test_explicit_manual_optin_allows_exactly_one_new_chapter(self):
        reads, calls = [], []
        def fake_db(query):
            reads.append(query)
            if query.startswith("books?"): return [{"id": "book"}]
            if query.startswith("chapters?"): return [{"id": str(i), "chapter_number": i} for i in range(1, 31)]
            self.assertIn("chapter_id=eq.17", query)
            return [{"content": "Synthetic chapter 17"}]
        def fake_tts(url, headers, body):
            calls.append(body)
            return {"candidates": [{"content": {"parts": [{"inlineData": {"data": base64.b64encode(b"test recording").decode()}}]}}]}
        with tempfile.TemporaryDirectory() as temp:
            output, originals = self.fixtures(temp)
            generate({"GITHUB_EVENT_NAME": "workflow_dispatch", "AUDIO_EXTRA_CHAPTER": "17",
                      "AUDIO_APPROVE_POTENTIAL_COST": "true", "GEMINI_API_KEY": "fake-key-only"},
                     output, fake_db, fake_tts)
            self.assertEqual(len(reads), 3)
            self.assertEqual(len(calls), 1)
            self.assertEqual((output / "ch17.wav").read_bytes(), b"test recording")
            self.assertEqual({p.name for p in output.iterdir()}, {"ch1.wav", "ch2.wav", "ch3.wav", "ch17.wav"})
            for i, data in originals.items():
                self.assertEqual((output / f"ch{i}.wav").read_bytes(), data)

    def test_missing_original_recording_remains_eligible(self):
        with tempfile.TemporaryDirectory() as temp:
            output, originals = self.fixtures(temp)
            (output / "ch2.wav").unlink()
            calls=[]
            def fake_db(query):
                if query.startswith("books?"): return [{"id":"book"}]
                if query.startswith("chapters?"): return [{"id":str(i), "chapter_number":i} for i in range(1,31)]
                self.assertIn("chapter_id=eq.2",query)
                return [{"content":"Synthetic chapter 2"}]
            def fake_tts(*args):
                calls.append(args)
                return {"candidates":[{"content":{"parts":[{"inlineData":{"data":base64.b64encode(b"replacement").decode()}}]}}]}
            generate({"GITHUB_EVENT_NAME":"schedule","GEMINI_API_KEY":"fake-key-only"},output,fake_db,fake_tts)
            self.assertEqual(len(calls),1)
            self.assertEqual((output/"ch2.wav").read_bytes(), b"replacement")
            self.assertEqual((output/"ch1.wav").read_bytes(), originals[1])
            self.assertEqual((output/"ch3.wav").read_bytes(), originals[3])

if __name__ == "__main__":
    unittest.main()
