"""Lấy sẵn phụ đề tiếng Anh cho thư viện dictation.

Cách dùng (trên máy có mạng vào được YouTube):
    pip install youtube-transcript-api
    python tools/fetch_transcripts.py            # chỉ lấy video chưa có
    python tools/fetch_transcripts.py --force    # lấy lại tất cả
Sau đó commit thư mục dict/ rồi đẩy lên GitHub.

Đọc dict/videos.txt, ghi dict/<id>.vtt, dict/index.json (danh sách ID đã có phụ đề)
và dict/status.json (video nào lỗi, vì sao).
"""
import json, os, re, sys, time
from youtube_transcript_api import YouTubeTranscriptApi

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'dict')
ID = re.compile(r'(?:v=|youtu\.be/|shorts/|embed/|^)([\w-]{11})(?![\w-])')
LANGS = ['en', 'en-US', 'en-GB', 'en-CA', 'en-AU']


def ids():
    out = []
    for line in open(os.path.join(ROOT, 'videos.txt'), encoding='utf-8'):
        line = line.split('#', 1)[0].strip()
        m = ID.search(line)
        if m and m.group(1) not in out:
            out.append(m.group(1))
    return out


def ts(x):
    h, r = divmod(x, 3600)
    m, s = divmod(r, 60)
    return f"{int(h):02d}:{int(m):02d}:{s:06.3f}"


def main():
    force = '--force' in sys.argv
    sp = os.path.join(ROOT, 'status.json')
    status = json.load(open(sp, encoding='utf-8')) if os.path.exists(sp) else {}
    api = YouTubeTranscriptApi()
    for vid in ids():
        vtt = os.path.join(ROOT, vid + '.vtt')
        if os.path.exists(vtt) and not force:
            continue
        try:
            lst = api.list(vid)
            try:
                tr, kind = lst.find_manually_created_transcript(LANGS), 'manual'
            except Exception:
                tr, kind = lst.find_generated_transcript(LANGS), 'auto'
            lines = ['WEBVTT', '']
            n = 0
            for sn in tr.fetch():
                t = re.sub(r'\s+', ' ', sn.text).strip()
                if t:
                    lines += [f"{ts(sn.start)} --> {ts(sn.start + sn.duration)}", t, '']
                    n += 1
            open(vtt, 'w', encoding='utf-8').write('\n'.join(lines))
            status[vid] = {'ok': True, 'kind': kind, 'cues': n}
            print('OK  ', vid, kind, n)
        except Exception as e:
            status[vid] = {'ok': False, 'err': f"{type(e).__name__}: {str(e)[:200]}"}
            print('LỖI ', vid, type(e).__name__)
        time.sleep(1.5)
    ready = sorted(f[:-4] for f in os.listdir(ROOT) if f.endswith('.vtt'))
    json.dump(ready, open(os.path.join(ROOT, 'index.json'), 'w'), indent=0)
    json.dump(status, open(sp, 'w', encoding='utf-8'), indent=1, ensure_ascii=False)
    print(f'\nCó phụ đề: {len(ready)} video. Lỗi: {sum(1 for v in status.values() if not v["ok"])}.')


if __name__ == '__main__':
    main()
