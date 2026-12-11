#!/usr/bin/env python3
"""Sync Google Scholar citation counts into index.html.

Updates
  - the "Total Citations" stat (data-target + visible number)
  - every publication badge "<n> citations", matched by its Scholar `cites=` id
  - publications that have no badge yet: a badge is inserted when the Scholar
    title matches the card title

Source
  - SERPAPI_KEY set  -> SerpApi "google_scholar_author" API (needed on GitHub Actions:
                        Scholar answers 403 to GitHub's servers)
  - otherwise        -> the public Scholar profile page (works from a personal machine)

Exit codes: 0 = done (changed, unchanged, or skipped on Actions without a key),
            1 = could not read citations.
Standard library only.
"""
from __future__ import annotations

import html
import json
import os
import re
import sys
import urllib.parse
import urllib.request
from pathlib import Path

INDEX = Path(__file__).resolve().parents[1] / "index.html"
UA = (
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 "
    "(KHTML, like Gecko) Chrome/126.0 Safari/537.36"
)


def norm(title: str) -> str:
    return re.sub(r"[^a-z0-9]+", "", html.unescape(title).lower())


def fetch_profile(user_id: str) -> str:
    url = f"https://scholar.google.com/citations?user={user_id}&hl=en&cstart=0&pagesize=100"
    req = urllib.request.Request(url, headers={"User-Agent": UA, "Accept-Language": "en-US,en;q=0.9"})
    with urllib.request.urlopen(req, timeout=30) as resp:
        return resp.read().decode("utf-8", "replace")


def fetch_serpapi(user_id: str, key: str) -> tuple[int, list[dict]]:
    query = urllib.parse.urlencode({"engine": "google_scholar_author", "author_id": user_id,
                                    "hl": "en", "num": 100, "api_key": key})
    with urllib.request.urlopen(f"https://serpapi.com/search.json?{query}", timeout=60) as resp:
        data = json.load(resp)
    if data.get("error"):
        raise ValueError(f"SerpApi: {data['error']}")
    total = None
    for row in (data.get("cited_by") or {}).get("table", []):
        if "citations" in row:
            total = int(row["citations"].get("all") or 0)
    if total is None:
        raise ValueError("SerpApi response has no citation table")
    papers = []
    for art in data.get("articles", []):
        cited = art.get("cited_by") or {}
        papers.append({
            "title": art.get("title", ""),
            "cites_ids": [c for c in str(cited.get("cites_id") or "").split(",") if c],
            "count": int(cited.get("value") or 0),
        })
    return total, papers


def parse_profile(page: str) -> tuple[int, list[dict]]:
    table = re.search(r'<table id="gsc_rsb_st">(.*?)</table>', page, re.S)
    total = re.search(r'<td class="gsc_rsb_std">(\d+)</td>', table.group(1)) if table else None
    if not total:
        raise ValueError("citation table not found (blocked or layout changed)")
    papers = []
    for row in re.findall(r'<tr class="gsc_a_tr">(.*?)</tr>', page, re.S):
        title = re.search(r'class="gsc_a_at"[^>]*>(.*?)</a>', row, re.S)
        cites = re.search(r'<a[^>]*href="([^"]*cites=([\d,]+)[^"]*)"[^>]*class="gsc_a_ac[^"]*"[^>]*>(\d+)</a>', row)
        if not cites:  # attribute order varies
            cites = re.search(r'<a[^>]*class="gsc_a_ac[^"]*"[^>]*href="([^"]*cites=([\d,]+)[^"]*)"[^>]*>(\d+)</a>', row)
        if title:
            papers.append({
                "title": html.unescape(re.sub(r"<[^>]+>", "", title.group(1))).strip(),
                "cites_ids": cites.group(2).split(",") if cites else [],
                "count": int(cites.group(3)) if cites else 0,
            })
    if not papers:
        raise ValueError("no publication rows found")
    return int(total.group(1)), papers


def badge(cites_id: str, count: int) -> str:
    noun = "citation" if count == 1 else "citations"
    return (f'<a class="pub-citations" href="https://scholar.google.com/scholar?oi=bibs&amp;hl=en&amp;cites={cites_id}" '
            f'target="_blank" rel="noopener noreferrer">{count} {noun}</a>')


def apply(src: str, total: int, papers: list[dict]) -> tuple[str, list[str]]:
    log = []
    new, n = re.subn(r'(<span class="citation-number" data-target=")\d+(">)\d*(</span>)',
                     rf"\g<1>{total}\g<2>{total}\g<3>", src)
    if n != 1:
        raise ValueError("total citation element not found in index.html")
    if new != src:
        log.append(f"total -> {total}")
    src = new

    # Per-paper badges were removed from the site on purpose; only the total is kept up to date.
    return src, log


def main() -> int:
    src = INDEX.read_text(encoding="utf-8")
    user = re.search(r"scholar\.google\.com/citations\?user=([\w-]+)", src)
    if not user:
        print("Scholar user id not found in index.html", file=sys.stderr)
        return 1
    key = os.environ.get("SERPAPI_KEY", "").strip()
    if not key and os.environ.get("GITHUB_ACTIONS") == "true":
        print("::notice::SERPAPI_KEY secret is not set; skipping (Scholar blocks GitHub-hosted runners).")
        return 0
    try:
        if key:
            total, papers = fetch_serpapi(user.group(1), key)
        else:
            total, papers = parse_profile(fetch_profile(user.group(1)))
    except Exception as exc:  # network error, captcha page, bad key, layout change
        print(f"::error::Could not read citations: {exc}", file=sys.stderr)
        return 1
    updated, log = apply(src, total, papers)
    if updated == src:
        print(f"No change (total {total}).")
        return 0
    INDEX.write_text(updated, encoding="utf-8")
    print("Updated citations:\n  " + "\n  ".join(log))
    return 0


if __name__ == "__main__":
    sys.exit(main())
