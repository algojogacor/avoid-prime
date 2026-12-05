#!/usr/bin/env python3
"""
Synchronize safe, sanitized public tournament state from TUR_AVOID_ROOT/WORKLOG_AND_STATE.md
into src/data/tournament-live.ts.

Privacy Policy:
  - Strictly strips WhatsApp phone numbers, JIDs (@lid / @s.whatsapp.net), game UIDs,
    payment proof filenames, and local filesystem paths.
  - Fails fast if any forbidden privacy pattern appears in the generated output.

Usage (PowerShell):
  $env:TUR_AVOID_ROOT="X:\path\to\tur-avoid"
  python scripts/sync-tournament.py
"""

from __future__ import annotations

import json
import os
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
OUT_FILE = ROOT / "src" / "data" / "tournament-live.ts"

TEAM_LOGO_MAP: dict[int, str] = {
    1: "/assets/tournament/teams/01-rvg-alliance.webp",
    2: "/assets/tournament/teams/02-helix-eclipse.webp",
    3: "/assets/tournament/teams/03-helix-moonbreaker.webp",
    4: "/assets/tournament/teams/04-the-chosen-one.webp",
    5: "/assets/tournament/teams/05-nox-apex.webp",
    6: "/assets/tournament/teams/06-nox-abyss.webp",
}

FORBIDDEN_PATTERNS: tuple[tuple[str, re.Pattern[str]], ...] = (
    ("whatsapp_jid", re.compile(r"@(s\.whatsapp\.net|lid|g\.us)", re.I)),
    ("local_drive_path", re.compile(r"[A-Za-z]:\\\\(?:Users|Projects)|/home/azureuser", re.I)),
    ("indo_phone", re.compile(r"(?:\+?62[\s\-]?8\d{2}|08\d{2})[\s\-]?\d{3,4}[\s\-]?\d{3,5}")),
    ("payment_receipt", re.compile(r"bukti_bayar|_qris\.", re.I)),
)


def extract_captain_ign(raw_cell: str) -> str:
    """Return only public alias/IGN from the captain cell, stripping personal full names."""
    code_match = re.findall(r"`([^`]+)`", raw_cell)
    if code_match:
        return code_match[-1].strip()
    cleaned = re.sub(r"\([^)]*\)", "", raw_cell).strip()
    return cleaned or "Delegasi Tim"


def parse_team_cell(raw_cell: str) -> tuple[str, str | None]:
    bold_match = re.search(r"\*\*([^*]+)\*\*", raw_cell)
    name = bold_match.group(1).strip() if bold_match else raw_cell.strip()
    alias_match = re.search(r"\(`([^`]+)`\)", raw_cell)
    short_name = alias_match.group(1).strip() if alias_match else None
    return name, short_name


def parse_roster_cell(raw_cell: str) -> tuple[str, int | None, str]:
    count_match = re.search(r"(\d+)\s*Pemain", raw_cell, re.I)
    roster_count = int(count_match.group(1)) if count_match else None
    if "✅" in raw_cell and roster_count is not None:
        return "verified", roster_count, f"Roster Lengkap ({roster_count} Pemain)"
    return "pending", roster_count, "Menunggu Konfirmasi Roster"


def parse_bracket_lines(section_text: str) -> list[dict[str, str]]:
    matches: list[dict[str, str]] = []
    pattern = re.compile(
        r"\*\s+\*\*(M(?:12)?-[LR]\d+):\*\*\s*(.+?)\s+vs\s+(.+?)\s+—\s+Skor:\s*`([^`]+)`\s*\|\s*Pemenang:\s*`([^`]+)`"
    )
    for m in pattern.finditer(section_text):
        match_id, team_a, team_b, score, winner = m.groups()
        side = "left" if "-L" in match_id else "right"
        matches.append(
            {
                "id": match_id.strip(),
                "side": side,
                "teamA": team_a.replace("*", "").strip(),
                "teamB": team_b.replace("*", "").strip(),
                "score": score.strip(),
                "winner": winner.strip(),
            }
        )
    return matches


