#!/usr/bin/env python3
"""
BTC x PQ Automated First-Hand Source Tracker
Zero third-party dependencies (Python 3 stdlib only).
Fetches objective first-hand updates from:
  1. GitHub: EspressoSystems/PQSB commits
  2. GitHub: bitcoin/bips commits (filtered for quantum / BIP-360 / BIP-361 / P2MR)
  3. GitHub: bitcoin/bitcoin PRs/commits matching quantum / PQC keywords
  4. Bitcoin Optech RSS feed
  5. Delving Bitcoin public search JSON
Writes strictly to data/radar.json (never overwrites editorial verified conclusions).
Preserves historical items and last known valid data on partial or full fetch failure.
"""

from __future__ import annotations

import datetime as dt
import html
import json
import os
import re
import urllib.error
import urllib.parse
import urllib.request
import xml.etree.ElementTree as ET
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
RADAR_PATH = ROOT / "data" / "radar.json"

KEYWORDS = (
    "quantum",
    "post-quantum",
    "pqc",
    "pqsb",
    "p2mr",
    "bip-360",
    "bip360",
    "bip-361",
    "bip361",
    "shrincs",
    "sphincs",
    "slh-dsa",
    "ml-dsa",
    "falcon",
    "hourglass",
    "landmine",
)

USER_AGENT = "btc-pq-lab-radar/2.0 (+https://github.com)"


def normalize_url(url: str) -> str:
    if not url:
        return ""
    parsed = urllib.parse.urlsplit(url.strip())
    if parsed.scheme not in ("http", "https"):
        return ""
    clean_path = parsed.path.rstrip("/") or "/"
    return urllib.parse.urlunsplit((parsed.scheme, parsed.netloc.lower(), clean_path, parsed.query, ""))


def sanitize_text(text: str, max_len: int = 160) -> str:
    cleaned = html.unescape(re.sub(r"<[^>]+>", "", text or "")).strip()
    cleaned = re.sub(r"\s+", " ", cleaned)
    return (cleaned[:max_len] + "…") if len(cleaned) > max_len else cleaned


def fetch_bytes(url: str, github_api: bool = False, timeout: int = 18) -> bytes:
    headers = {"User-Agent": USER_AGENT}
    if github_api:
        headers["Accept"] = "application/vnd.github+json"
        token = os.environ.get("GITHUB_TOKEN")
        if token:
            headers["Authorization"] = f"Bearer {token}"
    req = urllib.request.Request(url, headers=headers)
    with urllib.request.urlopen(req, timeout=timeout) as resp:
        return resp.read()


def classify_layer(text: str) -> str:
    low = text.lower()
    if any(k in low for k in ("shrincs", "slh-dsa", "ml-dsa", "falcon", "signature", "sphincs", "lamport")):
        return "02 · 签名与私钥"
    if any(k in low for k in ("361", "sunset", "hourglass", "dormant", "recovery", "landmine", "p2pk")):
        return "03 · 共识与旧币"
    return "01 · 地址与遮蔽"


def extract_topics(text: str) -> list[str]:
    low = text.lower()
    topics = [k for k in KEYWORDS if k in low]
    return topics[:4] or ["quantum"]


def short_date(iso_str: str) -> str:
    if not iso_str:
        return ""
    m = re.search(r"(\d{4}-\d{2}-\d{2})", iso_str)
    return m.group(1) if m else iso_str[:16]


def today_cst() -> str:
    return dt.datetime.now(dt.timezone(dt.timedelta(hours=8))).strftime("%Y-%m-%d")


