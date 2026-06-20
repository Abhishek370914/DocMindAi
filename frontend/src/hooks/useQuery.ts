import { useState, useCallback } from 'react';
import { queryAPI } from '../api/client';

export interface SourceChunk {
  filename: string;
  page_number: number;
  text: string;
  score: number;
}

export interface QueryResult {
  answer: string;
  source_chunks: SourceChunk[];
  latency_ms: number;
  faithfulness_score: number;
  context_precision_score: number;
  query_id: string;
}

export interface QueryMessage {
  id: string;
  type: 'user' | 'ai';
  content: string;
  sources?: SourceChunk[];
  latency_ms?: number;
  faithfulness_score?: number;
  timestamp: Date;
}

export function useQuery() {
  const [messages, setMessages] = useState<QueryMessage[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const sendQuery = useCallback(async (query: string, docIds?: string[]) => {
    if (!query.trim()) return;

    setError(null);
    setLoading(true);

    // Add user message immediately
    const userMsg: QueryMessage = {
      id: `user-${Date.now()}`,
      type: 'user',
      content: query,
      timestamp: new Date(),
    };
    setMessages((prev) => [...prev, userMsg]);

    try {
      const response = await queryAPI.ask(query, docIds);
      const result: QueryResult = response.data;

      const aiMsg: QueryMessage = {
        id: result.query_id || `ai-${Date.now()}`,
        type: 'ai',
        content: result.answer,
        sources: result.source_chunks,
        latency_ms: result.latency_ms,
        faithfulness_score: result.faithfulness_score,
        timestamp: new Date(),
      };

      setMessages((prev) => [...prev, aiMsg]);
      return result;
    } catch (err: any) {
      const errorMsg =
        err.response?.data?.detail || err.message || 'Query failed. Please try again.';
      setError(errorMsg);

      const errMsg: QueryMessage = {
        id: `err-${Date.now()}`,
        type: 'ai',
        content: `❌ ${errorMsg}`,
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, errMsg]);
    } finally {
      setLoading(false);
    }
  }, []);

  const clearMessages = useCallback(() => {
    setMessages([]);
    setError(null);
  }, []);

  return { messages, loading, error, sendQuery, clearMessages };
}
