export async function POST(req) {
  try {
    const body = await req.json();

    const response = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": process.env.ANTHROPIC_API_KEY,
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify({
        model: "claude-sonnet-4-20250514",
        max_tokens: 8000,
        messages: body.messages,
      }),
    });

    const data = await response.json();

    const blueprint =
      data?.content?.[0]?.text || "";

    return Response.json({ blueprint });
  } catch (err) {
    return Response.json(
      { error: "Blueprint generation failed" },
      { status: 500 }
    );
  }
}
