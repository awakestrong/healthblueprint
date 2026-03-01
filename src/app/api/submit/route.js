export async function POST(req) {
  const data = await req.json();
  const markdown = data.markdown;

  console.log("Received markdown:", markdown);

  return Response.json({ success: true });
}
