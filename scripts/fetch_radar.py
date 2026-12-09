#!/usr/bin/env python3
"""
BTC x PQ Automated First-Hand Signal Radar
Zero third-party dependencies (Python 3 stdlib only).
Fetches objective first-hand updates from:
  1. GitHub: EspressoSystems/PQSB commits
  2. GitHub: bitcoin/bips commits (filtered for quantum / BIP-360 / BIP-361 / P2MR)
  3. Bitcoin Optech RSS feed (filtered for quantum / post-quantum topics)
  4. Delving Bitcoin public search JSON (quantum topics)
Writes clean output to data/radar.json for GitHub Pages.
"""

from __future__ import annotations

import datetime as dt
import json
import os
import re
import urllib.error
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

USER_AGENT = "btc-pq-lab-radar/1.0 (+https://github.com)"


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


def short_date(iso_str: str) -> str:
    if not iso_str:
        return ""
    m = re.search(r"(\d{4}-\d{2}-\d{2})", iso_str)
    return m.group(1) if m else iso_str[:16]


def fetch_pqsb_commits() -> list[dict]:
    url = "https://api.github.com/repos/EspressoSystems/PQSB/commits?per_page=3"
    data = json.loads(fetch_bytes(url, github_api=True).decode("utf-8"))
    out = []
    for c in data[:2]:
        msg = (c.get("commit", {}).get("message") or "").splitlines()[0].strip()
        date = short_date(c.get("commit", {}).get("author", {}).get("date", ""))
        html_url = c.get("html_url") or "https://github.com/EspressoSystems/PQSB"
        out.append({
            "source": "EspressoSystems/PQSB",
            "layer": "01 · 地址与遮蔽",
            "publishedAt": date or "未知",
            "fetchedAt": dt.datetime.now(dt.timezone(dt.timedelta(hours=8))).strftime("%Y-%m-%d"),
            "title": f"仓库提交：{msg[:88]}",
            "summary": "来自 EspressoSystems/PQSB 公开仓库的最新代码/文档提交（自动收录，未经人工解读）。",
            "url": html_url,
        })
    return out


def fetch_bips_commits() -> list[dict]:
    url = "https://api.github.com/repos/bitcoin/bips/commits?per_page=25"
    data = json.loads(fetch_bytes(url, github_api=True).decode("utf-8"))
    out = []
    for c in data:
        msg = (c.get("commit", {}).get("message") or "").splitlines()[0].strip()
        if any(k in msg.lower() for k in KEYWORDS):
            date = short_date(c.get("commit", {}).get("author", {}).get("date", ""))
            out.append({
                "source": "bitcoin/bips",
                "layer": classify_layer(msg),
                "publishedAt": date or "未知",
                "fetchedAt": dt.datetime.now(dt.timezone(dt.timedelta(hours=8))).strftime("%Y-%m-%d"),
                "title": f"BIP 提交：{msg[:88]}",
                "summary": "命中后量子关键词的 bitcoin/bips 官方仓库提交记录（自动收录，未经人工解读）。",
                "url": c.get("html_url") or "https://github.com/bitcoin/bips",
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
        title = (entry.findtext("atom:title", default="", namespaces=ns) or "").strip()
        summary = (entry.findtext("atom:summary", default="", namespaces=ns) or "").strip()
        updated = short_date(entry.findtext("atom:updated", default="", namespaces=ns) or "")
        link_el = entry.find("atom:link", ns)
        href = link_el.attrib.get("href", "https://bitcoinops.org/en/topics/quantum-resistance/") if link_el is not None else "https://bitcoinops.org/en/topics/quantum-resistance/"
        blob = f"{title} {summary}".lower()
        if any(k in blob for k in KEYWORDS):
            clean_sum = re.sub(r"<[^>]+>", "", summary).strip()
            out.append({
                "source": "Bitcoin Optech",
                "layer": classify_layer(blob),
                "publishedAt": updated or "未知",
                "fetchedAt": dt.datetime.now(dt.timezone(dt.timedelta(hours=8))).strftime("%Y-%m-%d"),
                "title": title[:96],
                "summary": (clean_sum[:130] + "…") if len(clean_sum) > 130 else (clean_sum or "Bitcoin Optech 周报命中后量子相关议题。"),
                "url": href,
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
        title = (t.get("title") or "").strip()
        slug = t.get("slug") or ""
        tid = t.get("id")
        date = short_date(t.get("last_posted_at") or t.get("created_at") or "")
        href = f"https://delvingbitcoin.org/t/{slug}/{tid}" if tid else "https://delvingbitcoin.org/search?q=quantum"
        out.append({
            "source": "Delving Bitcoin",
            "layer": classify_layer(title),
            "publishedAt": date or "未知",
            "fetchedAt": dt.datetime.now(dt.timezone(dt.timedelta(hours=8))).strftime("%Y-%m-%d"),
            "title": title[:96],
            "summary": "来自 Delving Bitcoin 技术论坛的最新后量子相关讨论帖（自动收录，未经人工解读）。",
            "url": href,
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
        ("Optech", fetch_optech_feed),
        ("Delving", fetch_delving_bitcoin),
    ):
        try:
            collected.extend(fn())
        except Exception as exc:
            errors.append(f"{name}: {exc}")

    # Deduplicate by URL and sort newest first
    seen = set()
    unique_items = []
    for item in collected:
        u = item.get("url")
        if u and u not in seen:
            seen.add(u)
            unique_items.append(item)

    unique_items.sort(key=lambda x: x.get("publishedAt", ""), reverse=True)

    # Preserve existing items if all remote calls failed
    final_items = unique_items[:8] if unique_items else existing.get("items", [])

    cst = dt.timezone(dt.timedelta(hours=8))
    now_str = dt.datetime.now(cst).strftime("%Y-%m-%d %H:%M CST")

    payload = {
        "fetchedAt": now_str,
        "mode": "以下条目为机器自动收录的一手原始线索，未经人工核查与解读；只有经编辑复核后才会写入上方「本次校对」。",
        "sourcesMonitored": [
            "bitcoin/bips",
            "EspressoSystems/PQSB",
            "Bitcoin Optech",
            "Delving Bitcoin",
        ],
        "items": final_items,
    }
    if errors:
        payload["lastRunNotes"] = errors

    RADAR_PATH.parent.mkdir(parents=True, exist_ok=True)
    RADAR_PATH.write_text(json.dumps(payload, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"Updated {RADAR_PATH} with {len(final_items)} items at {now_str}. Errors: {len(errors)}")


if __name__ == "__main__":
    main()
