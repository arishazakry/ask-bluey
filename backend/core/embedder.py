"""
backend/core/embedder.py
Embeds course description using HuggingFace sentence-transformers
and stores/retrieves them from ChromaDB.
"""

import chromadb
from sentence_transformers import SentenceTransformer
from chromadb.config import Settings

MODEL_NAME = "all-MiniLM-L6-v2"
COLLECTION_NAME = "umich_courses"


_model = None
_client = None
_collection = None


def _get_model() -> SentenceTransformer:
    global _model 
    if _model is None:
        print(f"[embedder] Loading model: {MODEL_NAME}")
        _model = SentenceTransformer(MODEL_NAME)
    return _model


def _get_collection():
    global _client, _collection
    if _collection is None:
        _client = chromadb.PersistentClient(path="./chroma_db")
        _collection = _client.get_or_create_collection(COLLECTION_NAME)
    return _collection


def index_courses(courses: list[dict]) -> None:
    """Embed all courses and store in ChromaDb."""
    model = _get_model()
    collection = _get_collection()

    texts = [f"{c['course_id']}: {c['title']}. {c['description']}" for c in courses]
    ids = [c["course_id"].replace(" ", "_") for c in courses]

    print(f"[embedder] Embedding {len(texts)} courses...")
    embeddings = model.encode(texts, show_progress_bar=True).tolist()

    collection.upsert(
        ids=ids,
        embeddings=embeddings,
        documents=texts,
        metadatas=[{
            "course_id": c["course_id"],
            "title": c["title"],
            "department": c["department"],
            "credits": c["credits"],
            "prerequisites": ", ".join(c["prerequisites"]),
            "terms": ", ".join(c["terms"]),
            "difficulty": c["difficulty"]
        } for c in courses]
    )
    print(f"[embedder] Indexed {len(courses)} courses into ChromaDB.")


def retrieve(query: str, k: int = 5, department: str = None) -> list[dict]:
    model = _get_model()
    collection = _get_collection()

    query_embedding = model.encode([query]).tolist()

    where = {"department": department} if department else None

    results = collection.query(
        query_embeddings=query_embedding,
        n_results=k,
        where=where,
        include=["documents", "metadatas", "distances"]
    )

    hits = []
    for i in range(len(results["ids"][0])):
        hits.append({
            "course_id": results["metadatas"][0][i]["course_id"],
            "title": results["metadatas"][0][i]["title"],
            "department": results["metadatas"][0][i]["department"],
            "credits": results["metadatas"][0][i]["credits"],
            "prerequisites": results["metadatas"][0][i]["prerequisites"],
            "terms": results["metadatas"][0][i]["terms"],
            "difficulty": results["metadatas"][0][i]["difficulty"],
            "description": results["documents"][0][i],
            "similarity": round(1 - results["distances"][0][i], 3)
        })

    return hits


if __name__ == "__main__":
    import sys
    sys.path.append("../..")
    from data.loader import load_courses

    courses = load_courses(source="mock")
    index_courses(courses)

    results = retrieve("machine learning and neural networks", k=3)
    for r in results:
        print(f"{r['course_id']} ({r['similarity']}): {r['title']}")

