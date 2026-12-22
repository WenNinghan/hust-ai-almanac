# -*- coding: utf-8 -*-
"""Strict schema and public-release privacy validator for Group Almanac `kb-data.json`.

Usage:
    python scripts/validate_public.py <path-to-kb-data.json>
"""
from __future__ import annotations

import json
import re
import sys
from pathlib import Path

REQUIRED_TOP_KEYS = {"meta", "groups", "daily_series", "categories", "tool_matrix", "entries", "resources"}
REQUIRED_ENTRY_KEYS = {
    "id", "code", "group", "category", "title", "summary", "details",
    "source", "date", "status", "status_type", "tags", "links",
}
VALID_STATUS_TYPES = {"danger", "warning", "success", "info", "muted"}
VALID_RESOURCE_TYPES = {"paper", "github", "model", "article", "tool", "file"}

# Regex rules that must never appear in a public dataset
STRICT_REGEX_PATTERNS = [
    ("xsec_token/xsec_source tracking param", r"xsec_token=|xsec_source="),
    ("tracking or referral URL param", r"(?:bbid=|utm_psn=|share_code=|sharecode=|inviteCode=|invite=|invite-share|/events/invite)"),
    ("raw WeChat wxid/chatroom or local DB path", r"\bwxid_[a-zA-Z0-9_]+\b|@chatroom\b|message_1\.db"),
    ("China mobile number", r"(?<![0-9a-fA-F])1[3-9]\d{9}(?![0-9a-fA-F])"),
    ("personal or company email", r"\b[a-zA-Z0-9._%+-]+@(?!example\.com\b|example\.org\b)[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}\b"),
    ("unreplaced [M#] placeholder", r"\[M\d+\]"),
    ("explicit WeChat or QQ contact handle", r"(?:微信号?|QQ号?|QQ\s*群)[:：\s]*[A-Za-z0-9_-]{5,}"),
]

BLOCKLIST_LITERALS = [
    "Mascot_77chan",
    "whz9831",
    "ewancai@tencent.com",
    "lixiuyu@stepfun.com",
    "ZVR8T824",
    "885719573",
    "赵明帆",
    "google-qr-sms-helper",
    "sms-virtual",
    "nnll277",
    "喻家山",
    "yujia",
    "吃瓜群",
    "Researcher Club",
    "AI4Sci Group",
    "AI4Sci Hub",
    "Frontier Hub",
    "外部群聊",
    "外部社群",
    "CG·",
    "RC·",
    "SC·",
    "EX·",
]

CURATED_NICKNAMES_AND_MISCONDUCT = [
    "Winnie.Honey",
    "萘蒽菲",
    "温柠涵",
    "温少",
    "刷网课",
    "刷课",
    "白嫖脚本",
]
PERISHABLE_TITLE_RE = re.compile(r"今日|今晚|昨晚|昨日|明天|本周|晚间速递|午后持续|突发！")

TENCENT_BRAND_RE = re.compile(
    r"腾讯|腾讯云|混元|(?<![零一二三四五六七八九十百千万亿\d])元宝(?!妈)|WorkBuddy|CodeBuddy|企微|Tencent|Hunyuan|Hy4|WeLM|QClaw|鹅厂",
    re.IGNORECASE,
)
TENCENT_NEG_RE = re.compile(
    r"争议|避坑|故障|异常|撕毁|鬼故事|编辑幻觉|已知\s*Bug|逆向|限流|翻车|吐槽|校园管控|劝退|血亏|差评|拉胯|阉割|Internal\s*Bench|21\s*倍|0人拿Offer|青云班|大厂员工事",
    re.IGNORECASE,
)


def validate_daily(path: Path) -> None:
    from datetime import date
    from urllib.parse import urlsplit
    feed = json.loads(path.read_text(encoding="utf-8"))
    assert set(feed) == {"frontier", "group"}
    raw = json.dumps(feed, ensure_ascii=False)
    for label, pattern in STRICT_REGEX_PATTERNS:
        assert not re.search(pattern, raw), label
    for term in BLOCKLIST_LITERALS + CURATED_NICKNAMES_AND_MISCONDUCT:
        assert term.lower() not in raw.lower(), "Blocked personal or internal data"
    assert not re.search(r"(?i)\b[A-Z]:[\\/]|@chatroom|邀请码|兑换码|加群码|\b(?:wxid|gh)_|(?-i:\b[A-Z0-9]{4}(?:-[A-Z0-9]{4}){3}\b)",raw)
    for kind, issues in feed.items():
        assert isinstance(issues, list)
        assert len({item["date"] for item in issues}) == len(issues)
        for item in issues:
            day = date.fromisoformat(item["date"])
            assert day.isoformat() == item["date"]
            if kind == "group":
                assert set(item) == {"date", "milestone", "points", "member_messages", "active_accounts", "total_records", "hourly"}
                assert len(item["hourly"]) == 24 and all(type(x) is int and x >= 0 for x in item["hourly"])
                assert 0 <= item["active_accounts"] <= item["member_messages"] == sum(item["hourly"]) <= item["total_records"]
                assert not re.search(r"https?://|@", json.dumps(item, ensure_ascii=False))
                assert isinstance(item["milestone"], str) and item["milestone"]
                rows = item["points"]
            else:
                assert set(item) == {"date", "cover", "label", "intro", "stories"}
                assert all(isinstance(item[k], str) and item[k] for k in ("label", "intro"))
                assert item["cover"] in [day.isoformat()+ext for ext in (".png", ".webp", ".jpg")]
                assert (path.parent.parent / "daily" / item["cover"]).stat().st_size > 0
                rows = item["stories"]
                assert rows and len({s["url"] for s in rows}) == len(rows)
                for story in rows:
                    url = urlsplit(story["url"])
                    assert url.scheme == "https" and url.hostname and not url.username
                    assert date.fromisoformat(story["published"]) <= day
            for row in rows:
                fields = {"title", "text"}
                if kind == "frontier":
                    fields.update(("source", "url", "published"))
                assert set(row) == fields and all(isinstance(v, str) and v.strip() for v in row.values())
    print(f"VALIDATE_DAILY_OK: frontier={len(feed['frontier'])}, group={len(feed['group'])}")



