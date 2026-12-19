"""Mossy: transcribe approved, timestamp-aligned media once per YouTube video.

The public repository stores only WebVTT and source-credit metadata, never audio.
A queue entry must point to a direct, public media file that can be republished
as a transcript. It is not a YouTube downloader.
"""
from __future__ import annotations

import argparse
import hashlib
import ipaddress
import json
import math
import os
import re
import socket
import subprocess
import tempfile
import urllib.parse
import urllib.request
from datetime import datetime, timezone
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1] / "dict"
ID = re.compile(r"^[A-Za-z0-9_-]{11}$")
RIGHTS = {"owned", "cc-by", "public-domain", "written-permission"}
MAX_BYTES = 160 * 1024 * 1024
MAX_SECONDS = 120 * 60
MODEL = "base.en"
MEDIA_FORMATS = "mp3,wav,mov,mp4,m4a,3gp,3g2,mj2,matroska,webm,ogg,flac,aac"


def read_json(path, default):
    return json.loads(path.read_text(encoding="utf-8")) if path.exists() else default


def write_json(path, obj):
    data = json.dumps(obj, ensure_ascii=False, indent=2, sort_keys=True) + "\n"
    if not path.exists() or path.read_text(encoding="utf-8") != data:
        path.write_text(data, encoding="utf-8")


def normalize(job):
    if not isinstance(job, dict):
        raise ValueError("queue item must be an object")
    for field in ("video_id", "media_url", "rights", "credit"):
        if not isinstance(job.get(field), str) or not job[field].strip():
            raise ValueError(f"missing {field}")
    out = {k: job[k].strip() for k in ("video_id", "media_url", "rights", "credit")}
    if not ID.fullmatch(out["video_id"]):
        raise ValueError("invalid video ID")
    if out["rights"] not in RIGHTS:
        raise ValueError("unsupported permission type")
    if len(out["credit"]) > 500 or len(out["media_url"]) > 2000:
        raise ValueError("metadata too long")
    # Never persist secret/signed URLs in a public repository.
    u = urllib.parse.urlsplit(out["media_url"])
    if u.query or u.fragment:
        raise ValueError("use a public media URL without query or fragment")
    if u.scheme != "https" or not u.hostname or u.username or u.password or u.port not in (None, 443):
        raise ValueError("public HTTPS media URL required")
    host = u.hostname.lower().rstrip(".")
    if any(host == x or host.endswith("." + x) for x in ("youtube.com", "youtube-nocookie.com", "youtu.be", "googlevideo.com")):
        raise ValueError("use an approved direct source file, not a YouTube URL")
    return out


def assert_public_url(url):
    u = urllib.parse.urlsplit(url)
    if u.scheme != "https" or not u.hostname or u.username or u.password or u.port not in (None, 443):
        raise ValueError("HTTPS source required")
    host = u.hostname.lower().rstrip(".")
    if any(host == x or host.endswith("." + x) for x in ("youtube.com", "youtube-nocookie.com", "youtu.be", "googlevideo.com")):
        raise ValueError("YouTube media endpoint is not an approved source file")
    # Prevent requests to local, reserved, and cloud metadata addresses.
    for result in socket.getaddrinfo(host, 443, type=socket.SOCK_STREAM):
        ip = ipaddress.ip_address(result[4][0])
        if not ip.is_global:
            raise ValueError("source must resolve to a public address")


class NoRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, req, fp, code, msg, headers, newurl):
        return None


def download(url, dest):
    opener = urllib.request.build_opener(NoRedirect())
    assert_public_url(url)
    # Require a stable direct file, without redirects or cookies.
    req = urllib.request.Request(url, headers={"User-Agent": "MossyDictation/1.0"})
    with opener.open(req, timeout=60) as res, dest.open("wb") as output:
        ctype = res.headers.get_content_type()
        if ctype.startswith("text/") or ctype in ("application/json", "application/xhtml+xml"):
            raise ValueError("source is not a media file")
        length = res.headers.get("Content-Length")
        if length and int(length) > MAX_BYTES:
            raise ValueError("media exceeds 160 MiB")
        count = 0
        while chunk := res.read(65536):
            count += len(chunk)
            if count > MAX_BYTES:
                raise ValueError("media exceeds 160 MiB")
            output.write(chunk)
        if not count:
            raise ValueError("empty media")


def stamp(seconds):
    ms = max(0, round(seconds * 1000))
    h, ms = divmod(ms, 3600000)
    m, ms = divmod(ms, 60000)
    s, ms = divmod(ms, 1000)
    return f"{h:02}:{m:02}:{s:02}.{ms:03}"


def to_vtt(segments, duration):
    lines = ["WEBVTT", ""]
    last_end = 0.0
    count = 0
    for s, e, text in segments:
        if not (math.isfinite(s) and math.isfinite(e)):
            raise ValueError("invalid timestamp")
        s = max(last_end, s, 0.0)
        e = min(e, duration)
        text = re.sub(r"\s+", " ", text).strip().replace("-->", "→")
        text = text.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;")
        if not text or e <= s + .01:
            continue
        lines.extend((f"{stamp(s)} --> {stamp(e)}", text, ""))
        last_end = e
        count += 1
    if not count:
        raise ValueError("no usable English speech")
    return "\n".join(lines) + "\n", count


