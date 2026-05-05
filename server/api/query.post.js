const MOCK_SQL = "SELECT * FROM products WHERE price < 200;";
const MOCK_RESULT = [
  { id: 1, name: "Product A", price: 100 },
  { id: 2, name: "Product B", price: 150 },
  { id: 3, name: "Product C", price: 199 },
];

function extractSql(text) {
  // Strip markdown code fences if present
  const fenced = text.match(/```(?:sql)?\s*([\s\S]*?)```/i);
  if (fenced) return fenced[1].trim();
  return text.trim();
}

function createRequestId() {
  return `req_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
}

async function readOpenAiErrorPayload(response) {
  const contentType = response.headers.get("content-type") || "";

  if (contentType.includes("application/json")) {
    try {
      const json = await response.json();
      return {
        message:
          json?.error?.message || `OpenAI request failed (${response.status})`,
        details: json,
      };
    } catch {
      // Continue to text fallback if JSON parsing fails.
    }
  }

  try {
    const text = await response.text();
    return {
      message: `OpenAI request failed (${response.status})`,
      details: text,
    };
  } catch {
    return {
      message: `OpenAI request failed (${response.status})`,
      details: null,
    };
  }
}

export default defineEventHandler(async (event) => {
  const requestId = createRequestId();
  setHeader(event, "x-request-id", requestId);

  const body = await readBody(event);

  // Input validation
  if (typeof body?.question !== "string") {
    throw createError({
      statusCode: 400,
      statusMessage: "Question is required.",
    });
  }

  const question = body.question.trim();

  if (!question) {
    throw createError({
      statusCode: 400,
      statusMessage: "Question must not be empty.",
    });
  }

  if (question.length > 200) {
    throw createError({
      statusCode: 400,
      statusMessage: "Question must be 200 characters or fewer.",
    });
  }

  const config = useRuntimeConfig();
  const apiKey = config.openaiApiKey;

  // Fallback mock mode – no API key configured
  if (!apiKey) {
    console.log(
      `[query][${requestId}] No API key found - returning mock response.`,
    );
    return {
      sql: MOCK_SQL,
      result: MOCK_RESULT,
      mode: "mock",
    };
  }

  // AI mode
  try {
    const response = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: "gpt-4o-mini",
        messages: [
          {
            role: "system",
            content:
              "You are a SQL generator. Return only valid SQL. " +
              "No explanations, no markdown, no comments. " +
              "Use this schema: products(id, name, price).",
          },
          {
            role: "user",
            content: question,
          },
        ],
      }),
    });

    if (!response.ok) {
      const errorPayload = await readOpenAiErrorPayload(response);
      console.error(
        `[query][${requestId}] OpenAI error response:`,
        errorPayload.details,
      );
      throw new Error(errorPayload.message);
    }

    const data = await response.json();
    console.log(
      `[query][${requestId}] OpenAI response:`,
      JSON.stringify(data, null, 2),
    );

    const rawContent = data.choices?.[0]?.message?.content ?? "";
    const extractedSql = extractSql(rawContent);
    const sql = extractedSql || MOCK_SQL;

    return {
      sql,
      result: [],
      mode: "ai",
    };
  } catch (err) {
    console.error(`[query][${requestId}] OpenAI request failed:`, err);
    return {
      sql: MOCK_SQL,
      result: MOCK_RESULT,
      mode: "fallback-error",
    };
  }
});