def validate(json_path: Path) -> None:
    daily = json_path.with_name("daily.json")
    if daily.exists():
        validate_daily(daily)
    raw = json_path.read_text(encoding="utf-8")
    data = json.loads(raw)

    # 1. Top-level schema
    missing_top = REQUIRED_TOP_KEYS - set(data.keys())
    assert not missing_top, f"Missing top-level keys: {sorted(missing_top)}"
    assert len(data["groups"]) >= 1, "At least 1 group is required"
    assert len(data["daily_series"]) >= 1, "At least 1 daily_series point is required"
    assert len(data["categories"]) >= 2, "Categories must include 'all' and >=1 dossier category"
    assert len(data["tool_matrix"]) >= 1, "tool_matrix must not be empty"

    valid_groups = {g["id"] for g in data["groups"]}
    valid_cats = {c["id"] for c in data["categories"] if c["id"] != "all"}

    # 2. Entries schema
    seen_ids: set[str] = set()
    seen_codes: set[str] = set()
    for e in data["entries"]:
        missing = REQUIRED_ENTRY_KEYS - set(e.keys())
        assert not missing, f"Entry {e.get('id')} missing keys: {sorted(missing)}"
        assert e["id"] not in seen_ids, f"Duplicate entry id: {e['id']}"
        seen_ids.add(e["id"])
        assert e["code"] not in seen_codes, f"Duplicate entry code: {e['code']}"
        seen_codes.add(e["code"])
        assert e["group"] in valid_groups, f"Invalid group {e['group']!r} in entry {e['id']}"
        assert e["category"] in valid_cats, f"Invalid category {e['category']!r} in entry {e['id']}"
        assert e["status_type"] in VALID_STATUS_TYPES, f"Invalid status_type {e['status_type']!r} in {e['id']}"
        assert isinstance(e["details"], list) and len(e["details"]) > 0, f"Empty details in {e['id']}"
        for lnk in e["links"]:
            url = lnk.get("url") or ""
            if url:
                assert re.match(r"^https?://", url), f"Unsafe URL {url!r} in {e['id']}"

    # 3. Spotlight linkage
    for s in data.get("spotlight") or []:
        eid = s.get("entry_id")
        if eid:
            assert eid in seen_ids, f"Spotlight references unknown entry_id: {eid}"

    # 4. Resources schema
    seen_res_ids: set[str] = set()
    rel_file_re = re.compile(r"^files/[a-f0-9]{12}\.(pdf|html|htm|md|txt|png|jpg|jpeg|webp|svg)$", re.IGNORECASE)
    site_root = json_path.parent.parent
    for r in data["resources"]:
        assert r["id"] not in seen_res_ids, f"Duplicate resource id: {r['id']}"
        seen_res_ids.add(r["id"])
        assert r["group"] in valid_groups, f"Invalid group {r['group']!r} in resource {r['id']}"
        assert r["type"] in VALID_RESOURCE_TYPES, f"Invalid resource type {r['type']!r} in {r['id']}"
        u = r.get("url") or ""
        if u:
            if rel_file_re.fullmatch(u):
                assert (site_root / u).is_file(), f"Missing synced file asset {u!r} referenced by {r['id']}"
            else:
                assert re.match(r"^https?://", u), f"Unsafe URL {u!r} in {r['id']}"

    # 5. Strict regex & literal PII audit
    violations: list[tuple[str, str, str]] = []
    for label, pat in STRICT_REGEX_PATTERNS:
        for m in re.finditer(pat, raw):
            snippet = raw[max(0, m.start() - 18):min(len(raw), m.end() + 18)].replace("\n", " ")
            violations.append((label, m.group(0), snippet))

    for lit in BLOCKLIST_LITERALS:
        for m in re.finditer(re.escape(lit), raw, flags=re.IGNORECASE):
            snippet = raw[max(0, m.start() - 18):min(len(raw), m.end() + 18)].replace("\n", " ")
            violations.append(("redacted blocklist literal", m.group(0), snippet))

    # 6. Per-field/bullet Tencent-negative compliance gate
    for e in data["entries"]:
        parts = [e.get("title", ""), e.get("summary", ""), e.get("caveat", "")] + (e.get("details") or [])
        for part in parts:
            bm = TENCENT_BRAND_RE.search(part)
            nm = TENCENT_NEG_RE.search(part)
            if bm and nm:
                violations.append(("Tencent-negative policy hit in entry", f"{e['id']}: {bm.group(0)}+{nm.group(0)}", part[:48]))
                break

    for r in data["resources"]:
        title = r.get("title", "")
        if TENCENT_BRAND_RE.search(title) and TENCENT_NEG_RE.search(title):
            b = TENCENT_BRAND_RE.search(title).group(0)
            n = TENCENT_NEG_RE.search(title).group(0)
            violations.append(("Tencent-negative policy hit in resource", f"{r['id']}: {b}+{n}", title[:40]))

    for d in data["daily_series"]:
        ms = d.get("milestone", "")
        if TENCENT_BRAND_RE.search(ms) and TENCENT_NEG_RE.search(ms):
            b = TENCENT_BRAND_RE.search(ms).group(0)
            n = TENCENT_NEG_RE.search(ms).group(0)
            violations.append(("Tencent-negative policy hit in daily_series", f"{d['date']}: {b}+{n}", ms[:40]))

    for idx, row in enumerate(data["tool_matrix"]):
        blob = " ".join(str(row.get(k, "")) for k in ("scenario", "recommend", "alternative", "caveat", "source"))
        if TENCENT_BRAND_RE.search(blob) and TENCENT_NEG_RE.search(blob):
            b = TENCENT_BRAND_RE.search(blob).group(0)
            n = TENCENT_NEG_RE.search(blob).group(0)
            violations.append(("Tencent-negative policy hit in tool_matrix", f"row-{idx}: {b}+{n}", row.get("scenario", "")[:40]))

    # 7. Curated v2 quality, plain-text formatting, and scoped nickname/misconduct gates
    for e in data["entries"]:
        etitle = e.get("title", "")
        if len(etitle) > 48:
            violations.append(("Entry title exceeds 48 chars", f"{e['id']} ({len(etitle)})", etitle))
        if PERISHABLE_TITLE_RE.search(etitle):
            violations.append(("Perishable word in entry title", e["id"], etitle))
        if e.get("featured") and not e.get("active", True):
            violations.append(("Inactive entry marked featured", e["id"], etitle))
        fields = [etitle, e.get("summary", ""), e.get("caveat", ""), e.get("status", "")] + list(e.get("details") or []) + list(e.get("tags") or [])
        for fld in fields:
            if "`" in fld or "**" in fld:
                violations.append(("Raw markdown in entry field", e["id"], fld[:48]))
                break
        blob = "\n".join(fields)
        for bad in CURATED_NICKNAMES_AND_MISCONDUCT:
            if bad.lower() in blob.lower():
                violations.append(("Scoped blocklist hit in entry", f"{e['id']}: {bad}", etitle[:40]))

    for d in data["daily_series"]:
        ms = d.get("milestone", "")
        if "`" in ms or "**" in ms:
            violations.append(("Raw markdown in daily_series milestone", d["date"], ms[:48]))
        for bad in CURATED_NICKNAMES_AND_MISCONDUCT:
            if bad.lower() in ms.lower():
                violations.append(("Scoped blocklist hit in daily_series", f"{d['date']}: {bad}", ms[:40]))

    for idx, row in enumerate(data["tool_matrix"]):
        fields = [str(row.get(k, "")) for k in ("scenario", "recommend", "alternative", "caveat", "source")]
        for fld in fields:
            if "`" in fld or "**" in fld:
                violations.append(("Raw markdown in tool_matrix", f"row-{idx}", fld[:48]))
                break
        blob = "\n".join(fields)
        for bad in CURATED_NICKNAMES_AND_MISCONDUCT:
            if bad.lower() in blob.lower():
                violations.append(("Scoped blocklist hit in tool_matrix", f"row-{idx}: {bad}", row.get("scenario", "")[:40]))

    assert not violations, f"Public privacy check failed ({len(violations)} hits): {violations[:8]}"

    print(
        f"VALIDATE_PUBLIC_OK: groups={len(data['groups'])}, days={len(data['daily_series'])}, "
        f"entries={len(data['entries'])}, resources={len(data['resources'])}, matrix={len(data['tool_matrix'])}"
    )


if __name__ == "__main__":
    if len(sys.argv) != 2:
        print("Usage: python scripts/validate_public.py <path-to-kb-data.json>", file=sys.stderr)
        sys.exit(2)
    validate(Path(sys.argv[1]))
