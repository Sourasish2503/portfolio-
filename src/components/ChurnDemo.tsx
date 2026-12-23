"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import modelJson from "@/data/model.json";
import data from "@/data/insightos.json";
import { band, change, MAX_DAYS, recentRange, score, WINDOW, type Customer, type Model } from "@/lib/churn";
import { count, days, int, pct, pounds } from "@/lib/format";

const model = modelJson as Model;
const HIGH = data.model.threshold;
const MEDIUM = data.model.mediumMin;

type Known = { id: number; left: boolean };
type Shown = { customer: Customer; known: Known | null };
type Points = Record<
  "id" | "recency" | "orders" | "spend" | "tenure" | "recentOrders" | "products" | "cancelled" | "uk" | "left",
  number[]
>;

// Three real test customers. The third is there because the model got it wrong.
const examples: { label: string; shown: Shown }[] = [
  {
    label: "Regular buyer",
    shown: {
      known: { id: 12395, left: false },
      customer: { recency: 21.362, orders: 11, spend: 3233.11, tenure: 511.572, recentOrders: 2, products: 121, cancelled: 2, uk: 0 },
    },
  },
  {
    label: "Gone quiet",
    shown: {
      known: { id: 17246, left: true },
      customer: { recency: 455.475, orders: 2, spend: 38.92, tenure: 647.26, recentOrders: 0, products: 6, cancelled: 0, uk: 1 },
    },
  },
  {
    label: "A wrong guess",
    shown: {
      known: { id: 12349, left: false },
      customer: { recency: 316.651, orders: 2, spend: 2221.14, tenure: 498.444, recentOrders: 0, products: 89, cancelled: 1, uk: 0 },
    },
  },
];

/** Whole numbers up to 20, then steps of about 6%, so every key press changes the value. */
function steps(min: number, max: number): number[] {
  const out: number[] = [];
  for (let v = min; v < max; v = v < 20 ? v + 1 : Math.round(v * 1.06)) out.push(v);
  return [...out, max];
}
const scales = {
  orders: steps(1, 284),
  spend: steps(2, 456780),
  products: steps(1, 2178),
  cancelled: steps(0, 91),
};
const nearest = (list: number[], v: number) =>
  list.reduce((best, x, i) => (Math.abs(x - v) < Math.abs(list[best] - v) ? i : best), 0);

function reasonText(name: string, c: Customer): string {
  switch (name) {
    case "recency_days": return `Last order ${days(c.recency)} ago`;
    case "frequency": return `${count(c.orders, "order")} in total`;
    case "monetary_total": return `${pounds(c.spend)} spent in total`;
    case "tenure_days": return `First order ${days(c.tenure)} ago`;
    case "avg_days_between_orders":
      return c.orders > 1 ? `About ${days((c.tenure - c.recency) / (c.orders - 1))} between orders` : "No repeat order yet";
    case "orders_last_90d": return `${c.recentOrders ? count(c.recentOrders, "order") : "No orders"} in the last 90 days`;
    case "n_products": return `${count(c.products, "different product")} bought`;
    case "n_cancelled_invoices": return `${c.cancelled ? count(c.cancelled, "order") : "No orders"} cancelled`;
    default: return c.uk ? "Based in the UK" : "Based outside the UK";
  }
}

function Slider(props: {
  label: string; value: string; min: number; max: number; at: number; hint?: string; onMove: (n: number) => void;
}) {
  const fixed = props.min === props.max;
  return (
    <label className="slider">
      <span className="slider-label">{props.label}</span>
      <output>{props.value}</output>
      <input
        type="range" min={props.min} max={fixed ? props.min + 1 : props.max} step={1} value={props.at}
        disabled={fixed} aria-valuetext={props.value} aria-label={props.label}
        style={{ "--fill": `${fixed ? 0 : ((props.at - props.min) / (props.max - props.min)) * 100}%` } as React.CSSProperties}
        onChange={(e) => props.onMove(Number(e.target.value))}
      />
      {props.hint && <small>{props.hint}</small>}
    </label>
  );
}

