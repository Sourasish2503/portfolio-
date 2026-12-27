import type { Metadata } from "next";
import Link from "next/link";
import { PageHead, Section } from "@/components/Bits";
import { int } from "@/lib/format";
import { data, file } from "@/lib/site";

export const metadata: Metadata = {
  title: "Analytics engine",
  description: "How InsightOS loads a million sales rows into SQL Server and proves the totals are right.",
};

export default function Analytics() {
  const { cleaning: c, controlTotals } = data;
  const buckets: [string, number][] = [
    ["Exact duplicates, removed", c.exact_duplicates_removed],
    ["Cancellations, kept separately", c.cancellation_rows],
    ["Fees and admin lines", c.non_product_rows],
    ["Zero or negative quantity or price", c.bad_quantity_or_price_rows],
    ["Sales", c.sales_rows],
  ];
  return (
    <>
      <PageHead title="Analytics engine">
        <p>The part of <Link href="/insightos">InsightOS</Link> that reports: a SQL Server warehouse whose totals are checked against Python on every load.</p>
      </PageHead>

      <Section title="Where rows go">
        <div className="table-wrap">
          <table>
            <thead><tr><th scope="col">Group</th><th scope="col">Rows</th></tr></thead>
            <tbody>{buckets.map(([n, v]) => <tr key={n}><th scope="row">{n}</th><td>{int(v)}</td></tr>)}</tbody>
            <tfoot><tr><th scope="row">Raw file</th><td>{int(buckets.reduce((s, b) => s + b[1], 0))}</td></tr></tfoot>
          </table>
        </div>
        <p>{int(c.sales_rows_without_customer_id)} sales have no customer ID. They stay in, because leaving them out would understate revenue.</p>
      </Section>

      <Section title="Warehouse">
        <ol className="flow">
          <li><strong>Staging</strong> Everything arrives as text, so a bad value is caught before it reaches a real table.</li>
          <li><strong>Star schema</strong> Sales and cancellations share the same date, customer, product and country tables.</li>
          <li><strong>Checks</strong> {controlTotals.count} totals must equal Python&apos;s, revenue to the penny.</li>
          <li><strong>Views</strong> Reports read from a small set of views, never from the raw tables.</li>
        </ol>
        <p>An automated check builds all of this on SQL Server 2022, runs the load twice, and fails if any row count changes.</p>
      </Section>

      <Section title="What the data showed">
        <dl className="points">
          <dt>A bestseller that sold nothing</dt>
          <dd>One product ranked fourth on gross revenue. Its 80,995-unit order was cancelled minutes later. Gross and net revenue now sit side by side.</dd>
          <dt>A drop that never happened</dt>
          <dd>December 2011 has only nine days of data. Compared with a full December it looks like a 20.8% fall, so incomplete months show no growth figure.</dd>
        </dl>
      </Section>

      <Section title="Problems solved">
        <dl className="points">
          <dt>Codes that differ only by case</dt>
          <dd>170 pairs of product codes, such as 15056BL and 15056bl, would have been merged by SQL Server&apos;s default settings.</dd>
          <dt>Files that load on one system only</dt>
          <dd>UTF-8 bulk loading works on Windows but not Linux. The files are written as UTF-16, which loads on both.</dd>
        </dl>
      </Section>

      <Section title="Still to come">
        <p>
          The Power BI dashboard isn&apos;t built yet. Its <a href={file("docs/powerbi/model-spec.md")}>model design</a> and{" "}
          <a href={file("docs/powerbi/measures.md")}>measures</a> are written, and will be tested when it is.
        </p>
      </Section>

      <Section title="Go deeper">
        <ul>
          <li><a href="https://github.com/Sourasish2503/InsightOS/tree/main/sql">SQL scripts</a></li>
          <li><a href={file("docs/module3-sql-powerbi.md")}>Design notes and check results</a></li>
          <li><Link href="/insightos/intelligence">Intelligence engine</Link></li>
          <li><Link href="/insightos/assistant">Assistant</Link></li>
        </ul>
      </Section>
    </>
  );
}
