#!/usr/bin/env python3
"""Đóng gói giáo trình (Google Docs xuất ra .zip HTML) thành các phần đã mã hoá cho trang giaotrinh.html.

Cách dùng:
  python3 tools/gt_build.py KEYS.json COURSE_ID "Tên khoá" thư-mục-đã-giải-nén [COURSE_ID "Tên" thư-mục ...]

KEYS.json nằm NGOÀI repo, dạng {"COURSE_ID": "<khoá AES-256 dạng base64>"}.
Mỗi khoá tạo ra gt/COURSE_ID/index.json (chỉ có tên các phần) và gt/COURSE_ID/<n>.bin
(base64 của iv + AES-GCM(gzip(JSON {t, h}))). Trang web lấy khoá trong hồ sơ Firestore của
người đăng nhập để giải mã, nên ai không có khoá thì không đọc được nội dung.
"""
import base64, glob, gzip, io, json, os, re, sys
from bs4 import BeautifulSoup, NavigableString, Tag
from PIL import Image
from cryptography.hazmat.primitives.ciphers.aead import AESGCM

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


def sty(tag):
    out = {}
    for part in (tag.get('style') or '').split(';'):
        if ':' in part:
            k, v = part.split(':', 1)
            out[k.strip().lower()] = v.strip().lower()
    return out


def dark(c):
    return c in ('', '#000000', '#000', 'black', 'inherit', 'initial')


def light(c):
    return c in ('', '#ffffff', '#fff', 'white', 'transparent', 'inherit', 'initial')


def img_uri(path, width_px):
    im = Image.open(path)
    if im.mode not in ('RGB', 'RGBA'):
        im = im.convert('RGBA')
    maxw = max(320, min(1000, int(width_px * 1.6) if width_px else 1000))
    if im.width > maxw:
        im = im.resize((maxw, round(im.height * maxw / im.width)), Image.LANCZOS)
    buf = io.BytesIO()
    im.save(buf, 'WEBP', quality=72, method=4)
    return 'data:image/webp;base64,' + base64.b64encode(buf.getvalue()).decode()


def unwrap_href(h):
    m = re.match(r'https://www\.google\.com/url\?q=([^&]+)', h or '')
    if m:
        from urllib.parse import unquote
        return unquote(m.group(1))
    return h


