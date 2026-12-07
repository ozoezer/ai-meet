"use client";

import { FormEvent, useState } from "react";

type MeetingNotes = {
  summary: string;
  decisions: string[];
  actionItems: { task: string; owner: string; dueDate: string }[];
};

const exampleTranscript = `Maya: Thanks for joining. We need to decide how to launch the new dashboard.\nLeo: I suggest a small beta with ten customers next Friday.\nMaya: Sounds good. I'll prepare the customer list by Wednesday.\nPriya: I can finish the onboarding guide by Thursday.\nLeo: I'll check the dashboard bugs and share a status update tomorrow.\nMaya: Great. We agreed: beta starts next Friday with ten customers.`;

export default function Home() {
  const [transcript, setTranscript] = useState("");
  const [notes, setNotes] = useState<MeetingNotes | null>(null);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setNotes(null);
    setIsLoading(true);

    try {
      const response = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ transcript }),
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error ?? "Something went wrong. Please try again.");
      }

      setNotes(data.notes);
    } catch (caughtError) {
      setError(caughtError instanceof Error ? caughtError.message : "Unable to analyze this transcript.");
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <main className="page-shell">
      <header className="topbar">
        <a className="brand" href="#top" aria-label="MeetMind home">
          <span className="brand-icon">M</span>
          <span>meetmind</span>
        </a>
        <span className="topbar-note">Your meetings, made clearer</span>
      </header>

      <section className="hero" id="top">
        <div className="eyebrow"><span className="status-dot" /> AI MEETING ASSISTANT</div>
        <h1>Good meetings deserve<br /><span>great notes.</span></h1>
        <p>Paste a transcript and get the important things—without having to read it all again.</p>
      </section>

      <section className="workspace" aria-label="Meeting transcript analyzer">
        <form className="transcript-card" onSubmit={handleSubmit}>
          <div className="card-heading">
            <div>
              <span className="step-label">STEP 01</span>
              <h2>Your transcript</h2>
            </div>
            <button className="sample-button" type="button" onClick={() => setTranscript(exampleTranscript)}>
              Try a sample <span aria-hidden="true">↗</span>
            </button>
          </div>
          <label className="sr-only" htmlFor="transcript">Paste your meeting transcript</label>
          <textarea
            id="transcript"
            value={transcript}
            onChange={(event) => setTranscript(event.target.value)}
            placeholder="Paste your meeting transcript here..."
            maxLength={30000}
            required
          />
          <div className="form-footer">
            <span className="character-count">{transcript.length.toLocaleString()} / 30,000 characters</span>
            <button className="analyze-button" type="submit" disabled={isLoading || transcript.trim().length < 20}>
              {isLoading ? <><span className="spinner" /> Thinking...</> : <>Create meeting notes <span aria-hidden="true">→</span></>}
            </button>
          </div>
          {error && <p className="error-message" role="alert">{error}</p>}
        </form>

        <section className={`results-card${notes ? " has-results" : ""}`} aria-live="polite">
          {!notes && !isLoading ? (
            <div className="empty-state">
              <div className="empty-icon" aria-hidden="true">✳</div>
              <span className="step-label">STEP 02</span>
              <h2>Your notes will appear here</h2>
              <p>We’ll organize the conversation into a summary, decisions, and action items.</p>
            </div>
          ) : isLoading ? (
            <div className="empty-state loading-state"><span className="large-spinner" /><h2>Listening closely...</h2><p>MeetMind is finding the important details.</p></div>
          ) : notes ? (
            <div className="notes-content">
              <div className="notes-header"><span className="step-label">YOUR MEETING NOTES</span><span className="ready-badge">✓ READY</span></div>
              <section className="note-section"><h3><span>✦</span> Summary</h3><p className="summary-text">{notes.summary}</p></section>
              <section className="note-section"><h3><span>◈</span> Decisions</h3>
                {notes.decisions.length ? <ul className="decision-list">{notes.decisions.map((decision, index) => <li key={`${index}-${decision}`}>{decision}</li>)}</ul> : <p className="muted">No explicit decisions identified.</p>}
              </section>
              <section className="note-section"><h3><span>☑</span> Action items <span className="item-count">{notes.actionItems.length}</span></h3>
                {notes.actionItems.length ? <ul className="action-list">{notes.actionItems.map((item, index) => <li key={`${index}-${item.task}`}><span className="checkbox-icon" /><div><p>{item.task}</p><span className="task-meta">{item.owner}{item.dueDate ? ` · ${item.dueDate}` : " · No due date"}</span></div></li>)}</ul> : <p className="muted">No action items identified.</p>}
              </section>
            </div>
          ) : null}
        </section>
      </section>
      <footer className="page-footer"><span>Made for more thoughtful meetings.</span><span>MEETMIND <span className="footer-star">✳</span></span></footer>
    </main>
  );
}
