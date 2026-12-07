# MeetMind — AI Meeting Assistant

A beginner-friendly project that turns a pasted meeting transcript into a summary, decisions, and action items using Google's Gemini API.

## What this first version does

- Accepts a transcript in the browser.
- Sends it to a Next.js server route.
- Calls Gemini from the server (the API key is never sent to the browser).
- Displays structured meeting notes.

Meetings are **not saved yet**. We will add Supabase and meeting history as a later learning step.

## Run it on your computer

### 1. Install Node.js

Install the current Node.js LTS version from [nodejs.org](https://nodejs.org/). Node.js lets your computer run JavaScript tools outside the browser.

### 2. Get the project

Clone this repository, then open its folder in your terminal:

```bash
git clone https://github.com/ozoezer/ai-meet.git
cd ai-meet
```

### 3. Install dependencies

```bash
npm install
```

`npm install` reads `package.json` and downloads the frameworks and tools the project needs.

### 4. Add your Gemini API key

Create a Gemini API key in Google AI Studio. API usage may be subject to account limits or charges; check the current terms for your account.

Create a file named `.env.local` in the project root (next to `package.json`) and put this in it:

```env
GEMINI_API_KEY=your_gemini_api_key_here
GEMINI_MODEL=gemini-2.5-flash
```

Replace the placeholder with your real key. Never share the key, put it in `app/page.tsx`, add a `NEXT_PUBLIC_` prefix, or commit `.env.local` to GitHub. The `.gitignore` file helps keep it out of commits.

If you already created `.env.local` for OpenAI, replace the `OPENAI_API_KEY=...` line with `GEMINI_API_KEY=...`. Restart the development server after changing environment variables.

### 5. Start the development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). The server runs in your terminal; stop it with `Ctrl+C`.

## A few JavaScript ideas in this app

- **A component** is a JavaScript function that returns the UI. `Home` in `app/page.tsx` is the main page component.
- **State** is information the page remembers. `useState` keeps the transcript and generated notes up to date.
- **An event handler** is a function that runs after an action. `handleSubmit` runs when you submit the form.
- **`fetch`** sends an HTTP request from the page to our server endpoint.
- **The API route** in `app/api/analyze/route.ts` runs on the server. It validates the transcript and uses the secret Gemini key there.
- **TypeScript types** describe what a value should look like, helping catch mistakes while coding.

## Project map

```text
app/
  api/analyze/route.ts  Server endpoint that calls Gemini
  globals.css           Visual styles
  layout.tsx            Shared page shell and browser metadata
  page.tsx              Interactive meeting assistant page
.env.example            Safe example of the required environment variables

```

## Next learning steps

1. Run the app and experiment with the sample transcript.
2. Read `app/page.tsx` from top to bottom and identify the state variables and submit handler.
3. Add transcript file upload.
4. Add Supabase to save meetings and build a history page.
5. Deploy the app and configure environment variables securely.