def parse_group_standings(group_text: str) -> list[dict[str, object]]:
    rows: list[dict[str, object]] = []
    for line in group_text.splitlines():
        if not line.startswith("|"):
            continue
        cols = [c.strip() for c in line.strip().strip("|").split("|")]
        if len(cols) != 10 or not cols[0].isdigit():
            continue
        rows.append(
            {
                "position": int(cols[0]),
                "teamName": cols[1].replace("**", "").strip() or f"Slot {cols[0]}",
                "played": int(cols[2]),
                "won": int(cols[3]),
                "drawn": int(cols[4]),
                "lost": int(cols[5]),
                "goalsFor": int(cols[6]),
                "goalsAgainst": int(cols[7]),
                "goalDifference": int(cols[8]),
                "points": int(cols[9].replace("**", "").strip() or "0"),
            }
        )
    return rows


def parse_group_matches(group_text: str) -> list[dict[str, str]]:
    rows: list[dict[str, str]] = []
    pattern = re.compile(r"\*\s+\*\*(Match\s+[XY]\d+):\*\*\s*(.+?)\s+vs\s+(.+?)\s+—\s+Skor:\s*`([^`]+)`")
    for m in pattern.finditer(group_text):
        rows.append(
            {
                "id": m.group(1).strip(),
                "teamA": m.group(2).replace("*", "").strip(),
                "teamB": m.group(3).replace("*", "").strip(),
                "score": m.group(4).strip(),
            }
        )
    return rows


def extract_section(text: str, heading: str) -> str:
    start = text.find(heading)
    if start == -1:
        return ""
    rest = text[start + len(heading) :]
    next_sec = re.search(r"\n##\s+\d+", rest)
    return rest[: next_sec.start()] if next_sec else rest


