"""
backend/core/gpa.py
GPA calculations: current GPA, what-if projections, and target grade.
"""

GRADE_POINTS: dict[str, float] = {
    "A+": 4.0, "A": 4.0, "A-": 3.7,
    "B+": 3.3, "B": 3.0, "B-": 2.7,
    "C+": 2.3, "C": 2.0, "C-": 1.7,
    "D+": 1.3, "D": 1.0, "D-": 0.7,
    "E":  0.0, "F":  0.0,
}

# Ordered from highest to lowest for threshold lookup
_GRADES_BY_VALUE = sorted(GRADE_POINTS.items(), key=lambda kv: kv[1])


def _compute(courses: list[dict]) -> tuple[float, int, float]:
    """
    Return (gpa, total_credits, total_points) for a list of course dicts.
    Entries with missing or unrecognised grades are skipped.
    """
    total_credits = 0
    total_points = 0.0

    for c in courses:
        grade = c.get("grade", "")
        if grade not in GRADE_POINTS:
            continue  # skip pass/fail, incomplete, etc.
        pts = GRADE_POINTS[grade]
        credits = int(c.get("credits", 0))
        total_credits += credits
        total_points += pts * credits

    if total_credits == 0:
        return 0.0, 0, 0.0

    gpa = round(total_points / total_credits, 3)
    return gpa, total_credits, round(total_points, 3)


def calculate_gpa(courses: list[dict]) -> dict:
    """
    Weighted GPA for the supplied course list.

    Returns:
        {"gpa": float, "total_credits": int, "total_points": float}
    """
    gpa, total_credits, total_points = _compute(courses)
    return {"gpa": gpa, "total_credits": total_credits, "total_points": total_points}


def whatif_gpa(current: list[dict], projected: list[dict]) -> dict:
    """
    Compare current GPA against (current + projected) GPA.

    Returns:
        {
            "current_gpa": float,
            "projected_gpa": float,
            "delta": float,
            "added_credits": int,
        }
    """
    current_gpa, _, _ = _compute(current)
    combined_gpa, _, _ = _compute(current + projected)

    _, added_credits, _ = _compute(projected)
    delta = round(combined_gpa - current_gpa, 3)

    return {
        "current_gpa": current_gpa,
        "projected_gpa": combined_gpa,
        "delta": delta,
        "added_credits": added_credits,
    }


def grade_needed_for_target(
    current: list[dict], target_gpa: float, upcoming_credits: int
) -> str:
    """
    Compute the minimum letter grade needed across `upcoming_credits` to
    reach `target_gpa`.

    Returns the letter grade string, or "Not achievable" if > 4.0 is required.
    """
    _, current_credits, current_total_points = _compute(current)

    if upcoming_credits <= 0:
        return "Not achievable"

    total_credits_after = current_credits + upcoming_credits
    needed_total_points = target_gpa * total_credits_after
    needed_extra_points = needed_total_points - current_total_points
    needed_per_credit = needed_extra_points / upcoming_credits

    if needed_per_credit > 4.0:
        return "Not achievable"

    if needed_per_credit <= 0.0:
        return "F"  # any grade achieves the target

    # Find the lowest letter grade whose point value meets the threshold
    for letter, points in _GRADES_BY_VALUE:
        if points >= needed_per_credit:
            return letter

    return "Not achievable"


# ---------------------------------------------------------------------------
# Quick smoke test
# ---------------------------------------------------------------------------
if __name__ == "__main__":
    history = [
        {"course_id": "EECS 281", "credits": 4, "grade": "A"},
        {"course_id": "EECS 203", "credits": 4, "grade": "B+"},
    ]
    print(calculate_gpa(history))
    # Expected: {"gpa": 3.65, "total_credits": 8, "total_points": 29.2}

    proj = [{"course_id": "EECS 445", "credits": 4, "grade": "B"}]
    print(whatif_gpa(history, proj))
    # Expected: current_gpa=3.65, projected_gpa≈3.433, delta≈-0.217

    print(grade_needed_for_target(history, target_gpa=3.7, upcoming_credits=8))
    # Expected: "A-"
