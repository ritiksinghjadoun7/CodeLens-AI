import { useState, useCallback, useRef } from 'react';

export type ActionType = 'EXPLAIN_HIGH_LEVEL' | 'EXPLAIN_DETAILED' | 'EXPLAIN_SEGMENT' | 'CHECK_CODE' | 'REFACTOR_OPTIMIZE' | 'REFACTOR_SIMPLIFY' | 'DRY_RUN';

export interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  action?: ActionType;
  isRateLimit?: boolean;
  retryAfterSeconds?: number;
}

export function useCodeLens() {
  const [code, setCode] = useState<string>('// Write or paste your code here...\n');
  const [selectedText, setSelectedText] = useState<{ text: string, start: number, end: number } | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  // Stores the last action so we can retry it after a rate-limit cooldown
  const pendingActionRef = useRef<{ action: ActionType; segmentContext?: string } | null>(null);

  const handleAnalyze = useCallback(async (action: ActionType, segmentContext?: string) => {
    setIsLoading(true);
    pendingActionRef.current = { action, segmentContext };

    const naturalPrompts: Record<ActionType, string> = {
      'EXPLAIN_HIGH_LEVEL': 'Give me a high-level summary of this code.',
      'EXPLAIN_DETAILED': 'Can you explain this code in detail, block by block?',
      'EXPLAIN_SEGMENT': 'Explain this specific segment for me.',
      'CHECK_CODE': 'Check this code for any bugs or logical issues.',
      'REFACTOR_OPTIMIZE': 'Optimize this code for better performance.',
      'REFACTOR_SIMPLIFY': 'Simplify this code to make it more readable.',
      'DRY_RUN': 'Perform a dry run of this code with sample data.'
    };

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: naturalPrompts[action],
      action
    };
    setMessages(prev => [...prev, userMessage]);

    try {
      // Build payload
      let fullCodePayload = code;
      if (action === 'EXPLAIN_SEGMENT' && selectedText) {
        const before = code.substring(0, selectedText.start);
        const selected = code.substring(selectedText.start, selectedText.end);
        const after = code.substring(selectedText.end);
        fullCodePayload = `${before}<selected>${selected}</selected>${after}`;
      }

      const response = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code: fullCodePayload, action }),
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        const isRateLimit = response.status === 429;
        const retryAfterSeconds: number | null = data.retryAfterSeconds ?? null;

        const rateLimitMsg: Message = {
          id: (Date.now() + 1).toString(),
          role: 'assistant',
          isRateLimit,
          retryAfterSeconds: retryAfterSeconds ?? undefined,
          content: isRateLimit
            ? `**API quota exceeded.** You've hit the free-tier daily limit (20 requests/day) for the Gemini API.${retryAfterSeconds ? ` You can retry in **${retryAfterSeconds}s**.` : ' Please try again later or upgrade your plan at [ai.dev](https://ai.dev/rate-limit).'}`
            : data.error || `Request failed (${response.status})`,
        };
        setMessages(prev => [...prev, rateLimitMsg]);
        return;
      }

      const assistantMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: data.result,
      };
      setMessages(prev => [...prev, assistantMessage]);
      pendingActionRef.current = null;
    } catch (error: any) {
      console.error(error);
      setMessages(prev => [...prev, {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: 'An unexpected error occurred. Please check your connection and try again.',
      }]);
    } finally {
      setIsLoading(false);
    }
  }, [code, selectedText]);

  /** Replays the last failed action */
  const retryAnalyze = useCallback(() => {
    if (pendingActionRef.current) {
      const { action, segmentContext } = pendingActionRef.current;
      handleAnalyze(action, segmentContext);
    }
  }, [handleAnalyze]);

  const clearMessages = useCallback(() => {
    setMessages([]);
    pendingActionRef.current = null;
  }, []);

  const handleDryRun = useCallback(() => {
    handleAnalyze('DRY_RUN');
  }, [handleAnalyze]);

  return {
    code,
    setCode,
    selectedText,
    setSelectedText,
    messages,
    isLoading,
    handleAnalyze,
    retryAnalyze,
    clearMessages,
    handleDryRun
  };
}
