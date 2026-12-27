import type { Metadata } from "next";
import Link from "next/link";
import { Bars, PageHead, Results, Section } from "@/components/Bits";
import { int, pct, pounds } from "@/lib/format";
import { data, file } from "@/lib/site";

export const metadata: Metadata = {
  title: "Intelligence engine",
  description: "The InsightOS churn model, customer segments, revenue forecast and drift checks.",
};

const tidy = (n: number) => (n < 10 ? n.toFixed(1) : int(n));

export default function Intelligence() {
  const { model, segments, forecast, drift } = data;
  return (
    <>
      <PageHead title="Intelligence engine">
        <p>The part of <Link href="/insightos">InsightOS</Link> that predicts: who will leave, what kinds of customers there are, and what next month&apos;s revenue might be.</p>
      </PageHead>

      <Section title="Churn model">
        <Results />
        <p>
          The model&apos;s cut-off point was set, on an earlier date, to catch as many leavers as the simple rule does.
          That makes the comparison fair: about the same leavers caught, with fewer wasted calls.
        </p>
        <p>
          Two of the eleven inputs were removed because they repeated others. The results on earlier dates
          stayed the same, and each remaining weight became readable. <Link href="/">Try the model on the home page.</Link>
        </p>
      </Section>

      <Section title="Segments">
        <p>Customers are grouped by how recently, how often and how much they buy. The groups were made without looking at who left.</p>
        <Bars
          label="Share of each group that left in the next 90 days"
          max={1}
          items={segments.map((s) => ({
            name: s.name,
            note: `${int(s.customers)} customers, averaging ${tidy(s.orders)} orders and ${pounds(s.spend)}`,
            value: s.churn,
            text: pct(s.churn),
            tone: "left" as const,
          }))}
        />
        <p>The boundaries between groups are soft, so they work as a guide for planning and not as fixed types.</p>
      </Section>

      <Section title="Forecast">
        <p>Three methods forecast monthly revenue from seven different starting months. The simplest one won.</p>
        <Bars
          label="Average error, lower is better"
          max={20}
          items={[
            { name: "Same month last year", value: forecast.seasonal_naive, text: `${forecast.seasonal_naive.toFixed(1)}%` },
            { name: "Last year, adjusted for growth", value: forecast.seasonal_naive_growth, text: `${forecast.seasonal_naive_growth.toFixed(1)}%` },
            { name: "ARIMA", value: forecast.arima_1_0_0, text: `${forecast.arima_1_0_0.toFixed(1)}%` },
          ]}
        />
        <p>With two years of data, a model sees each season only once or twice. ARIMA missed the autumn peak badly.</p>
      </Section>

      <Section title="Drift">
        <p>
          A model gets less reliable when customers change. The monitor compares the latest customers with
          those in training and raises an alert at {drift.thresholds.psi_alert} on a standard measure, PSI.
        </p>
        <p>
          It has raised one: time since the last order scores {drift.recency.psi.toFixed(3)}. Half of the
          training customers had ordered within {Math.round(drift.recency.reference_median)} days. In the latest group
          that is {Math.round(drift.recency.current_median)} days. Much of the shift comes from how the data is
          built, because old customers are never removed. The {int(model.testCustomers)}-customer test above was
          measured with the shift present.
        </p>
      </Section>

      <Section title="Go deeper">
        <ul>
          <li><a href={file("models/model_card.md")}>Model card</a></li>
          <li><a href={file("docs/module2-ml-engine.md")}>How the models were chosen</a></li>
          <li><a href={file("docs/module5-drift.md")}>Drift checks</a></li>
          <li><Link href="/insightos/analytics">Analytics engine</Link></li>
          <li><Link href="/insightos/assistant">Assistant</Link></li>
        </ul>
      </Section>
    </>
  );
}
