// The InsightOS churn model, applied in the browser.
// A logistic regression is a weighted sum, so the saved scikit-learn pipeline can
// be reproduced exactly from its numbers: log some inputs, scale, add up, squash.
// tests/churn.test.ts checks the result against Python for every test customer.

export type Model = {
  intercept: number;
  features: {
    name: string;
    log: boolean;
    median: number;
    mean: number;
    scale: number;
    coef: number;
    background: number;
  }[];
};

export type Customer = {
  recency: number; // days since the last order
  orders: number;
  spend: number;
  tenure: number; // days since the first order
  recentOrders: number; // orders in the last 90 days
  products: number;
  cancelled: number;
  uk: number; // 1 or 0
};

export type Reason = { name: string; effect: number };

export const WINDOW = 90;
export const MAX_DAYS = 650;

function inputs(c: Customer): Record<string, number | null> {
  return {
    recency_days: c.recency,
    frequency: c.orders,
    monetary_total: c.spend,
    tenure_days: c.tenure,
    // With one order there is no gap yet; the model fills in the training median.
    avg_days_between_orders: c.orders > 1 ? (c.tenure - c.recency) / (c.orders - 1) : null,
    orders_last_90d: c.recentOrders,
    n_products: c.products,
    n_cancelled_invoices: c.cancelled,
    is_uk: c.uk,
  };
}

/** Probability of no order in the next 90 days, and how far each input pushes it. */
export function score(model: Model, c: Customer): { probability: number; reasons: Reason[] } {
  const row = inputs(c);
  let logOdds = model.intercept;
  const reasons = model.features.map((f) => {
    const raw = row[f.name];
    const value = raw === null ? f.median : f.log ? Math.log1p(raw) : raw;
    const scaled = (value - f.mean) / f.scale;
    logOdds += f.coef * scaled;
    // Exact SHAP value for a linear model: distance from the average customer.
    return { name: f.name, effect: f.coef * (scaled - f.background) };
  });
  reasons.sort((a, b) => Math.abs(b.effect) - Math.abs(a.effect));
  return { probability: 1 / (1 + Math.exp(-logOdds)), reasons };
}

export type Band = "High" | "Medium" | "Low";

export function band(p: number, high: number, medium: number): Band {
  return p >= high ? "High" : p >= medium ? "Medium" : "Low";
}

/** Range of "orders in the last 90 days" that the other inputs allow. */
export function recentRange(c: Customer): [number, number] {
  if (c.recency > WINDOW) return [0, 0];
  if (c.orders === 1 || c.tenure <= WINDOW) return [c.orders, c.orders];
  return [1, c.orders - 1];
}

/** Change one input and move the others only where they would contradict it. */
export function change(c: Customer, part: Partial<Customer>): Customer {
  const next = { ...c, ...part };
  if (next.orders === 1) {
    if (part.tenure !== undefined) next.recency = next.tenure;
    next.tenure = next.recency;
  } else {
    // Going from one order to several needs an earlier first order.
    if (c.orders === 1) next.tenure = Math.min(MAX_DAYS, next.recency + 60 * (next.orders - 1));
    if (next.tenure < next.recency) {
      if (part.tenure !== undefined) next.recency = next.tenure;
      else next.tenure = next.recency;
    }
  }
  const [lo, hi] = recentRange(next);
  next.recentOrders = Math.min(hi, Math.max(lo, next.recentOrders));
  return next;
}
