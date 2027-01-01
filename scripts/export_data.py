"""Copy the numbers this site shows out of an InsightOS checkout.

    python scripts/export_data.py ../InsightOS            write the files
    python scripts/export_data.py ../InsightOS --check    fail if they are out of date

Writes:
  src/data/insightos.json     figures from InsightOS reports/ and models/
  src/data/model.json         the saved churn model as plain numbers
  public/data/customers.json  the 5,256 test customers for the chart, with the
                              Python model's probability for each (needs the built
                              data in data/processed; skipped by --check if absent)
  public/power-bi/*.png       the Power BI report's screenshots, copied as they are

No figure on the site is typed by hand from a report, so a retrained model
cannot leave old numbers behind.
"""
import argparse
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent


def site_data(repo: Path) -> dict:
    def report(name):
        return json.loads((repo / "reports" / f"{name}.json").read_text())

    metrics = json.loads((repo / "models" / "metrics_v1.json").read_text())
    clean, seg = report("cleaning_report"), report("segments_report")
    fc, drift, totals = report("forecast_report"), report("drift_report"), report("control_totals")
    assistant = repo / "reports" / "assistant_results.json"
    results = json.loads(assistant.read_text()) if assistant.exists() else {}
    pick = ("precision", "recall", "roc_auc", "pr_auc")
    return {
        "cleaning": clean,
        "controlTotals": {"count": len(totals), "revenue": float(totals["sales_revenue"])},
        "powerBi": {
            "totalsChecked": power_bi_totals(repo, totals),
            "orders": int(totals["sales_invoices"]),
            "highRisk": int(totals["prediction_high_risk"]),
        },
        "model": {
            "threshold": metrics["threshold"],
            "mediumMin": metrics["risk_bands"]["medium_min"],
            "testCutoff": metrics["snapshots"]["test"],
            "testCustomers": metrics["rows"]["test"],
            "trainRows": metrics["rows"]["train_final"],
            "test": {k: metrics["test"][k] for k in pick},
            "rule": {k: metrics["baseline_test"][k] for k in pick},
            "backtest": {
                k: v["mean_pr_auc"] for k, v in metrics["selection"]["candidates"].items()
            },
        },
        "segments": [
            {
                "name": s["segment"],
                "customers": s["customers"],
                "share": s["share_of_customers"],
                "churn": s["churn_rate_in_next_90_days"],
                "orders": s["avg_frequency"],
                "spend": s["avg_monetary_total"],
            }
            for s in seg["segments"]
        ],
        "forecast": {
            k: v["mean_mape_pct"] for k, v in fc["rolling_origin"]["methods"].items()
        },
        "drift": {
            "thresholds": drift["thresholds"],
            "recency": drift["current"]["features"]["recency_days"],
            "scores": drift["current"]["scores"],
        },
        **({"assistant": assistant_data(results["retest"])} if "retest" in results else {}),
    }


def power_bi_totals(repo: Path, totals: dict) -> int:
    """How many control totals the report's data check page compares: the cases in its DAX measure."""
    dax = (repo / "docs" / "powerbi" / "measures.md").read_text(encoding="utf-8")
    names = re.findall(r'"(\w+)", \[Check ', dax)
    assert names and set(names) <= set(totals), "the data check measure names an unknown total"
    return len(names)


SCREENSHOTS = ("overview", "products-countries", "customer-risk", "data-check")


EXAMPLES = ("h2-busiest", "h2-17850", "h2-email", "h2-attention")
AGENTS = {"sql_analyst": "SQL analyst", "ml_analyst": "ML analyst",
          "context_analyst": "Context analyst", "action_planner": "Action planner"}


def assistant_data(results: dict) -> dict:
    """Scores, and a few recorded answers word for word (without ** marks and special spaces)."""
    def step(tool: dict) -> dict:
        who, args = AGENTS[tool["agent"]], tool["args"]
        if tool["tool"] == "run_sql":
            return {"text": f"{who} ran this query:", "sql": args["query"]}
        if tool["tool"] == "customer_risk":
            return {"text": f"{who} looked up customer {args['customer_id']} in the churn model.", "sql": ""}
        if tool["tool"] == "top_risk_customers":
            return {"text": f"{who} listed the riskiest customers.", "sql": ""}
        if tool["tool"] == "propose_actions":
            a = args["actions"][0]
            return {"text": f"{who} drafted {"an" if a["action_type"][0] in "aeiou" else "a"} {a['action_type'].replace('_', '-', 1).replace('_', ' ')} "
                            f"for customer {a['customer_id']}.", "sql": ""}
        return {"text": f"{who} searched the project notes.", "sql": ""}

    def steps(tools: list) -> list:
        out = []
        for s in map(step, tools):  # the same call repeated is one step to a reader
            if s not in out:
                out.append(s)
        return out

    by_id = {r["id"]: r for r in results["held_out"]["results"]}
    score = lambda r: {"passed": r["passed"], "total": r["total"], "refusingPasses": r["always_refusing_would_pass"]}
    return {
        "main": score(results["main"]),
        "unseen": score(results["held_out"]),
        "examples": [
            {"id": i, "question": by_id[i]["question"], "steps": steps(by_id[i]["tools"]),
             "answer": re.sub(r"[\u00a0\u202f]", " ", by_id[i]["answer"].replace("**", ""))}
            for i in EXAMPLES
        ],
    }


