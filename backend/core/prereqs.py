"""
backend/core/prereqs.py
Models the prerequisite structure as a directed graph and checks
student eligibility for courses.
"""

import networkx as nx


def build_graph(courses: list[dict]) -> nx.DiGraph:
    """
    Build a directed prerequisite graph.
    Edge A → B means "A must be completed before B."
    """
    graph = nx.DiGraph()

    # Add every course as a node first so isolated courses are still in the graph
    for course in courses:
        graph.add_node(course["course_id"])

    # Add edges: prereq → course
    for course in courses:
        for prereq in course.get("prerequisites", []):
            graph.add_edge(prereq, course["course_id"])

    return graph


def get_eligible_courses(graph: nx.DiGraph, completed: list[str]) -> list[str]:
    """
    Return course IDs the student is eligible to take next.
    A course is eligible when every direct prerequisite has been completed
    and the course itself has not yet been completed.
    """
    completed_set = set(completed)
    eligible = []

    for course_id in graph.nodes:
        if course_id in completed_set:
            continue  # already done

        predecessors = set(graph.predecessors(course_id))
        if predecessors.issubset(completed_set):
            eligible.append(course_id)

    return sorted(eligible)


def get_missing_prereqs(
    graph: nx.DiGraph, course_id: str, completed: list[str]
) -> list[str]:
    """
    Return the direct prerequisites of course_id that the student
    has not yet completed.  Returns [] if the student is already eligible.
    """
    if course_id not in graph:
        return []

    completed_set = set(completed)
    predecessors = set(graph.predecessors(course_id))
    return sorted(predecessors - completed_set)


# ---------------------------------------------------------------------------
# Quick smoke test
# ---------------------------------------------------------------------------
if __name__ == "__main__":
    import sys
    sys.path.append("../..")
    from data.loader import load_courses

    courses = load_courses(source="mock")
    graph = build_graph(courses)

    completed = ["EECS 203", "EECS 280", "EECS 281", "MATH 214"]
    eligible = get_eligible_courses(graph, completed)
    print("Eligible:", eligible)

    missing = get_missing_prereqs(graph, "EECS 482", completed)
    print("Missing for EECS 482:", missing)   # should include EECS 370
