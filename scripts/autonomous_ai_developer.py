#!/usr/bin/env python3
"""Conservative daily AI maintenance agent for this repository.

Only edits existing, allow-listed JavaScript files. It never calls Supabase,
changes secrets/auth/config, installs packages, or deploys the application.
"""
import json
import os
import re
import subprocess
import sys
import urllib.error
import urllib.request
from pathlib import Path

ROOT = Path.cwd()
MODEL = os.getenv("GEMINI_MODEL", "gemini-3.5-flash-lite")
API_KEY = os.getenv("GEMINI_API_KEY", "")
MAX_FILES = 3
MAX_TOTAL_CHARS = 65000
ALLOWED_ROOTS = ("js", "teacher", "student", "academy-owner", "platform-admin")
DENIED_NAME_PARTS = ("auth", "login", "config", "secret", "credential", "payment", "billing", "supabase", "token")
SECRET_PATTERNS = [
    re.compile(r"AIza[0-9A-Za-z_-]{25,}"),
    re.compile(r"sb_secret_[A-Za-z0-9_-]+"),
    re.compile(r"service_role", re.I),
    re.compile(r"-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----"),
]

def output(name, value):
    path = os.getenv("GITHUB_OUTPUT")
    if path:
        with open(path, "a", encoding="utf-8") as f:
            f.write(f"{name}={value}\n")

def summary(text):
    path = os.getenv("GITHUB_STEP_SUMMARY")
    if path:
        with open(path, "a", encoding="utf-8") as f:
            f.write(text.rstrip() + "\n")

def eligible(path):
    p = Path(path)
    if p.suffix != ".js" or not any(path.startswith(root + "/") for root in ALLOWED_ROOTS):
        return False
    if any(part in path.lower() for part in DENIED_NAME_PARTS):
        return False
    if any(x in path.lower() for x in ("/vendor/", "/node_modules/", "/dist/")):
        return False
    return True

def gather():
    files = []
    total = 0
    for base in ALLOWED_ROOTS:
        for p in (sorted(Path(base).rglob("*.js")) if Path(base).exists() else []):
            rel = p.as_posix()
            if not eligible(rel) or not p.is_file() or p.stat().st_size > 14000:
                continue
            content = p.read_text(encoding="utf-8", errors="replace")
            if any(pattern.search(content) for pattern in SECRET_PATTERNS):
                continue
            if total + len(content) > MAX_TOTAL_CHARS:
                continue
            files.append({"path": rel, "content": content})
            total += len(content)
    return files

def call_model(files):
    prompt = """You are a cautious senior maintainer for Haroon Ibn Rasheed Online Quran Academy.
Inspect the supplied EXISTING JavaScript files and propose only a genuinely useful, low-risk maintenance improvement:
- Prefer fixing a concrete bug, accessibility issue, mobile usability issue, or clear code defect.
- Do not invent product requirements or add random features just to make a change.
- Do not modify authentication, authorization, login, payments, billing, Supabase/database logic, configuration, secrets, deployment, or external integrations.
- Do not add dependencies, network calls, telemetry, tracking, or analytics.
- Preserve existing behavior and UI language/branding unless correcting a clear defect.
- Return at most 3 complete replacement files, and only files included in the supplied list.
- If no safe, worthwhile improvement is evident, return an empty files array.
Return STRICT JSON only: {"summary":"short explanation","files":[{"path":"existing/path.js","content":"complete replacement source"}]}.
The JSON must be valid; escape newlines inside strings. Do not use markdown fences.

Repository files:
""" + json.dumps(files, ensure_ascii=False)
    url = f"https://generativelanguage.googleapis.com/v1beta/models/{MODEL}:generateContent?key={API_KEY}"
    body = {
        "contents": [{"role": "user", "parts": [{"text": prompt}]}],
        "generationConfig": {"temperature": 0.15, "responseMimeType": "application/json", "maxOutputTokens": 12000}
    }
    req = urllib.request.Request(url, data=json.dumps(body).encode(), headers={"Content-Type": "application/json"}, method="POST")
    try:
        with urllib.request.urlopen(req, timeout=120) as response:
            payload = json.loads(response.read().decode("utf-8"))
    except urllib.error.HTTPError as e:
        detail = e.read().decode("utf-8", "replace")[:1200]
        raise RuntimeError(f"Gemini API returned HTTP {e.code}: {detail}") from e
    text = payload["candidates"][0]["content"]["parts"][0]["text"]
    return json.loads(text)

def main():
    if not API_KEY:
        summary("## Autonomous AI Developer\nAI key missing; no source files were changed.")
        output("changed", "false")
        return 0

    files = gather()
    if not files:
        summary("## Autonomous AI Developer\nNo eligible JavaScript source files were found; no changes made.")
        output("changed", "false")
        return 0

    result = call_model(files)
    proposals = result.get("files", [])
    original = {item["path"]: item["content"] for item in files}
    accepted = []
    if not isinstance(proposals, list):
        raise RuntimeError("Model response did not contain a files array.")

    for item in proposals:
        if len(accepted) >= MAX_FILES:
            break
        path = item.get("path", "")
        content = item.get("content")
        if path not in original or not eligible(path) or not isinstance(content, str):
            continue
        if content == original[path] or len(content) > 30000:
            continue
        if any(pattern.search(content) for pattern in SECRET_PATTERNS):
            continue
        accepted.append((path, content))

    if not accepted:
        note = result.get("summary", "No safe, worthwhile code improvement identified.")
        summary("## Autonomous AI Developer\n" + note + "\nNo files changed and no pull request was created.")
        output("changed", "false")
        return 0

    backups = {}
    try:
        for path, content in accepted:
            target = ROOT / path
            backups[path] = target.read_text(encoding="utf-8")
            target.write_text(content, encoding="utf-8")
        for path, _ in accepted:
            subprocess.run(["node", "--check", path], check=True, capture_output=True, text=True)
    except Exception:
        for path, old in backups.items():
            (ROOT / path).write_text(old, encoding="utf-8")
        raise

    Path("changed-files.txt").write_text("\n".join(path for path, _ in accepted) + "\n", encoding="utf-8")
    note = str(result.get("summary", "Maintenance improvement"))[:500].replace("\n", " ")
    summary("## Autonomous AI Developer\n" + note + "\n\nChanged files: " + ", ".join(path for path, _ in accepted) + "\nJavaScript syntax validation passed. A draft PR will be opened for review.")
    output("summary", note.replace("%", "%25").replace("\n", "%0A").replace("\r", "%0D"))
    output("changed", "true")
    return 0

if __name__ == "__main__":
    try:
        sys.exit(main())
    except Exception as exc:
        summary("## Autonomous AI Developer — run failed\n" + str(exc)[:1500])
        raise