def fetch_pqsb_commits() -> list[dict]:
    url = "https://api.github.com/repos/EspressoSystems/PQSB/commits?per_page=3"
    data = json.loads(fetch_bytes(url, github_api=True).decode("utf-8"))
    out = []
    for c in data[:2]:
        msg = sanitize_text((c.get("commit", {}).get("message") or "").splitlines()[0], 88)
        date = short_date(c.get("commit", {}).get("author", {}).get("date", ""))
        html_url = normalize_url(c.get("html_url") or "")
        if not html_url:
            continue
        out.append({
            "source": "EspressoSystems/PQSB",
            "category": "code_commit",
            "layer": "01 · 地址与遮蔽",
            "publishedAt": date or "未知",
            "fetchedAt": today_cst(),
            "title": f"仓库提交：{msg}",
            "summary": "来自 EspressoSystems/PQSB 公开仓库的最新代码/文档提交（自动收录，待人工解读）。",
            "url": html_url,
            "relatedTopics": extract_topics(msg),
            "verificationStatus": "auto_unverified",
        })
    return out


def fetch_bips_commits() -> list[dict]:
    url = "https://api.github.com/repos/bitcoin/bips/commits?per_page=25"
    data = json.loads(fetch_bytes(url, github_api=True).decode("utf-8"))
    out = []
    for c in data:
        msg = sanitize_text((c.get("commit", {}).get("message") or "").splitlines()[0], 88)
        if any(k in msg.lower() for k in KEYWORDS):
            date = short_date(c.get("commit", {}).get("author", {}).get("date", ""))
            html_url = normalize_url(c.get("html_url") or "")
            if not html_url:
                continue
            out.append({
                "source": "bitcoin/bips",
                "category": "bip_commit",
                "layer": classify_layer(msg),
                "publishedAt": date or "未知",
                "fetchedAt": today_cst(),
                "title": f"BIP 提交：{msg}",
                "summary": "命中后量子关键词的 bitcoin/bips 官方仓库提交记录（自动收录，待人工解读）。",
                "url": html_url,
                "relatedTopics": extract_topics(msg),
                "verificationStatus": "auto_unverified",
            })
        if len(out) >= 2:
            break
    return out


def fetch_bitcoin_core_commits() -> list[dict]:
    url = "https://api.github.com/repos/bitcoin/bitcoin/commits?per_page=25"
    data = json.loads(fetch_bytes(url, github_api=True).decode("utf-8"))
    out = []
    for c in data:
        msg = sanitize_text((c.get("commit", {}).get("message") or "").splitlines()[0], 88)
        if any(k in msg.lower() for k in KEYWORDS):
            date = short_date(c.get("commit", {}).get("author", {}).get("date", ""))
            html_url = normalize_url(c.get("html_url") or "")
            if not html_url:
                continue
            out.append({
                "source": "Bitcoin Core",
                "category": "core_commit",
                "layer": classify_layer(msg),
                "publishedAt": date or "未知",
                "fetchedAt": today_cst(),
                "title": f"Core 提交：{msg}",
                "summary": "命中后量子关键词的 bitcoin/bitcoin 仓库提交记录（自动收录，待人工解读）。",
                "url": html_url,
                "relatedTopics": extract_topics(msg),
                "verificationStatus": "auto_unverified",
            })
        if len(out) >= 2:
            break
    return out


def fetch_optech_feed() -> list[dict]:
    url = "https://bitcoinops.org/feed.xml"
    raw = fetch_bytes(url).decode("utf-8", errors="replace")
    root = ET.fromstring(raw)
    ns = {"atom": "http://www.w3.org/2005/Atom"}
    entries = root.findall("atom:entry", ns)
    out = []
    for entry in entries[:20]:
        title = sanitize_text(entry.findtext("atom:title", default="", namespaces=ns), 96)
        summary = sanitize_text(entry.findtext("atom:summary", default="", namespaces=ns), 130)
        updated = short_date(entry.findtext("atom:updated", default="", namespaces=ns) or "")
        link_el = entry.find("atom:link", ns)
        href = normalize_url(link_el.attrib.get("href", "") if link_el is not None else "")
        blob = f"{title} {summary}".lower()
        if href and any(k in blob for k in KEYWORDS):
            out.append({
                "source": "Bitcoin Optech",
                "category": "newsletter",
                "layer": classify_layer(blob),
                "publishedAt": updated or "未知",
                "fetchedAt": today_cst(),
                "title": title,
                "summary": summary or "Bitcoin Optech 周报命中后量子相关议题（自动收录，待人工解读）。",
                "url": href,
                "relatedTopics": extract_topics(blob),
                "verificationStatus": "auto_unverified",
            })
        if len(out) >= 2:
            break
    return out


