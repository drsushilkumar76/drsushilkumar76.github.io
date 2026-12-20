#!/usr/bin/env python3
"""Repo guard: fails the build if CMS-managed content or uploads break the site's security rules."""
import base64, hashlib, json, re, subprocess, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
errors = []
def err(msg): errors.append(msg)

# 1. content/*.json: valid JSON, expected shape, safe URL values -------------------------------
EXPECTED = {"publications": "publications", "news": "news", "gallery": "gallery",
            "announcements": "announcements", "collaborators": "collaborators", "site": "contact"}
HTTPS = re.compile(r"^https://\S+$")
UPLOAD = re.compile(r"^assets/uploads/[a-z0-9][a-z0-9._-]*\.(pdf|png|jpe?g|webp)$")
URL_KEYS = {"url", "website", "pdf", "img"}   # rendered into href/src by the site

def walk(node, path):
    if isinstance(node, dict):
        for k, v in node.items():
            if k in URL_KEYS and isinstance(v, str) and v:
                if not (HTTPS.match(v) or (k in {"pdf", "img"} and UPLOAD.match(v))):
                    err(f"{path}.{k}: unsafe or malformed URL/path: {v[:80]!r}")
            walk(v, f"{path}.{k}")
    elif isinstance(node, list):
        for i, v in enumerate(node): walk(v, f"{path}[{i}]")

for name, key in EXPECTED.items():
    f = ROOT / "content" / f"{name}.json"
    if not f.exists(): err(f"missing {f.relative_to(ROOT)}"); continue
    try: data = json.loads(f.read_text(encoding="utf-8"))
    except Exception as e: err(f"{f.name}: invalid JSON ({e})"); continue
    if not isinstance(data, dict) or key not in data: err(f"{f.name}: top-level key '{key}' missing"); continue
    walk(data, f.name)
extra = {p.name for p in (ROOT / "content").glob("*") if p.is_file()} - {f"{n}.json" for n in EXPECTED}
if extra: err(f"unexpected files in content/: {sorted(extra)}")

# 2. assets/uploads: allow-listed names/types, size cap, magic bytes -------------------------
MAX = 10 * 1024 * 1024
MAGIC = {".pdf": [b"%PDF-"], ".png": [b"\x89PNG\r\n\x1a\n"], ".jpg": [b"\xff\xd8\xff"], ".jpeg": [b"\xff\xd8\xff"], ".webp": [b"RIFF"]}
for p in sorted((ROOT / "assets" / "uploads").rglob("*")):
    if not p.is_file() or p.name == ".gitkeep": continue
    rel = p.relative_to(ROOT)
    ext = p.suffix.lower()
    if ext not in MAGIC: err(f"{rel}: file type not allowed (PDF/PNG/JPG/WEBP only)"); continue
    if not re.fullmatch(r"[a-z0-9][a-z0-9._-]*", p.name): err(f"{rel}: file name must be a-z 0-9 . _ - only")
    if p.stat().st_size > MAX: err(f"{rel}: larger than 10 MB (host big files externally, e.g. Zenodo)")
    head = p.read_bytes()[:12]
    if not any(head.startswith(m) for m in MAGIC[ext]) or (ext == ".webp" and head[8:12] != b"WEBP"):
        err(f"{rel}: content does not match its {ext} extension")

# 3. Admin bundle integrity: SRI in admin/index.html must match the committed file ----------
html = (ROOT / "admin" / "index.html").read_text(encoding="utf-8")
m = re.search(r'src="sveltia-cms\.js"\s+integrity="sha384-([^"]+)"', html)
digest = base64.b64encode(hashlib.sha384((ROOT / "admin" / "sveltia-cms.js").read_bytes()).digest()).decode()
if not m or m.group(1) != digest: err("admin/index.html SRI hash does not match admin/sveltia-cms.js")
if re.search(r'<script[^>]+src="https?://', html): err("admin/index.html loads an external script")
if "script-src 'self'" not in html or "unsafe-eval" in html: err("admin CSP weakened")

# 4. Secrets must never be committed --------------------------------------------------------
for p in subprocess.run(["git", "ls-files"], cwd=ROOT, capture_output=True, text=True).stdout.splitlines():
    if p.startswith("admin/chunks/") or p.startswith("assets/img/") or p.startswith("_site/") or p.endswith((".jpg", ".png", ".webp", ".pdf")): continue
    try: t = (ROOT / p).read_text(encoding="utf-8", errors="ignore")
    except Exception: continue
    if re.search(r"(client_secret\s*[:=]\s*\S{20,}|ghp_[A-Za-z0-9]{30,}|github_pat_[A-Za-z0-9_]{30,}|-----BEGIN [A-Z ]*PRIVATE KEY-----)", t, re.I):
        err(f"{p}: looks like a committed secret")

if errors:
    print("VALIDATION FAILED"); [print(" -", e) for e in errors]; sys.exit(1)
print("Validation passed.")