class Cleaner:
    def __init__(self, base):
        self.base = base

    def inline(self, node):
        """Trả về chuỗi HTML gọn cho một nút nội dòng."""
        if isinstance(node, NavigableString):
            t = str(node)
            return t.replace('&', '&amp;').replace('<', '&lt;').replace('>', '&gt;')
        if not isinstance(node, Tag):
            return ''
        name = node.name
        if name == 'br':
            return '<br>'
        if name == 'img':
            s = sty(node)
            w = re.match(r'([\d.]+)px', s.get('width', ''))
            wpx = float(w.group(1)) if w else 0
            src = node.get('src', '')
            p = os.path.join(self.base, src)
            if not os.path.exists(p):
                return ''
            style = f' style="width:{round(wpx)}px"' if wpx else ''
            return f'<img src="{img_uri(p, wpx)}" alt=""{style}>'
        inner = ''.join(self.inline(c) for c in node.children)
        if name == 'a':
            h = unwrap_href(node.get('href'))
            if h and h.startswith('http'):
                return f'<a href="{h}" target="_blank" rel="noopener">{inner}</a>'
            return inner
        if name in ('sup', 'sub'):
            return f'<{name}>{inner}</{name}>'
        if name == 'span':
            if not inner.strip() and '<img' not in inner:
                return inner
            s = sty(node)
            if s.get('font-weight') in ('700', 'bold', '600', '800', '900'):
                inner = f'<b>{inner}</b>'
            if s.get('font-style') == 'italic':
                inner = f'<i>{inner}</i>'
            if 'underline' in s.get('text-decoration', ''):
                inner = f'<u>{inner}</u>'
            if 'line-through' in s.get('text-decoration', ''):
                inner = f'<s>{inner}</s>'
            css = []
            if not dark(s.get('color', '')):
                css.append('color:' + s['color'])
            if not light(s.get('background-color', '')):
                css.append('background:' + s['background-color'])
            if css:
                inner = f'<span style="{";".join(css)}">{inner}</span>'
            return inner
        return inner

    def block(self, node):
        if isinstance(node, NavigableString):
            return str(node).strip() and f'<p>{self.inline(node)}</p>' or ''
        if not isinstance(node, Tag):
            return ''
        name = node.name
        if name in ('h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'p'):
            inner = ''.join(self.inline(c) for c in node.children)
            if not re.sub(r'(&nbsp;|\s|<br>)', '', inner) and '<img' not in inner:
                return ''
            s = sty(node)
            attrs = ''
            al = s.get('text-align')
            if al in ('center', 'right'):
                attrs = f' style="text-align:{al}"'
            if name in ('h5', 'h6'):
                name = 'h4'
            return f'<{name}{attrs}>{inner}</{name}>'
        if name in ('ul', 'ol'):
            items = ''.join(self.block(li) for li in node.find_all('li', recursive=False))
            return f'<{name}>{items}</{name}>'
        if name == 'li':
            return '<li>' + ''.join(self.inline(c) for c in node.children) + '</li>'
        if name == 'table':
            rows = []
            for tr in node.find_all('tr'):
                cells = []
                for td in tr.find_all(['td', 'th'], recursive=False):
                    s = sty(td)
                    a = ''
                    for k in ('colspan', 'rowspan'):
                        if td.get(k) and td.get(k) != '1':
                            a += f' {k}="{td.get(k)}"'
                    if not light(s.get('background-color', '')):
                        a += f' style="background:{s["background-color"]}"'
                    body = ''.join(self.block(c) for c in td.children)
                    cells.append(f'<td{a}>{body}</td>')
                rows.append('<tr>' + ''.join(cells) + '</tr>')
            return '<div class="tw"><table>' + ''.join(rows) + '</table></div>'
        if name == 'hr':
            return '<hr>'
        if name in ('div',):
            return ''.join(self.block(c) for c in node.children)
        return ''.join(self.inline(c) for c in node.children)


def sections(folder):
    html = glob.glob(os.path.join(folder, '*.html'))[0]
    soup = BeautifulSoup(open(html, encoding='utf-8').read(), 'lxml')
    body = soup.body
    cl = Cleaner(folder)
    out, cur = [], None
    for node in body.children:
        if isinstance(node, Tag) and node.name == 'h1':
            title = re.sub(r'\s+', ' ', node.get_text()).strip()
            if title:
                cur = {'t': title, 'h': []}
                out.append(cur)
        if cur is None:
            cur = {'t': 'Mở đầu', 'h': []}
            out.append(cur)
        cur['h'].append(cl.block(node))
    for s in out:
        s['h'] = ''.join(s['h'])
    return [s for s in out if re.sub(r'<[^>]+>', '', s['h']).strip()]


def build(keys, cid, name, folder):
    key = base64.b64decode(keys[cid])
    aes = AESGCM(key)
    dst = os.path.join(ROOT, 'gt', cid)
    os.makedirs(dst, exist_ok=True)
    for f in glob.glob(os.path.join(dst, '*.bin')):
        os.remove(f)
    secs = sections(folder)
    seen = {}
    for s in secs:
        t = re.sub(r'\s*-\s*TEACHER COPY\s*$', '', s['t'], flags=re.I)
        if t.isupper():
            t = ' '.join(w if w in ('L&S', 'R&W', 'UI') or re.match(r'^[IVX]+$', w) else w.capitalize() for w in t.split())
            t = re.sub(r'(?<!: )\b(And|Of|The|To|In|On|For|A|An)\b', lambda m: m.group(1).lower(), t)
            t = t[0].upper() + t[1:]
        seen[t] = seen.get(t, 0) + 1
        if seen[t] > 1:
            t += ' (bản đã dạy)'
        s['t'] = t
    idx = []
    for i, s in enumerate(secs):
        raw = gzip.compress(json.dumps(s, ensure_ascii=False).encode(), 9)
        iv = os.urandom(12)
        blob = base64.b64encode(iv + aes.encrypt(iv, raw, None)).decode()
        open(os.path.join(dst, f'{i}.bin'), 'w').write(blob)
        idx.append({'t': s['t'], 'kb': round(len(blob) / 1024)})
    json.dump({'name': name, 'parts': idx}, open(os.path.join(dst, 'index.json'), 'w'), ensure_ascii=False)
    print(cid, name, len(idx), 'phần', sum(x['kb'] for x in idx), 'KB')


if __name__ == '__main__':
    keys = json.load(open(sys.argv[1]))
    a = sys.argv[2:]
    for i in range(0, len(a), 3):
        build(keys, a[i], a[i + 1], a[i + 2])