def fetch_delving_bitcoin() -> list[dict]:
    url = "https://delvingbitcoin.org/search.json?q=quantum"
    data = json.loads(fetch_bytes(url).decode("utf-8"))
    topics = data.get("topics") or []
    out = []
    for t in topics[:2]:
        title = sanitize_text(t.get("title") or "", 96)
        slug = t.get("slug") or ""
        tid = t.get("id")
        date = short_date(t.get("last_posted_at") or t.get("created_at") or "")
        href = normalize_url(f"https://delvingbitcoin.org/t/{slug}/{tid}") if tid else ""
        if not href:
            continue
        out.append({
            "source": "Delving Bitcoin",
            "category": "forum_thread",
            "layer": classify_layer(title),
            "publishedAt": date or "未知",
            "fetchedAt": today_cst(),
            "title": title,
            "summary": "来自 Delving Bitcoin 技术论坛的最新后量子相关讨论帖（自动收录，待人工解读）。",
            "url": href,
            "relatedTopics": extract_topics(title),
            "verificationStatus": "auto_unverified",
        })
    return out


def main() -> None:
    existing = {}
    if RADAR_PATH.exists():
        try:
            existing = json.loads(RADAR_PATH.read_text(encoding="utf-8"))
        except Exception:
            existing = {}

    collected: list[dict] = []
    errors: list[str] = []

    for name, fn in (
        ("PQSB", fetch_pqsb_commits),
        ("BIPs", fetch_bips_commits),
        ("BitcoinCore", fetch_bitcoin_core_commits),
        ("Optech", fetch_optech_feed),
        ("Delving", fetch_delving_bitcoin),
    ):
        try:
            collected.extend(fn())
        except Exception as exc:
            errors.append(f"{name}: {exc}")

    # Merge new items with historical existing items (deduplicated by normalized URL)
    seen: set[str] = set()
    merged: list[dict] = []
    for item in collected + existing.get("items", []):
        norm = normalize_url(item.get("url") or "")
        if norm and norm not in seen:
            seen.add(norm)
            item_copy = dict(item)
            item_copy["url"] = norm
            item_copy.setdefault("verificationStatus", "auto_unverified")
            merged.append(item_copy)

    merged.sort(key=lambda x: x.get("publishedAt", ""), reverse=True)
    final_items = merged[:10]

    cst = dt.timezone(dt.timedelta(hours=8))
    now_str = dt.datetime.now(cst).strftime("%Y-%m-%d %H:%M CST")

    payload = {
        "fetchedAt": now_str if collected else existing.get("fetchedAt", now_str),
        "lastAttemptAt": now_str,
        "mode": "以下条目为机器自动收录的一手原始线索，未经人工核查与解读；人工复核后的结论统一写入上方「最近一次技术核查摘要」。",
        "sourcesMonitored": [
            "bitcoin/bips",
            "Bitcoin Core",
            "EspressoSystems/PQSB",
            "Bitcoin Optech",
            "Delving Bitcoin",
            "bitcoindev 邮件列表",
        ],
        "items": final_items,
    }
    if errors:
        payload["lastRunNotes"] = errors

    RADAR_PATH.parent.mkdir(parents=True, exist_ok=True)
    RADAR_PATH.write_text(json.dumps(payload, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"Updated {RADAR_PATH} with {len(final_items)} items (newly fetched: {len(collected)}). Errors: {len(errors)}")


if __name__ == "__main__":
    main()
