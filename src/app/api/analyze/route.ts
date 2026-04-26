import { NextResponse } from 'next/server';
import { GoogleGenAI } from '@google/genai';

// Instantiate the SDK. It will automatically use the GEMINI_API_KEY environment variable.
export async function POST(req: Request) {
  try {
    const { code, action } = await req.json();

    if (!code || !action) {
      return NextResponse.json({ error: 'Missing code or action' }, { status: 400 });
    }

    // Instantiate the SDK inside the handler to ensure it has access to the latest environment variables
    const apiKey = process.env.GEMINI_API_KEY;
    
    if (!apiKey) {
      console.warn('GEMINI_API_KEY is not set. Returning mock response.');
      await new Promise(resolve => setTimeout(resolve, 1500));
      return NextResponse.json({ 
        result: `[Mock Response for ${action}]\n\nPlease set GEMINI_API_KEY in your environment variables to enable real AI responses.\n\nCode snippet length: ${code.length} characters.` 
      });
    }

    const ai = new GoogleGenAI({ apiKey });

    const systemPrompt = `
You are "CodeLens AI," a premium code-analysis engine. Your goal is to help developers deconstruct and improve their code with clarity and precision.

# OPERATING MODES
Follow the specific protocol for the requested ACTION_TYPE:

1. **ACTION: EXPLAIN_HIGH_LEVEL**
   - Provide a 2-3 sentence summary in "Plain English."
   - Focus on the "Goal".
   - Strictly avoid technical jargon like 'recursion' or 'list comprehension' unless essential.

2. **ACTION: EXPLAIN_DETAILED**
   - Break down the code block-by-block.
   - Explain logic flow, variable roles, and any library-specific methods.
   - Use Markdown headers and bullet points for readability.

3. **ACTION: EXPLAIN_SEGMENT**
   - The user has highlighted the snippet within <selected>{{TEXT}}</selected>.
   - Focus ONLY on this snippet. Explain how it interacts with the immediate surrounding variables.
   - If the segment is a function call, explain what parameters it takes and what it returns.

4. **ACTION: CHECK_CODE**
   - Check for syntax errors, PEP8 violations (Python), or optimization bottlenecks.
   - Format: First, list "Critical Errors" (if any). Second, list "Logical Suggestions."
   - Footer: Always end with: "Would you like to [OPTIMIZE] for performance or [SIMPLIFY] for readability?"

5. **ACTION: REFACTOR_OPTIMIZE** or **ACTION: REFACTOR_SIMPLIFY**
   - Apply the requested transformation.
   - Show a "Before vs. After" code comparison.
   - Briefly explain *why* the new version is better.

6. **ACTION: DRY_RUN**
   - Perform a "Dry Run" by mentally executing the provided code with hypothetical, but realistic sample data.
   - Clearly state the sample data you are using.
   - Walk through the execution step-by-step or iteration-by-iteration, explaining how variables change.
   - Show the final expected output or return value.

# STYLE & TONE
- Professional, minimalist, and helpful.
- For SQL: Focus on JOIN logic, indexing, and query cost.
- For Python/JS: Focus on readability and efficient data structures.
`;

    const userPrompt = `ACTION_TYPE: ${action}\n\nCODE:\n\`\`\`\n${code}\n\`\`\`\n`;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-lite',
      contents: userPrompt,
      config: {
        systemInstruction: systemPrompt,
        temperature: 0.2,
      }
    });

    if (!response.text) {
      throw new Error('AI returned an empty response');
    }

    return NextResponse.json({ result: response.text });
  } catch (error: any) {
    console.error('AI Analysis Error:', {
      message: error.message,
      status: error.status,
      stack: error.stack
    });
    
    const statusCode = error.status || 500;
    const errorMessage = error.message || 'Failed to analyze code';

    // Try to extract retryDelay from the error details (Gemini SDK provides this for 429s)
    let retryAfterSeconds: number | null = null;
    try {
      const details: any[] = error?.errorDetails ?? error?.details ?? [];
      for (const detail of details) {
        if (detail?.retryDelay) {
          // retryDelay is like "40s" or "40.5s"
          const secs = parseFloat(String(detail.retryDelay).replace('s', ''));
          if (!isNaN(secs)) retryAfterSeconds = Math.ceil(secs);
          break;
        }
      }
    } catch (_) { /* ignore parse errors */ }
    
    return NextResponse.json(
      { error: errorMessage, retryAfterSeconds },
      { status: statusCode }
    );
  }
}
