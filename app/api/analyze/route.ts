import { GoogleGenAI } from "@google/genai";
import { NextResponse } from "next/server";

export const runtime = "nodejs";

export async function POST(request: Request) {
  if (!process.env.GEMINI_API_KEY) {
    return NextResponse.json(
      { error: "The app is missing its Gemini API key. Add GEMINI_API_KEY to .env.local and restart the server." },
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
    const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
    const response = await ai.models.generateContent({
      model: process.env.GEMINI_MODEL || "gemini-2.5-flash",
      contents: `Create accurate, concise meeting notes from the transcript below. Do not invent details. Return JSON with exactly these keys: summary (string, 2-4 sentences), decisions (array of strings), actionItems (array of objects with task, owner, dueDate strings). Use "Not specified" for an unknown owner or due date. Use empty arrays if there are no decisions or action items.\n\nTRANSCRIPT:\n${transcript}`,
      config: {
        responseMimeType: "application/json",
      },
    });

    const content = response.text;
    if (!content) {
      return NextResponse.json({ error: "The AI returned an empty response. Please try again." }, { status: 502 });
    }

    const notes: unknown = JSON.parse(content);
    if (!notes || typeof notes !== "object" || !("summary" in notes) || !("decisions" in notes) || !("actionItems" in notes)) {
      return NextResponse.json({ error: "The AI returned notes in an unexpected format. Please try again." }, { status: 502 });
    }
    return NextResponse.json({ notes });
  } catch (error) {
    console.error("Meeting transcript analysis failed:", error);
    return NextResponse.json(
      { error: "We couldn't analyze the transcript. Check your Gemini API key and account usage, then try again." },
      { status: 502 },
    );
  }
}
