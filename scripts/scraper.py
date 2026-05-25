"""
scripts/scraper.py
Scrape real course data from the LSA Course Guide.
Output: data/scraped_courses.json in the same schema as mock_courses.json.

Usage:
    python scripts/scraper.py

Requires: beautifulsoup4, requests
"""

import json
import re
import time
from pathlib import Path

import requests
from bs4 import BeautifulSoup

BASE_URL = "https://lsa.umich.edu/cg"
OUT_PATH = Path(__file__).parent.parent / "data" / "scraped_courses.json"

DEPT_SLUGS = [
    "eecs",
    "math",
    "stats",
    "si",
]


def _fetch(url: str) -> BeautifulSoup:
    resp = requests.get(url, timeout=15)
    resp.raise_for_status()
    return BeautifulSoup(resp.text, "html.parser")


def _parse_course(soup_block) -> dict | None:
    """
    Parse one course listing block from the LSA course guide page.
    Returns a dict matching the mock_courses.json schema, or None on failure.
    """
    try:
        course_id_raw = soup_block.select_one(".lsa-cg-course-title-code")
        title_raw = soup_block.select_one(".lsa-cg-course-title-name")
        desc_raw = soup_block.select_one(".lsa-cg-course-description")
        credits_raw = soup_block.select_one(".lsa-cg-course-credits")

        if not course_id_raw or not title_raw:
            return None

        course_id = course_id_raw.get_text(strip=True)
        title = title_raw.get_text(strip=True)
        description = desc_raw.get_text(strip=True) if desc_raw else ""
        credits_text = credits_raw.get_text(strip=True) if credits_raw else "3"
        credits = int(re.search(r"\d+", credits_text).group())

        # Department is the first word of course_id (e.g. "EECS 445" → "EECS")
        department = course_id.split()[0]

        # Prerequisites — look for the P: section
        prereqs: list[str] = []
        prereq_section = soup_block.find(string=re.compile(r"^P:"))
        if prereq_section:
            raw_prereqs = str(prereq_section)
            # Extract course-like tokens e.g. EECS 281, MATH 214
            prereqs = re.findall(r"[A-Z]{2,5}\s\d{3,4}", raw_prereqs)

        return {
            "course_id": course_id,
            "title": title,
            "department": department,
            "credits": credits,
            "description": description,
            "prerequisites": prereqs,
            "terms": [],       # TODO: parse from schedule page
            "difficulty": "medium",  # TODO: infer from description
        }
    except Exception as exc:
        print(f"[scraper] Warning: could not parse block — {exc}")
        return None


def scrape_department(dept: str) -> list[dict]:
    url = f"{BASE_URL}/courses.aspx?dept={dept}"
    print(f"[scraper] Fetching {url}")
    soup = _fetch(url)

    blocks = soup.select(".lsa-cg-course")
    print(f"[scraper]   Found {len(blocks)} course blocks for {dept}")

    courses = []
    for block in blocks:
        course = _parse_course(block)
        if course:
            courses.append(course)
    return courses


def main():
    all_courses: list[dict] = []
    for dept in DEPT_SLUGS:
        try:
            courses = scrape_department(dept)
            all_courses.extend(courses)
        except Exception as exc:
            print(f"[scraper] Error on {dept}: {exc}")
        time.sleep(1)  # be polite

    print(f"[scraper] Total scraped: {len(all_courses)} courses")
    OUT_PATH.write_text(json.dumps(all_courses, indent=2))
    print(f"[scraper] Saved to {OUT_PATH}")


if __name__ == "__main__":
    main()
