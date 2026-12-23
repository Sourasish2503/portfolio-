import type { ReactNode } from "react";
import Link from "next/link";
import { int, pct } from "@/lib/format";
import { roles } from "@/lib/roles";
import { data } from "@/lib/site";

/** Heading in the left column, content in the right. The one layout every page uses. */
export function Section({ title, id, children }: { title: string; id?: string; children: ReactNode }) {
  return (
    <section className="section" id={id}>
      <h2>{title}</h2>
      <div className="section-body">{children}</div>
    </section>
  );
}

export function PageHead({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <header className="page-head">
      <h1>{title}</h1>
      {children && <div className="lead">{children}</div>}
    </header>
  );
}

export function RoleList({ except }: { except?: string }) {
  return (
    <ul className="rows">
      {roles.filter((r) => r.slug !== except).map((r) => (
        <li key={r.slug}>
          <Link href={`/roles/${r.slug}`}>
            <strong>{r.title}</strong>
            <span>{r.summary}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

/** Horizontal bars with the value written beside each one. */
export function Bars({ items, max, label }: {
  label: string; max: number; items: { name: string; note?: string; value: number; text: string; tone?: "left" | "stayed" | "plain" }[];
}) {
  return (
    <figure className="bars">
      <figcaption>{label}</figcaption>
      <ul>
        {items.map((b) => (
          <li key={b.name}>
            <span className="bar-name">{b.name}{b.note && <small>{b.note}</small>}</span>
            <span className="bar-track" aria-hidden="true"><i className={b.tone ?? "plain"} style={{ width: `${(b.value / max) * 100}%` }} /></span>
            <span className="bar-value">{b.text}</span>
          </li>
        ))}
      </ul>
    </figure>
  );
}

/** The model beside the simple rule, on the same test customers. */
export function Results() {
  const { test, rule } = data.model;
  const rows = [
    ["Of those flagged, how many left", test.precision, rule.precision],
    ["Of those who left, how many were flagged", test.recall, rule.recall],
  ] as const;
  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr><th scope="col">On {int(data.model.testCustomers)} test customers</th><th scope="col">Model</th><th scope="col">Simple rule</th></tr>
        </thead>
        <tbody>
          {rows.map(([name, a, b]) => (
            <tr key={name}><th scope="row">{name}</th><td><strong>{pct(a, 1)}</strong></td><td>{pct(b, 1)}</td></tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
