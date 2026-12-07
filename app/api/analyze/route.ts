import OpenAI from "openai";
import { NextResponse } from "next/server";

export const runtime = "nodejs";

export async function POST(request: Request) {
  if (!process.env.OPENAI_API_KEY) {
    return NextResponse.json(
      { error: "The app is missing its OpenAI API key. Add OPENAI_API_KEY to .env.local and restart the server." },
      { status: 500 },
    );
  }

  let transcript: unknown;
  try {
    ({ transcript } = await request.json());
  } catch {
    return NextResponse.json({ error: "Please send a valid transcript." }, { status: 400 });
  }

  if (typeof transcript !== "string" || transcript.trim().length < 20) {
    return NextResponse.json({ error: "Please enter a transcript with at least 20 characters." }, { status: 400 });
  }
  if (transcript.length > 30000) {
    return NextResponse.json({ error: "The transcript is too long. Please keep it under 30,000 characters." }, { status: 400 });
  }

  try {
    const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
    const completion = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      response_format: { type: "json_object" },
      messages: [
        {
          role: "system",
          content: "You create accurate, concise meeting notes from transcripts. Return a JSON object with exactly these keys: summary (string, 2-4 sentences), decisions (array of strings), actionItems (array of objects with task, owner, dueDate strings). Do not invent details. Use 'Not specified' for an unknown owner or due date. If there are no decisions or action items, return empty arrays.",
        },
        { role: "user", content: `Create notes from this transcript:\n\n${transcript}` },
      ],
    });

    const content = completion.choices[0]?.message.content;
    if (!content) {
      return NextResponse.json({ error: "The AI returned an empty response. Please try again." }, { status: 502 });
    }

    const notes = JSON.parse(content);
    return NextResponse.json({ notes });
  } catch (error) {
    console.error("Meeting transcript analysis failed:", error);
    return NextResponse.json(
      { error: "We couldn't analyze the transcript. Check your API key and account usage, then try again." },
      { status: 502 },
    );
  }
}
