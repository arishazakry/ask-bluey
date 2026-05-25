"""
backend/api/routes.py
Flask REST API for the UMich AI Academic Adviser.
"""

import sys
import os

# Allow imports from project root when running directly
sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", ".."))

from flask import Flask, jsonify, request
from flask_cors import CORS

from data.loader import load_courses
from backend.core.embedder import index_courses
from backend.core.prereqs import build_graph, get_eligible_courses, get_missing_prereqs
from backend.core.gpa import calculate_gpa, whatif_gpa, grade_needed_for_target
from backend.core.adviser import chat

# ---------------------------------------------------------------------------
# App setup
# ---------------------------------------------------------------------------
app = Flask(__name__)
CORS(app)

# ---------------------------------------------------------------------------
# Startup: load data once into module-level globals
# ---------------------------------------------------------------------------
print("[routes] Loading courses...")
ALL_COURSES: list[dict] = load_courses(source="mock")
COURSE_MAP: dict[str, dict] = {c["course_id"]: c for c in ALL_COURSES}

print("[routes] Indexing courses into ChromaDB...")
index_courses(ALL_COURSES)

print("[routes] Building prerequisite graph...")
GRAPH = build_graph(ALL_COURSES)

print("[routes] Ready.")


# ---------------------------------------------------------------------------
# Helpers
# ---------------------------------------------------------------------------
def _bad(msg: str, code: int = 400):
    return jsonify({"error": msg}), code


# ---------------------------------------------------------------------------
# Routes
# ---------------------------------------------------------------------------

@app.route("/api/chat", methods=["POST"])
def api_chat():
    body = request.get_json(force=True, silent=True) or {}
    message = body.get("message", "").strip()
    if not message:
        return _bad("message is required")

    profile = body.get("profile", {})
    history = body.get("history", [])

    try:
        reply = chat(message, profile, GRAPH, ALL_COURSES, history)
        return jsonify({"response": reply})
    except Exception as exc:
        return _bad(str(exc), 500)


@app.route("/api/courses", methods=["GET"])
def api_courses():
    department = request.args.get("department")
    if department:
        filtered = [c for c in ALL_COURSES if c["department"] == department]
    else:
        filtered = ALL_COURSES
    return jsonify(filtered)


@app.route("/api/courses/eligible", methods=["POST"])
def api_eligible():
    body = request.get_json(force=True, silent=True) or {}
    completed = body.get("completed", [])
    eligible_ids = set(get_eligible_courses(GRAPH, completed))
    eligible_courses = [c for c in ALL_COURSES if c["course_id"] in eligible_ids]
    return jsonify(eligible_courses)


@app.route("/api/courses/<course_id>/prereqs", methods=["POST"])
def api_prereqs(course_id: str):
    # URL uses underscores; map back to spaces for course ID lookup
    course_id = course_id.replace("_", " ")
    body = request.get_json(force=True, silent=True) or {}
    completed = body.get("completed", [])
    missing = get_missing_prereqs(GRAPH, course_id, completed)
    return jsonify({"course_id": course_id, "missing_prerequisites": missing})


@app.route("/api/gpa", methods=["POST"])
def api_gpa():
    body = request.get_json(force=True, silent=True) or {}
    courses = body.get("courses", [])
    return jsonify(calculate_gpa(courses))


@app.route("/api/gpa/whatif", methods=["POST"])
def api_gpa_whatif():
    body = request.get_json(force=True, silent=True) or {}
    current = body.get("current", [])
    projected = body.get("projected", [])
    return jsonify(whatif_gpa(current, projected))


@app.route("/api/gpa/target", methods=["POST"])
def api_gpa_target():
    body = request.get_json(force=True, silent=True) or {}
    current = body.get("current", [])
    target_gpa = float(body.get("target_gpa", 0))
    upcoming_credits = int(body.get("upcoming_credits", 0))
    grade = grade_needed_for_target(current, target_gpa, upcoming_credits)
    return jsonify({"grade_needed": grade})


# ---------------------------------------------------------------------------
# Entry point
# ---------------------------------------------------------------------------
if __name__ == "__main__":
    app.run(port=5000, debug=True)
