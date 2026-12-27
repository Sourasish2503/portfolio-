"use client";

import { useState } from "react";
import data from "@/data/insightos.json";

const { examples } = data.assistant;

/** Real questions and answers from the evaluation, copied by scripts/export_data.py. */
export default function Recorded({ notes }: { notes: Record<string, { label: string; note: string }> }) {
  const [id, setId] = useState(examples[0].id);
  const shown = examples.find((e) => e.id === id)!;
  return (
    <div className="demo recorded">
      <div className="examples" role="group" aria-label="Choose a recorded question">
        {examples.map((e) => (
          <button key={e.id} type="button" aria-pressed={e.id === id} onClick={() => setId(e.id)}>
            {notes[e.id].label}
          </button>
        ))}
      </div>
      <div aria-live="polite">
        <p className="asked">{shown.question}</p>
        <dl className="points">
          <dt>What it did</dt>
          <dd>
            {shown.steps.map((s, i) => (
              <div key={i}>{s.text}{s.sql && <pre tabIndex={0} aria-label="SQL query"><code>{s.sql}</code></pre>}</div>
            ))}
          </dd>
          <dt>What it answered</dt>
          <dd className="answer">{shown.answer}</dd>
          <dt>Was it right?</dt>
          <dd>{notes[shown.id].note}</dd>
        </dl>
      </div>
    </div>
  );
}