def model_data(repo: Path):
    """The fitted pipeline, reduced to the numbers needed to apply it."""
    sys.path.insert(0, str(repo / "src"))
    import joblib

    pipe = joblib.load(repo / "models" / "churn_pipeline_v1.joblib")
    from insightos.models.transforms import LINEAR_DROP, SKEWED_COLUMNS

    names = [str(n) for n in pipe[:-1].get_feature_names_out()]
    bg = json.loads((repo / "models" / "explain_background_v1.json").read_text())
    assert names == bg["features"], "background file is for another model"
    est = pipe.named_steps["model"]
    cols = zip(
        names,
        pipe.named_steps["impute"].statistics_,
        pipe.named_steps["scale"].mean_,
        pipe.named_steps["scale"].scale_,
        est.coef_[0],
        bg["means"],
    )
    return pipe, {
        "intercept": float(est.intercept_[0]),
        "features": [
            {
                "name": n,
                "log": n in SKEWED_COLUMNS and n not in LINEAR_DROP,
                "median": float(med),
                "mean": float(m),
                "scale": float(s),
                "coef": float(c),
                "background": float(b),
            }
            for n, med, m, s, c, b in cols
        ],
    }


def check_published_weights(repo: Path) -> list[str]:
    """Without the model file (it is not in git), compare with the weights InsightOS publishes."""
    import csv

    model = json.loads((ROOT / "src/data/model.json").read_text())
    bg = json.loads((repo / "models" / "explain_background_v1.json").read_text())
    with open(repo / "reports" / "odds_ratios.csv") as f:
        coef = {r["feature"]: float(r["coefficient"]) for r in csv.DictReader(f)}
    ok = (
        model["intercept"] == bg["model_intercept"]
        and [f["name"] for f in model["features"]] == bg["features"]
        and [f["background"] for f in model["features"]] == bg["means"]
        and {f["name"]: round(f["coef"], 4) for f in model["features"]} == coef
    )
    return [] if ok else ["src/data/model.json"]


def customers(repo: Path, pipe, cutoff: str) -> dict:
    import pandas as pd
    from insightos.features import FEATURE_COLUMNS

    df = pd.read_parquet(repo / "data" / "processed" / "churn_snapshots.parquet")
    df = df[df["cutoff"] == cutoff].sort_values("customer_id")
    p = pipe.predict_proba(df[FEATURE_COLUMNS])[:, 1]
    return {
        "id": df["customer_id"].tolist(),
        "recency": df["recency_days"].round(3).tolist(),
        "orders": df["frequency"].tolist(),
        "spend": df["monetary_total"].round(2).tolist(),
        "tenure": df["tenure_days"].round(3).tolist(),
        "recentOrders": df["orders_last_90d"].tolist(),
        "products": df["n_products"].tolist(),
        "cancelled": df["n_cancelled_invoices"].tolist(),
        "uk": df["is_uk"].tolist(),
        "left": df["churned"].tolist(),
        "pythonProbability": [round(float(x), 5) for x in p],
    }


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("insightos", type=Path)
    ap.add_argument("--check", action="store_true")
    args = ap.parse_args()
    repo = args.insightos.resolve()

    site = site_data(repo)
    if args.check and "assistant" not in site:
        site["assistant"] = json.loads((ROOT / "src/data/insightos.json").read_text())["assistant"]
        print("skipped the assistant's results: this checkout has no retest")
    out = {"src/data/insightos.json": json.dumps(site, indent=2) + "\n"}
    stale = []
    pipe = None
    if (repo / "models" / "churn_pipeline_v1.joblib").exists():
        pipe, model = model_data(repo)
        out["src/data/model.json"] = json.dumps(model, indent=2) + "\n"
    elif args.check:
        stale += check_published_weights(repo)
        print("no model file in this checkout: compared the published weights instead")
    else:
        sys.exit("models/churn_pipeline_v1.joblib is missing: train it first (see the InsightOS README)")

    if pipe is not None and (repo / "data" / "processed" / "churn_snapshots.parquet").exists():
        data = customers(repo, pipe, site["model"]["testCutoff"])
        assert len(data["id"]) == site["model"]["testCustomers"]
        out["public/data/customers.json"] = json.dumps(data, separators=(",", ":")) + "\n"
    elif not args.check:
        sys.exit("data/processed is missing: build it first (see the InsightOS README)")
    else:
        print("skipped public/data/customers.json: no built data in this checkout")

    files = {name: text.encode() for name, text in out.items()}
    for s in SCREENSHOTS:
        files[f"public/power-bi/{s}.png"] = (repo / "docs/powerbi/screenshots" / f"{s}.png").read_bytes()
    for name, content in files.items():
        path = ROOT / name
        if args.check:
            if not path.exists() or path.read_bytes() != content:
                stale.append(name)
        else:
            path.parent.mkdir(parents=True, exist_ok=True)
            path.write_bytes(content)
            print("wrote", name)
    if stale:
        sys.exit("out of date: " + ", ".join(stale))
    if args.check:
        print("site data matches InsightOS")


if __name__ == "__main__":
    main()