def build_state(markdown: str) -> dict[str, object]:
    sec1 = extract_section(markdown, "## 1. Status Terkini")
    phase_m = re.search(r"\*\*Fase:\*\*\s*(.+)", sec1)
    close_m = re.search(r"\*\*Close Registration:\*\*\s*(.+)", sec1)
    slots_m = re.search(r"\*\*Slot Terisi:\*\*\s*`(\d+)\s*/\s*(\d+)\s*Tim`", sec1)

    sec2 = extract_section(markdown, "## 2. Daftar Tim Terdaftar")
    teams: list[dict[str, object]] = []
    for line in sec2.splitlines():
        if not line.startswith("|"):
            continue
        cols = [c.strip() for c in line.strip().strip("|").split("|")]
        if len(cols) < 6 or not cols[0].isdigit():
            continue
        slot = int(cols[0])
        if not cols[1]:
            continue
        team_name, short_name = parse_team_cell(cols[1])
        captain_ign = extract_captain_ign(cols[2])
        payment_status = "paid" if "Lunas" in cols[4] or "✅" in cols[4] else "pending"
        roster_status, roster_count, roster_label = parse_roster_cell(cols[5])
        teams.append(
            {
                "slot": slot,
                "teamName": team_name,
                "shortName": short_name,
                "captainIgn": captain_ign,
                "paymentStatus": payment_status,
                "paymentLabel": "Terverifikasi Lunas" if payment_status == "paid" else "Menunggu Konfirmasi",
                "rosterStatus": roster_status,
                "rosterCount": roster_count,
                "rosterLabel": roster_label,
                "logoSrc": TEAM_LOGO_MAP.get(slot),
            }
        )

    sec3 = extract_section(markdown, "## 3. Bracket & Hasil Babak 24 Besar")
    sec4 = extract_section(markdown, "## 4. Bracket & Hasil Babak 12 Besar")
    sec5 = extract_section(markdown, "## 5. Klasemen & Jadwal Babak 6 Besar")
    group_x_split = sec5.split("### Grup Y")
    group_x_text = group_x_split[0] if group_x_split else ""
    group_y_text = group_x_split[1] if len(group_x_split) > 1 else ""

    sec6 = extract_section(markdown, "## 6. Semifinal, 3rd Place & Grand Final")
    knockout_finals: list[dict[str, str]] = []
    for m in re.finditer(
        r"\*\s+\*\*([^*]+):\*\*\s*`([^`]+)`\s+vs\s+`([^`]+)`\s*\|\s*Skor Series:\s*`([^`]+)`",
        sec6,
    ):
        knockout_finals.append(
            {
                "stage": m.group(1).strip().rstrip(":"),
                "teamA": m.group(2).strip(),
                "teamB": m.group(3).strip(),
                "seriesScore": m.group(4).strip(),
                "winner": "-",
            }
        )

    sec6b = extract_section(markdown, "## 6B. Akumulasi Statistik Individu")
    player_stats: list[dict[str, object]] = []
    for line in sec6b.splitlines():
        if not line.startswith("|"):
            continue
        cols = [c.strip() for c in line.strip().strip("|").split("|")]
        if len(cols) != 7 or cols[0].startswith("Pemain") or cols[0].startswith(":"):
            continue
        if "Belum ada data match" in cols[0]:
            continue
        player_stats.append(
            {
                "ign": cols[0],
                "teamName": cols[1],
                "played": int(cols[2]),
                "goals": int(cols[3]),
                "assists": int(cols[4]),
                "defenses": int(cols[5]),
                "saves": int(cols[6]),
            }
        )

    return {
        "phaseLabel": phase_m.group(1).strip() if phase_m else "Extended Registration (30 Nov – 15 Des 2026)",
        "closeRegistrationLabel": close_m.group(1).strip() if close_m else "Selasa, 15 Desember 2026 (18.00 WIB)",
        "filledSlots": int(slots_m.group(1)) if slots_m else len(teams),
        "totalSlots": int(slots_m.group(2)) if slots_m else 24,
        "teams": teams,
        "bracketRound24": parse_bracket_lines(sec3),
        "bracketRound12": parse_bracket_lines(sec4),
        "groupX": {
            "name": "Grup X",
            "standings": parse_group_standings(group_x_text),
            "matches": parse_group_matches(group_x_text),
        },
        "groupY": {
            "name": "Grup Y",
            "standings": parse_group_standings(group_y_text),
            "matches": parse_group_matches(group_y_text),
        },
        "knockoutFinals": knockout_finals,
        "playerStats": player_stats,
    }


def assert_clean_output(content: str) -> None:
    for label, pattern in FORBIDDEN_PATTERNS:
        match = pattern.search(content)
        if match:
            raise RuntimeError(f"Privacy assertion failed ({label}): {match.group(0)!r}")


def main() -> int:
    tur_root_str = os.environ.get("TUR_AVOID_ROOT")
    if not tur_root_str:
        raise RuntimeError("Missing required environment variable: TUR_AVOID_ROOT")
    worklog_path = Path(tur_root_str) / "WORKLOG_AND_STATE.md"
    if not worklog_path.is_file():
        raise FileNotFoundError(f"Tournament state file not found: {worklog_path}")

    markdown = worklog_path.read_text(encoding="utf-8")
    state = build_state(markdown)

    ts_content = (
        "// Generated by scripts/sync-tournament.py from public-safe tournament state.\n"
        "// Never store personal phone numbers, game UIDs, or private payment proofs here.\n"
        "import type { TournamentLiveState } from '@/types/tournament';\n\n"
        f"export const TOURNAMENT_LIVE_STATE: TournamentLiveState = {json.dumps(state, ensure_ascii=False, indent=2)} as const;\n"
    )
    assert_clean_output(ts_content)
    OUT_FILE.write_text(ts_content, encoding="utf-8")
    print(
        f"Synced tournament state -> {OUT_FILE.relative_to(ROOT).as_posix()} "
        f"({state['filledSlots']}/{state['totalSlots']} slots, {len(state['teams'])} teams)"
    )
    return 0


if __name__ == "__main__":
    sys.exit(main())
