import tempfile
import unittest
from pathlib import Path
from transcribe_queue import normalize, stamp, to_vtt, run_queue, read_json


class QueueTests(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.root = Path(self.tmp.name)
        self.job = {"video_id": "abcdefghijk", "media_url": "https://example.com/audio.mp3", "rights": "owned", "credit": "Mossy original"}
        self.calls = 0

    def tearDown(self):
        self.tmp.cleanup()

    def fake(self, job):
        self.calls += 1
        return (*to_vtt([(0, 1.2, "This is a test."), (1.2, 2.5, "Good morning.")], 3), 3)

    def test_vtt(self):
        text, n = to_vtt([(0, 1.2, " Hello  world "), (1.1, 2, "<good>")], 3)
        self.assertEqual(n, 2)
        self.assertIn("00:00:01.200 --> 00:00:02.000", text)
        self.assertIn("&lt;good&gt;", text)
        self.assertEqual(stamp(59.9996), "00:01:00.000")

    def test_cached_and_preserves_legacy(self):
        (self.root / "N5vBLtVW3po.vtt").write_text("WEBVTT\n\n")
        run_queue(self.root, [self.job], process=self.fake)
        run_queue(self.root, [self.job], process=self.fake)
        self.assertEqual(self.calls, 1)
        self.assertEqual(read_json(self.root / "index.json", []), ["N5vBLtVW3po", "abcdefghijk"])
        self.assertEqual(read_json(self.root / "ai-status.json", {})["abcdefghijk"]["review"], "unreviewed")

    def test_failed_retry(self):
        def fail(job):
            self.calls += 1
            raise RuntimeError("private detail")
        run_queue(self.root, [self.job], process=fail)
        run_queue(self.root, [self.job], process=fail)
        self.assertEqual(self.calls, 1)
        self.assertNotIn("private detail", (self.root / "ai-status.json").read_text())
        run_queue(self.root, [self.job], process=self.fake, retry=True)
        self.assertTrue((self.root / "abcdefghijk.vtt").exists())

    def test_rejects_unapproved_inputs(self):
        for bad in ({"media_url": "https://www.youtube.com/watch"}, {"media_url": "http://example.com/a.mp3"}, {"media_url": "https://example.com/a.mp3?token=secret"}, {"rights": "unknown"}, {"video_id": "../bad"}):
            with self.assertRaises(ValueError):
                normalize({**self.job, **bad})

    def test_no_jobs(self):
        self.assertEqual(run_queue(self.root, [], process=self.fake), 0)
        self.assertEqual(self.calls, 0)


if __name__ == "__main__":
    unittest.main()
