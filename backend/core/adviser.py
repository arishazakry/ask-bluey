"""
backend/core/adviser.py
Core intelligence layer: wires RAG retrieval, prereq checking,
GPA calculation, and Claude into a conversational academic adviser.
"""

import json
import os

import anthropic

from backend.core.embedder import retrieve
from backend.core.prereqs import get_eligible_courses
from backend.core.gpa import calculate_gpa

MODEL = "claude-sonnet-4-20250514"
MAX_TOKENS = 1024

SYSTEM_PROMPT = """You are a friendly, knowledgeable academic adviser at the University of Michigan.

You have been given:
- A student profile (major, year, completed courses, GPA)
- A curated list of relevant courses the student is ELIGIBLE to take
- The full list of all eligible course IDs

Guidelines:
- Always reference courses by their ID (e.g. EECS 445, MATH 214), not just by title
- Only recommend or discuss courses that appear in the provided context
- Always verify prerequisites before recommending — only suggest courses in the ELIGIBLE list
- Be concise, warm, and specific — cite course IDs and credit counts
- If asked about GPA, use only the figures provided in the profile; do not estimate
- If a student wants a course they are not eligible for, explain which prerequisites they still need
- Format course lists clearly (one per line or as inline mentions with IDs)
"""


def chat(
    user_message: str,
    student_profile: dict,
    graph,
    all_courses: list[dict],
    history: list[dict],
) -> str:
    """
    Generate one adviser response turn.

    Args:
        user_message:    Raw text from the student.
        student_profile: Dict with keys major, year, completed_courses, course_history.
        graph:           NetworkX DiGraph from build_graph().
        all_courses:     Full list of course dicts (used for fallback display).
        history:         List of {"role": "user"|"assistant", "content": str} turns
                         using raw user messages (not augmented).

    Returns:
        Assistant reply string.
    """
    completed = student_profile.get("completed_courses", [])
    course_history = student_profile.get("course_history", [])

    # 1. Get eligible course IDs
    eligible_ids = set(get_eligible_courses(graph, completed))

    # 2. Retrieve semantically relevant candidates
    candidates = retrieve(user_message, k=8)

    # 3. Filter to eligible; fall back to unfiltered if too few remain
    filtered = [c for c in candidates if c["course_id"] in eligible_ids]
    if len(filtered) < 3:
        filtered = candidates

    # 4. Current GPA
    gpa_info = calculate_gpa(course_history)

    # 5. Build context block
    context = (
        "STUDENT PROFILE:\n"
        f"- Major: {student_profile.get('major', 'Unknown')}\n"
        f"- Year: {student_profile.get('year', 'Unknown')}\n"
        f"- Completed: {', '.join(completed) if completed else 'None yet'}\n"
        f"- GPA: {gpa_info['gpa']} over {gpa_info['total_credits']} credits\n"
        "\nRELEVANT ELIGIBLE COURSES:\n"
        f"{json.dumps(filtered, indent=2)}\n"
        "\nALL ELIGIBLE COURSE IDs:\n"
        f"{', '.join(sorted(eligible_ids))}\n"
    )

    augmented_message = f"{context}\nSTUDENT QUESTION:\n{user_message}"

    # 6. Build messages list: history uses raw messages; current turn uses augmented
    messages = list(history) + [{"role": "user", "content": augmented_message}]

    # 7. Call Claude
    client = anthropic.Anthropic(api_key=os.environ["ANTHROPIC_API_KEY"])
    response = client.messages.create(
        model=MODEL,
        max_tokens=MAX_TOKENS,
        system=SYSTEM_PROMPT,
        messages=messages,
    )

    return response.content[0].text
