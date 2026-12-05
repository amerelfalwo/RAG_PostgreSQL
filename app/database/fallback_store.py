import logging
from pathlib import Path
from typing import Any, Dict, List, Optional, Tuple

import numpy as np
import pandas as pd
from openai import OpenAI

from app.config.settings import get_settings

CSV_PATH = Path(__file__).resolve().parents[2] / "data" / "faqs_data.csv"


class LocalFAQFallbackStore:
    """In-memory cosine-similarity fallback over data/faqs_data.csv when PostgreSQL is unreachable."""

    def __init__(self) -> None:
        self.settings = get_settings()
        self.client = OpenAI(
            api_key=self.settings.gemini.api_key,
            base_url=self.settings.gemini.base_url,
        )
        self.embedding_model = self.settings.gemini.embedding_model
        self.dimensions = self.settings.vector_store.embedding_dimensions

        df = pd.read_csv(CSV_PATH)
        self.records: List[Dict[str, Any]] = [
            {
                "id": str(row["id"]),
                "category": str(row["category"]),
                "contents": str(row["combined_text"]),
            }
            for _, row in df.iterrows()
        ]

        texts = [r["contents"].replace("\n", " ") for r in self.records]
        resp = self.client.embeddings.create(
            input=texts,
            model=self.embedding_model,
            dimensions=self.dimensions,
        )
        matrix = np.array([e.embedding for e in resp.data], dtype=np.float32)
        norms = np.linalg.norm(matrix, axis=1, keepdims=True)
        self.embeddings = matrix / np.maximum(norms, 1e-12)
        logging.warning(
            "PostgreSQL unavailable — initialized LocalFAQFallbackStore with %d FAQ rows.",
            len(self.records),
        )

    def _extract_category(self, metadata_filter: Optional[Dict[str, Any]]) -> Optional[str]:
        if not metadata_filter or not isinstance(metadata_filter, dict):
            return None
        cat = metadata_filter.get("category")
        if isinstance(cat, dict):
            return cat.get("$eq")
        if isinstance(cat, str):
            return cat
        return None

    def search(
        self,
        query_text: str,
        limit: int = 3,
        metadata_filter: Optional[Dict[str, Any]] = None,
        return_dataframe: bool = False,
    ) -> List[Tuple[str, float, Dict[str, Any]]]:
        q_emb = np.array(
            self.client.embeddings.create(
                input=[query_text.replace("\n", " ")],
                model=self.embedding_model,
                dimensions=self.dimensions,
            )
            .data[0]
            .embedding,
            dtype=np.float32,
        )
        q_emb = q_emb / max(float(np.linalg.norm(q_emb)), 1e-12)

        target_cat = self._extract_category(metadata_filter)
        indices = [
            i
            for i, rec in enumerate(self.records)
            if not target_cat or rec["category"] == target_cat
        ]
        if not indices:
            return []

        sims = self.embeddings[indices] @ q_emb
        top_order = np.argsort(-sims)[:limit]

        results: List[Tuple[str, float, Dict[str, Any]]] = []
        for pos in top_order:
            idx = indices[int(pos)]
            rec = self.records[idx]
            distance = float(1.0 - sims[int(pos)])
            results.append(
                (
                    rec["id"],
                    distance,
                    {"category": rec["category"], "contents": rec["contents"]},
                )
            )
        return results