export default function ChurnDemo() {
  const [{ customer: c, known }, setShown] = useState<Shown>(examples[0].shown);
  const [points, setPoints] = useState<Points | null>(null);
  const [failed, setFailed] = useState(false);
  const { probability, reasons } = useMemo(() => score(model, c), [c]);

  useEffect(() => {
    fetch("/data/customers.json")
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
      .then(setPoints)
      .catch(() => setFailed(true));
  }, []);

  const move = (part: Partial<Customer>) => setShown({ customer: change(c, part), known: null });
  const pick = (i: number) => {
    if (!points) return;
    const p = points;
    setShown({
      known: { id: p.id[i], left: p.left[i] === 1 },
      customer: {
        recency: p.recency[i], orders: p.orders[i], spend: p.spend[i], tenure: p.tenure[i],
        recentOrders: p.recentOrders[i], products: p.products[i], cancelled: p.cancelled[i], uk: p.uk[i],
      },
    });
  };

  const level = band(probability, HIGH, MEDIUM);
  const [lo, hi] = recentRange(c);
  const strongest = Math.max(...reasons.map((r) => Math.abs(r.effect)));
  const right = known && known.left === probability >= HIGH;

  return (
    <div className="demo">
      <div className="demo-top">
        <p className="verdict" aria-live="polite">
          <strong>{pct(probability)}</strong> chance this customer stops buying
          <span className="verdict-note">
            {level} risk.{" "}
            {known
              ? `Customer ${known.id} ${known.left ? "placed no order" : "did order again"} in the next 90 days, so the model was ${right ? "right" : "wrong"}.`
              : "This is a customer you made up."}
          </span>
        </p>
        <div className="examples" role="group" aria-label="Load a real customer">
          {examples.map((e) => (
            <button key={e.label} type="button" aria-pressed={known?.id === e.shown.known!.id} onClick={() => setShown(e.shown)}>
              {e.label}
            </button>
          ))}
          <button type="button" disabled={!points} onClick={() => points && pick(Math.floor(Math.random() * points.id.length))}>
            Surprise me
          </button>
        </div>
      </div>

      <div className="demo-body">
        <Chart points={points} failed={failed} recency={c.recency} probability={probability} onPick={pick} />

        <div className="controls">
          <Slider label="Last order" value={`${days(c.recency)} ago`} min={0} max={MAX_DAYS} at={Math.round(c.recency)} onMove={(n) => move({ recency: n })} />
          <Slider label="Orders in total" value={int(c.orders)} min={0} max={scales.orders.length - 1} at={nearest(scales.orders, c.orders)} onMove={(n) => move({ orders: scales.orders[n] })} />
          <Slider label="Total spent" value={pounds(c.spend)} min={0} max={scales.spend.length - 1} at={nearest(scales.spend, c.spend)} onMove={(n) => move({ spend: scales.spend[n] })} />

          <details>
            <summary>Five more inputs</summary>
            <Slider label="First order" value={`${days(c.tenure)} ago`} min={0} max={MAX_DAYS} at={Math.round(c.tenure)} onMove={(n) => move({ tenure: n })} />
            <Slider
              label="Orders in the last 90 days" value={int(c.recentOrders)} min={lo} max={hi} at={c.recentOrders}
              hint={c.recency > WINDOW ? "Zero, because the last order is older than that." : c.tenure <= WINDOW ? "Every order so far is this recent." : undefined}
              onMove={(n) => move({ recentOrders: n })}
            />
            <Slider label="Different products" value={int(c.products)} min={0} max={scales.products.length - 1} at={nearest(scales.products, c.products)} onMove={(n) => move({ products: scales.products[n] })} />
            <Slider label="Cancelled orders" value={int(c.cancelled)} min={0} max={scales.cancelled.length - 1} at={nearest(scales.cancelled, c.cancelled)} onMove={(n) => move({ cancelled: scales.cancelled[n] })} />
            <label className="check">
              <input type="checkbox" checked={c.uk === 1} onChange={(e) => move({ uk: e.target.checked ? 1 : 0 })} /> Based in the UK
            </label>
          </details>

          <div className="reasons">
            <h2>Main reasons</h2>
            <ul>
              {reasons.slice(0, 4).map((r) => (
                <li key={r.name}>
                  <span>{reasonText(r.name, c)}</span>
                  <span className="effect">{r.effect > 0 ? "raises risk" : "lowers risk"}</span>
                  <span className="push" aria-hidden="true">
                    <i className={r.effect > 0 ? "up" : "down"} style={{ width: `${(Math.abs(r.effect) / strongest) * 50}%` }} />
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}

const PAD = { left: 40, right: 10, top: 10, bottom: 30 };

function Chart(props: {
  points: Points | null; failed: boolean; recency: number; probability: number; onPick: (i: number) => void;
}) {
  const { points } = props;
  const canvas = useRef<HTMLCanvasElement>(null);
  const [size, setSize] = useState({ w: 0, h: 0 });
  const [dark, setDark] = useState(false);
  const [hover, setHover] = useState<number | null>(null);

  const risk = useMemo(
    () =>
      points &&
      points.id.map((_, i) =>
        score(model, {
          recency: points.recency[i], orders: points.orders[i], spend: points.spend[i], tenure: points.tenure[i],
          recentOrders: points.recentOrders[i], products: points.products[i], cancelled: points.cancelled[i], uk: points.uk[i],
        }).probability,
      ),
    [points],
  );

  const x = (d: number) => PAD.left + (d / MAX_DAYS) * (size.w - PAD.left - PAD.right);
  const y = (p: number) => PAD.top + (1 - p) * (size.h - PAD.top - PAD.bottom);

  useEffect(() => {
    const el = canvas.current!;
    const watch = new ResizeObserver(() => setSize({ w: el.clientWidth, h: el.clientHeight }));
    watch.observe(el);
    const scheme = matchMedia("(prefers-color-scheme: dark)");
    const onScheme = () => setDark(scheme.matches);
    onScheme();
    scheme.addEventListener("change", onScheme);
    return () => { watch.disconnect(); scheme.removeEventListener("change", onScheme); };
  }, []);

  useEffect(() => {
    const el = canvas.current!;
    if (!size.w) return;
    const ratio = window.devicePixelRatio || 1;
    el.width = size.w * ratio;
    el.height = size.h * ratio;
    const g = el.getContext("2d")!;
    g.scale(ratio, ratio);
    const css = getComputedStyle(el);
    const colour = (name: string) => css.getPropertyValue(name).trim();

    if (points && risk) {
      const left = colour("--left"), stayed = colour("--stayed");
      g.globalAlpha = dark ? 0.6 : 0.5;
      const radius = size.w < 500 ? 1.5 : 2;
      for (let i = 0; i < risk.length; i++) {
        g.fillStyle = points.left[i] === 1 ? left : stayed;
        g.beginPath();
        g.arc(x(points.recency[i]), y(risk[i]), radius, 0, 7);
        g.fill();
      }
      g.globalAlpha = 1;
    }

    g.font = `12px ${css.fontFamily}`;
    g.fillStyle = colour("--quiet");
    g.strokeStyle = colour("--line");
    g.textAlign = "right";
    g.textBaseline = "middle";
    for (const p of [0, 0.5, 1]) g.fillText(pct(p), PAD.left - 8, y(p) + (p === 1 ? 4 : p === 0 ? -4 : 0));
    g.beginPath();
    g.moveTo(PAD.left, y(0)); g.lineTo(size.w - PAD.right, y(0));
    g.stroke();
    g.textBaseline = "alphabetic";
    g.textAlign = "center";
    for (const d of [0, 200, 400, 600]) g.fillText(d ? int(d) : "0 days", x(d) + (d ? 0 : 14), size.h - 8);

    // The line that decides who gets flagged.
    g.strokeStyle = colour("--ink");
    g.setLineDash([2, 4]);
    g.beginPath();
    g.moveTo(PAD.left, y(HIGH)); g.lineTo(size.w - PAD.right, y(HIGH));
    g.stroke();
    g.setLineDash([]);
    g.textAlign = "right";
    g.fillStyle = colour("--ink");
    const note = `Flagged above ${pct(HIGH)}`;
    g.strokeStyle = colour("--raise");
    g.lineWidth = 4;
    g.lineJoin = "round";
    g.strokeText(note, size.w - PAD.right, y(HIGH) + 16);
    g.fillText(note, size.w - PAD.right, y(HIGH) + 16);
  }, [points, risk, size, dark]);

  const near = (e: React.PointerEvent | React.MouseEvent): number | null => {
    if (!points || !risk) return null;
    const box = canvas.current!.getBoundingClientRect();
    const px = e.clientX - box.left, py = e.clientY - box.top;
    let best = -1, bestD = 24 ** 2;
    for (let i = 0; i < risk.length; i++) {
      const d = (x(points.recency[i]) - px) ** 2 + (y(risk[i]) - py) ** 2;
      if (d < bestD) { bestD = d; best = i; }
    }
    return best < 0 ? null : best;
  };

  const markX = x(props.recency), markY = y(props.probability);
  const tip = hover !== null && points && risk ? { px: x(points.recency[hover]), py: y(risk[hover]) } : null;

  return (
    <figure className="chart">
      <div className="plot">
        <canvas
          ref={canvas}
          role="img"
          aria-label={`Each dot is one of ${int(data.model.testCustomers)} customers, placed by days since the last order and the predicted risk. Risk rises the longer a customer has been quiet.`}
          onPointerMove={(e) => e.pointerType === "mouse" && setHover(near(e))}
          onPointerLeave={() => setHover(null)}
          onClick={(e) => { const i = near(e); if (i !== null) props.onPick(i); }}
          style={{ cursor: hover !== null ? "pointer" : "default" }}
        />
        {size.w > 0 && <span className="marker" style={{ transform: `translate(${markX}px, ${markY}px)` }} aria-hidden="true" />}
        {tip && size.w > 480 && points && risk && (
          <span className="tip" style={{ left: tip.px, top: tip.py, transform: `translate(${tip.px > size.w / 2 ? "calc(-100% - 12px)" : "12px"}, -50%)` }}>
            Customer {points.id[hover!]}: {pct(risk[hover!])} risk, {points.left[hover!] ? "left" : "bought again"}
          </span>
        )}
        {props.failed && <p className="plot-note">The other customers didn&apos;t load. Reload the page to try again. The sliders still work.</p>}
      </div>
      <figcaption>
        <span className="key"><i className="dot stayed" /> Bought again</span>
        <span className="key"><i className="dot left" /> Left</span>
        <span>Higher is riskier. Further right is longer since the last order. Tap a dot to load that customer.</span>
      </figcaption>
    </figure>
  );
}
