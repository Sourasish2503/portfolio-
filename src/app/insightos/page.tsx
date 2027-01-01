import type { Metadata } from "next";
import Link from "next/link";
import { PageHead, Results, Section } from "@/components/Bits";
import { int, pct } from "@/lib/format";
import { data, file, REPO } from "@/lib/site";

export const metadata: Metadata = {
  title: "InsightOS",
  description: "Case study: an e-commerce analytics and churn platform, from raw sales rows to a tested prediction API and an assistant.",
};

export default function InsightOS() {
  const { cleaning, model, controlTotals } = data;
  return (
    <>
      <PageHead title="InsightOS">
        <p>An analytics and churn platform for an online shop. It goes from raw sales rows to a warehouse, a model, a Power BI report, an API and an assistant, with checks at each step.</p>
        <p><a href={REPO}>Code on GitHub</a></p>
      </PageHead>

      <Section title="The problem">
        <p>
          Online shops rarely learn that a customer has left, because nobody cancels anything. The orders
          just stop. InsightOS answers two questions: what is the shop earning and from whom, and which
          customers probably won&apos;t order in the next 90 days?
        </p>
      </Section>

      <Section title="The data">
        <p>
          <a href="https://doi.org/10.24432/C5CG6D">UCI Online Retail II</a> holds {int(cleaning.rows_in)} rows from a UK online shop, December 2009 to
          December 2011. After cleaning, {int(cleaning.sales_rows)} are sales, from {int(cleaning.sales_customers)} known
          customers.
        </p>
        <p>
          It has no column saying who left, so I defined it: no order in the 90 days after a chosen date.
          It also has no costs or marketing spend, so InsightOS makes no claims about profit or campaigns.
        </p>
      </Section>

      <Section title="How it works">
        <ol className="flow">
          <li><strong>Clean</strong> Each row lands in exactly one group, and the counts must add up.</li>
          <li><strong>Describe</strong> Sales become one row per customer, using only what was known on that date.</li>
          <li><strong>Store</strong> SQL Server holds a star schema. {controlTotals.count} totals must match Python or the load fails.</li>
          <li><strong>Predict</strong> A churn model, customer segments and a revenue forecast.</li>
          <li><strong>Serve</strong> An API returns the risk and the reasons. Drift checks compare new customers with old ones.</li>
          <li><strong>Ask</strong> An assistant answers questions from all of this, and drafts actions for a person to approve.</li>
        </ol>
        <ul className="rows">
          <li><Link href="/insightos/intelligence"><strong>Intelligence engine</strong><span>Churn model, segments, forecast, drift</span></Link></li>
          <li><Link href="/insightos/analytics"><strong>Analytics engine</strong><span>SQL Server design, Power BI report, findings</span></Link></li>
          <li><Link href="/insightos/assistant"><strong>Assistant</strong><span>LangGraph agents, safeguards, recorded answers</span></Link></li>
        </ul>
      </Section>

      <Section title="Result">
        <Results />
        <p>
          The gain over the simple rule is modest. What the model adds is a ranked list, so a shop that can
          only contact 100 people knows which 100, and a reason for each one.
        </p>
      </Section>

      <Section title="Decisions">
        <dl className="points">
          <dt>Test on the future, not a random sample</dt>
          <dd>The model trains on four earlier dates and is tested once on the last. A random split would let it learn from later sales.</dd>
          <dt>Prefer the model I can explain</dt>
          <dd>Logistic regression beat random forest on earlier dates, {model.backtest.logistic_regression.toFixed(3)} against {model.backtest.random_forest.toFixed(3)} mean PR-AUC. It is also small enough to run on this site.</dd>
          <dt>Compare with a rule anyone could use</dt>
          <dd>Every model number sits beside &ldquo;no order in 90 days&rdquo;. Without that, {pct(model.test.recall)} recall would sound better than it is.</dd>
          <dt>Fail loudly</dt>
          <dd>The database load and the API both stop with an error when something doesn&apos;t match.</dd>
        </dl>
      </Section>

      <Section title="Limits">
        <ul>
          <li>There is one test period and two years of data from one shop.</li>
          <li>The scores say who is likely to leave. They don&apos;t show that contacting someone would keep them.</li>
          <li>An order cancelled later still counts towards a customer&apos;s history, which makes a few look more valuable than they are.</li>
        </ul>
      </Section>

      <Section title="Status">
        <dl className="status">
          <dt>Finished</dt><dd>Cleaning, churn model, segments, forecast, SQL Server, Power BI report, API, drift checks, assistant</dd>
          <dt>Next</dt><dd>Putting the API online</dd>
        </dl>
        <p>
          I built it with AI coding tools, one module at a time, reviewing and merging each as a pull
          request. The <a href={file("models/model_card.md")}>model card</a> and{" "}
          <a href={file("docs/data-contract.md")}>data contract</a> have the full details.
        </p>
      </Section>
    </>
  );
}
