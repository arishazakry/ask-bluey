"""
data/loader.py
Loads course data from mock JSON, a scraped JSON file, or the UMich API.
"""

import json
import os
import requests
from pathlib import Path

MOCK_PATH = Path(__file__).parent / "mock_courses.json"
SCRAPED_PATH = Path(__file__).parent / "scraped_courses.json"

def load_courses(source: str = "mock") -> list[dict]:
    if source == "mock":
        return _load_from_json(MOCK_PATH)
    elif source == "scrape":
        return _load_from_json(SCRAPED_PATH)
    elif source == "umich_api":
        return _load_from_api()
    else:
        raise ValueError(f"Unknown source: {source}")
    

def _load_from_json(path: Path) -> list[dict]:
    with open(path, "r") as f:
        courses = json.load(f)
    print(f"[loader] Loaded {len(courses)} from mock JSON.")
    return courses


def _load_from_api() -> list[dict]:
    API_KEY = os.getenv("UMICH_API_KEY")
    if not API_KEY:
        raise EnvironmentError("UMICH_API_KEY not set in environment.")
    
    BASE = "https://gw.api.it.umich.edu/um/bg/courseguide/"
    headers = {"Authorization": f"Bearer {API_KEY}"}

    # TODO: paginate through departments and terms
    resp = requests.get(f"{BASE}Terms/2420/Schools/UM_LSA/Depts/EECS/Courses",
                        headers=headers)
    resp.raise_for_status()

    raw = resp.json()
    # TODO: normalize raw API response to match mock schema
    return raw

    