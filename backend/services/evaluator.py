"""
LLM-as-judge evaluator for RAG pipeline quality.
- Faithfulness (0-1): does the answer stay grounded in retrieved chunks?
- Context Precision (0-1): are retrieved chunks relevant to the query?
- Logs scores + latency to PostgreSQL eval_logs table
"""

import logging
import json
from typing import List, Dict, Any, Optional

from openai import OpenAI

from core.config import get_settings
from services.rag import get_openai_client

logger = logging.getLogger(__name__)
settings = get_settings()


FAITHFULNESS_PROMPT = """You are an expert evaluator assessing the faithfulness of an AI-generated answer.

Faithfulness measures whether every claim in the answer is directly supported by the provided context.

Context:
{context}

Question: {query}

Answer: {answer}

Evaluate the faithfulness of this answer on a scale of 0 to 1:
- 1.0: All claims in the answer are directly and clearly supported by the context
- 0.5: Some claims are supported, others are inferred or questionable
- 0.0: The answer contains claims not supported by the context, or hallucinations

Respond ONLY with a JSON object in this exact format:
{{"score": <float between 0 and 1>, "reasoning": "<brief explanation>"}}"""


CONTEXT_PRECISION_PROMPT = """You are an expert evaluator assessing the relevance of retrieved document chunks.

Context Precision measures whether the retrieved chunks contain information needed to answer the question.

Question: {query}

Retrieved Chunks:
{chunks_text}

Evaluate the context precision on a scale of 0 to 1:
- 1.0: All retrieved chunks are highly relevant to the question
- 0.5: Some chunks are relevant, others are not directly useful
- 0.0: Retrieved chunks are largely irrelevant to the question

Respond ONLY with a JSON object in this exact format:
{{"score": <float between 0 and 1>, "reasoning": "<brief explanation>"}}"""


def evaluate_rag_response(
    query: str,
    answer: str,
    context: str,
    chunks: List[Dict[str, Any]],
) -> Dict[str, Any]:
    """
    LLM-as-judge evaluation.
    Returns dict with faithfulness_score and context_precision_score.
    """
    try:
        client = get_openai_client()

        chunks_text = "\n\n".join(
            f"Chunk {i+1} ({c['filename']}, p.{c['page_number']}):\n{c['text']}"
            for i, c in enumerate(chunks)
        )

        # ── Faithfulness ──────────────────────────────────────────────────────
        faithfulness_score = None
        faithfulness_reasoning = ""
        try:
            faith_response = client.chat.completions.create(
                model=settings.openai_model,
                messages=[
                    {
                        "role": "user",
                        "content": FAITHFULNESS_PROMPT.format(
                            context=context[:3000],
                            query=query,
                            answer=answer[:1500],
                        ),
                    }
                ],
                temperature=0,
                max_tokens=256,
                response_format={"type": "json_object"},
            )
            result = json.loads(faith_response.choices[0].message.content)
            faithfulness_score = float(result.get("score", 0.5))
            faithfulness_score = max(0.0, min(1.0, faithfulness_score))
            faithfulness_reasoning = result.get("reasoning", "")
        except Exception as e:
            logger.warning(f"Faithfulness evaluation failed: {e}")

        # ── Context Precision ─────────────────────────────────────────────────
        context_precision_score = None
        context_reasoning = ""
        try:
            precision_response = client.chat.completions.create(
                model=settings.openai_model,
                messages=[
                    {
                        "role": "user",
                        "content": CONTEXT_PRECISION_PROMPT.format(
                            query=query,
                            chunks_text=chunks_text[:3000],
                        ),
                    }
                ],
                temperature=0,
                max_tokens=256,
                response_format={"type": "json_object"},
            )
            result = json.loads(precision_response.choices[0].message.content)
            context_precision_score = float(result.get("score", 0.5))
            context_precision_score = max(0.0, min(1.0, context_precision_score))
            context_reasoning = result.get("reasoning", "")
        except Exception as e:
            logger.warning(f"Context precision evaluation failed: {e}")

        logger.info(
            f"Eval scores — faithfulness: {faithfulness_score:.3f}, "
            f"context_precision: {context_precision_score:.3f}"
        )

        return {
            "faithfulness_score": faithfulness_score,
            "context_precision_score": context_precision_score,
            "faithfulness_reasoning": faithfulness_reasoning,
            "context_reasoning": context_reasoning,
        }

    except Exception as e:
        logger.error(f"Evaluation pipeline failed: {e}")
        return {
            "faithfulness_score": None,
            "context_precision_score": None,
            "faithfulness_reasoning": "Evaluation failed",
            "context_reasoning": "Evaluation failed",
        }