def load_pcm(path):
    """Decode our normalized 16 kHz mono PCM without PyAV version-dependent APIs."""
    import wave
    import numpy as np
    with wave.open(str(path), "rb") as audio:
        if (audio.getnchannels(), audio.getsampwidth(), audio.getframerate()) != (1, 2, 16000):
            raise ValueError("expected 16 kHz mono 16-bit PCM")
        return np.frombuffer(audio.readframes(audio.getnframes()), dtype="<i2").astype(np.float32) / 32768.0


def transcribe(job):
    with tempfile.TemporaryDirectory(prefix="mossy-audio-") as tmp:
        media = Path(tmp) / "source.media"
        wave = Path(tmp) / "speech.wav"
        download(job["media_url"], media)
        # Disable nested network protocols in media processing.
        probe = subprocess.run(
            ["ffprobe", "-v", "error", "-protocol_whitelist", "file,pipe", "-format_whitelist", MEDIA_FORMATS,
             "-show_entries", "format=duration", "-of", "json", str(media)],
            check=True, capture_output=True, text=True, timeout=90,
        )
        duration = float(json.loads(probe.stdout)["format"]["duration"])
        if not math.isfinite(duration) or not 0 < duration <= MAX_SECONDS:
            raise ValueError("source duration must be within 120 minutes")
        subprocess.run(
            ["ffmpeg", "-nostdin", "-v", "error", "-protocol_whitelist", "file,pipe", "-format_whitelist", MEDIA_FORMATS,
             "-i", str(media), "-map", "0:a:0", "-t", str(duration),
             "-vn", "-ac", "1", "-ar", "16000", "-acodec", "pcm_s16le", "-y", str(wave)],
            check=True, capture_output=True, timeout=300,
        )
        from faster_whisper import WhisperModel
        model = WhisperModel(MODEL, device="cpu", compute_type="int8", cpu_threads=4)
        segments, _ = model.transcribe(load_pcm(wave), language="en", beam_size=3, vad_filter=True,
                                       condition_on_previous_text=False)
        return (*to_vtt(((s.start, s.end, s.text) for s in segments), duration), round(duration, 2))


def fingerprint(job):
    return hashlib.sha256(json.dumps(job, sort_keys=True).encode()).hexdigest()


def run_queue(root, jobs, *, process=transcribe, retry=False, limit=2):
    root.mkdir(parents=True, exist_ok=True)
    status_path = root / "ai-status.json"
    status = read_json(status_path, {})
    count = 0
    for raw in jobs:
        job = normalize(raw)
        vid = job["video_id"]
        target = root / (vid + ".vtt")
        if target.exists():  # Never replace existing manual or AI captions.
            continue
        fp = fingerprint(job)
        previous = status.get(vid, {})
        if previous.get("status") == "failed" and previous.get("fingerprint") == fp and not retry:
            continue
        if count >= limit:
            break
        count += 1
        provenance = {"credit": job["credit"], "rights": job["rights"],
                      "fingerprint": fp, "method": "whisper", "model": MODEL}
        try:
            vtt, cues, duration = process(job)
            target.write_text(vtt, encoding="utf-8")
            status[vid] = {**provenance, "status": "ready", "cues": cues,
                           "duration": duration, "review": "unreviewed",
                           "processed_at": datetime.now(timezone.utc).isoformat()}
            print(f"{vid}: ready ({cues} cues)", flush=True)
        except Exception as exc:
            # Never store the media URL or exception content, which can contain tokens.
            status[vid] = {**provenance, "status": "failed", "error": type(exc).__name__}
            print(f"{vid}: failed ({type(exc).__name__})", flush=True)
        write_json(status_path, status)
    write_json(status_path, status)
    # Include the old subtitle pipeline and every previously generated file.
    write_json(root / "index.json", sorted(p.stem for p in root.glob("*.vtt") if ID.fullmatch(p.stem)))
    return count


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--retry", action="store_true")
    parser.add_argument("--limit", type=int, default=2, choices=(1, 2))
    parser.add_argument("--validate-only", action="store_true")
    args = parser.parse_args()
    jobs = read_json(ROOT / "ai-queue.json", [])
    if not isinstance(jobs, list):
        raise ValueError("ai-queue.json must be an array")
    # Manual dispatch can add a one-off job without persisting its source URL.
    if os.environ.get("MOSSY_VIDEO_ID", "").strip():
        jobs = [{"video_id": os.environ["MOSSY_VIDEO_ID"], "media_url": os.environ.get("MOSSY_MEDIA_URL", ""),
                 "rights": os.environ.get("MOSSY_RIGHTS", ""), "credit": os.environ.get("MOSSY_CREDIT", "")}] + jobs
    jobs = [normalize(j) for j in jobs]
    if args.validate_only:
        print(f"Validated {len(jobs)} queued job(s)")
        return
    print("Processed:", run_queue(ROOT, jobs, retry=args.retry, limit=args.limit))


if __name__ == "__main__":
    main()
