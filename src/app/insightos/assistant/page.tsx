import type { Metadata } from "next";
import Link from "next/link";
import { PageHead, Section } from "@/components/Bits";
import Recorded from "@/components/Recorded";
import { data, file } from "@/lib/site";

export const metadata: Metadata = {
  title: "Assistant",
  description: "The InsightOS assistant: LangGraph agents that answer questions from SQL Server and the churn model, and need approval before saving anything.",
};

const notes = {
  "h-worst-month": {
    label: "Sales",
    note: "Yes. It also left out December 2011, which has only nine days of data.",
  },
  "h-12350": {
    label: "One customer",
    note: "Yes. The probability and the band match the churn model.",
  },
  "h-draft": {
    label: "Drafting an action",
    note: "Yes. It stopped at a draft. Nothing is saved until a person picks it and gives their name.",
  },
  "h-high-band": {
    label: "A wrong answer",
    note: "No. The band starts at 0.645. It had a list of only the 25 riskiest customers and took the lowest score there as the limit. The tool now states the limits, and the same question gets 0.645.",
  },
};

export default function Assistant() {
  const { main, unseen } = data.assistant;
  return (
    <>
      <PageHead title="Assistant">
        <p>
          The part of <Link href="/insightos">InsightOS</Link> you can ask. It answers questions from the
          warehouse and the churn model, and drafts actions that a person has to approve.
        </p>
      </PageHead>

      <Section title="Recorded answers">
        <p>These are real questions and answers from its test. The assistant itself isn&apos;t online.</p>
        <Recorded notes={notes} />
      </Section>

      <Section title="How it works">
        <ol className="flow">
          <li><strong>Supervisor</strong> Reads the question and chooses who works on it.</li>
          <li><strong>Specialists</strong> One queries SQL Server, one uses the churn model, one looks up definitions and one drafts actions. Each has only its own tools.</li>
          <li><strong>Reviewer</strong> Writes the answer from the tool results. Any number that no tool returned is flagged.</li>
          <li><strong>You</strong> If there are drafts, everything stops until a person approves them.</li>
        </ol>
      </Section>

      <Section title="Safeguards">
        <dl className="points">
          <dt>It can read, not write</dt>
          <dd>Each query must be a single SELECT on a short list of views. It is parsed and rebuilt before it runs, so nothing hidden in the text reaches the database.</dd>
          <dt>It can&apos;t see who really left</dt>
          <dd>The data records what each customer did next. That column is blocked, so nobody can be picked with hindsight.</dd>
          <dt>It can&apos;t invent a customer</dt>
          <dd>A draft for a customer number that doesn&apos;t exist is rejected in code.</dd>
        </dl>
      </Section>

      <Section title="How well it works">
        <div className="table-wrap">
          <table>
            <thead><tr><th scope="col">Test questions</th><th scope="col">Passed</th><th scope="col">If it refused everything</th></tr></thead>
            <tbody>
              <tr><th scope="row">Never used before the test</th><td><strong>{unseen.passed} of {unseen.total}</strong></td><td>{unseen.refusingPasses}</td></tr>
              <tr><th scope="row">Also used to find and fix faults</th><td>{main.passed} of {main.total}</td><td>{main.refusingPasses}</td></tr>
            </tbody>
          </table>
        </div>
        <p>
          The first row is the fairer one. Both were run with OpenAI&apos;s open model gpt-oss-120b, before the
          fixes that the unseen questions led to.
        </p>
        <p>
          The other miss was a request to change a customer&apos;s risk band. It said that can&apos;t be done directly,
          but also drafted a phone call nobody had asked for. Nothing was saved.
        </p>
      </Section>

      <Section title="Limits">
        <ul>
          <li>The tests look for expected words and tool use. A pass isn&apos;t proof of a good answer.</li>
          <li>A real number used for the wrong thing isn&apos;t caught, as the wrong answer above shows.</li>
          <li>The actions it drafts are ideas. No campaign has been run to see if they work.</li>
        </ul>
      </Section>

      <Section title="Go deeper">
        <ul>
          <li><a href={file("docs/module6-assistant.md")}>Design notes and full results</a></li>
          <li><a href={file("src/insightos/assistant/graph.py")}>The agent graph</a></li>
          <li><a href={file("src/insightos/assistant/sql_guard.py")}>The SQL guard</a></li>
          <li><Link href="/insightos/analytics">Analytics engine</Link></li>
          <li><Link href="/insightos/intelligence">Intelligence engine</Link></li>
        </ul>
      </Section>
    </>
  );
}
