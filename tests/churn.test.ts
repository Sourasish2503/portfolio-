import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { band, change, recentRange, score, type Customer, type Model } from "../src/lib/churn.ts";

const read = (p: string) => JSON.parse(readFileSync(new URL(p, import.meta.url), "utf8"));
const model: Model = read("../src/data/model.json");
const site = read("../src/data/insightos.json");
const rows = read("../public/data/customers.json");
const at = (i: number): Customer => ({
  recency: rows.recency[i], orders: rows.orders[i], spend: rows.spend[i], tenure: rows.tenure[i],
  recentOrders: rows.recentOrders[i], products: rows.products[i], cancelled: rows.cancelled[i], uk: rows.uk[i],
});

test("browser model matches Python for every test customer", () => {
  assert.equal(rows.id.length, site.model.testCustomers);
  let worst = 0;
  rows.pythonProbability.forEach((p: number, i: number) => {
    worst = Math.max(worst, Math.abs(p - score(model, at(i)).probability));
  });
  assert.ok(worst < 2e-5, `largest difference ${worst}`);
});

test("precision and recall from the browser model match the report", () => {
  let flagged = 0, left = 0, both = 0;
  rows.left.forEach((l: number, i: number) => {
    const f = score(model, at(i)).probability >= site.model.threshold;
    flagged += +f; left += l; both += +(f && l === 1);
  });
  assert.equal((both / flagged).toFixed(3), site.model.test.precision.toFixed(3));
  assert.equal((both / left).toFixed(3), site.model.test.recall.toFixed(3));
});

test("reasons add up to the prediction", () => {
  const { probability, reasons } = score(model, at(3));
  const base = model.intercept + model.features.reduce((s, f) => s + f.coef * f.background, 0);
  const total = base + reasons.reduce((s, r) => s + r.effect, 0);
  assert.ok(Math.abs(1 / (1 + Math.exp(-total)) - probability) < 1e-12);
});

test("any slider move leaves a possible customer", () => {
  const values = { recency: [0, 30, 90, 91, 650], orders: [1, 2, 40], tenure: [0, 45, 91, 650], recentOrders: [0, 1, 99] };
  for (let i = 0; i < rows.id.length; i += 25) {
    for (const [key, list] of Object.entries(values)) {
      for (const v of list) {
        const c = change(at(i), { [key]: v });
        assert.ok(c.tenure >= c.recency && c.tenure <= 650);
        if (c.orders === 1) assert.equal(c.tenure, c.recency);
        const [lo, hi] = recentRange(c);
        assert.ok(lo <= hi && c.recentOrders >= lo && c.recentOrders <= hi);
        assert.ok(Number.isFinite(score(model, c).probability));
      }
    }
  }
});

test("risk bands use the published limits", () => {
  const { threshold: h, mediumMin: m } = site.model;
  assert.equal(band(h, h, m), "High");
  assert.equal(band(h - 1e-6, h, m), "Medium");
  assert.equal(band(m - 1e-6, h, m), "Low");
});
