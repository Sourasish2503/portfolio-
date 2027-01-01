// Short role pages. Facts come from docs/roles/ in InsightOS.
import { data, file } from "./site";
import { int, pct } from "./format";

export type Role = {
  slug: string;
  title: string;
  summary: string;
  question: string;
  points: { title: string; text: string }[];
  links: { label: string; href: string }[];
  notYet: string;
};

const { model, segments, controlTotals, cleaning, forecast, drift, assistant, powerBi } = data;
const seg = (n: string) => segments.find((s) => s.name === n)!;
const champions = seg("Champions");
const hibernating = seg("Hibernating");

export const roles: Role[] = [
  {
    slug: "data-analyst",
    title: "Data analyst",
    summary: "SQL, a Power BI report, customer segments and findings",
    question: "What is an online shop earning, from whom, and which customers are going quiet?",
    points: [
      {
        title: "Who matters most",
        text: `Champions are ${pct(champions.share)} of customers and only ${pct(champions.churn)} of them left. Hibernating customers are ${pct(hibernating.share)}, and ${pct(hibernating.churn)} left.`,
      },
      {
        title: "Gross revenue can mislead",
        text: "One product ranked fourth on gross revenue. Its main order was cancelled minutes later, so its net revenue is £0.",
      },
      {
        title: "A fall that wasn't real",
        text: "December 2011 has nine days of data. Set against a full December it looks like a 20.8% drop, so SQL leaves its growth blank, and Power BI compares the same nine days of each year.",
      },
      {
        title: "Totals that agree",
        text: `Python and SQL Server match on all ${controlTotals.count} control totals, including £${(controlTotals.revenue / 1e6).toFixed(1)} million of revenue. Power BI matches SQL Server on the ${powerBi.totalsChecked} it checks.`,
      },
      {
        title: "A report to explore",
        text: "Four Power BI pages cover sales trends, top products and markets, customers at risk of leaving, and a check that the totals are right.",
      },
    ],
    links: [
      { label: "Power BI report: the four pages", href: "/insightos/analytics#power-bi" },
      { label: "SQL views: window functions, growth, ranking", href: file("sql/06_views.sql") },
      { label: "Star schema", href: file("sql/04_core_tables.sql") },
      { label: "DAX measures", href: file("docs/powerbi/measures.md") },
    ],
    notYet:
      "The data has no costs or marketing spend, so there are no margin or campaign results.",
  },
  {
    slug: "data-scientist",
    title: "Data scientist",
    summary: "Churn model, honest baseline, time-based testing, forecast",
    question: "Which customers won't buy in the next 90 days, and does a model beat a simple rule?",
    points: [
      {
        title: "A modest gain, reported as one",
        text: `Of the customers it flagged, ${pct(model.test.precision, 1)} left, against ${pct(model.rule.precision, 1)} for the rule "no order in 90 days". It also found slightly more of the leavers: ${pct(model.test.recall, 1)} against ${pct(model.rule.recall, 1)}.`,
      },
      {
        title: "Split by time, not at random",
        text: "Every input uses only sales before the cutoff date. A test changes the future data and checks that no input moves.",
      },
      {
        title: "The simpler model won",
        text: `Logistic regression beat random forest on a backtest over earlier dates (mean PR-AUC ${model.backtest.logistic_regression.toFixed(3)} against ${model.backtest.random_forest.toFixed(3)}), and it is easier to explain.`,
      },
      {
        title: "So did the simpler forecast",
        text: `"Same month last year" was off by ${forecast.seasonal_naive.toFixed(1)}% on average. ARIMA was off by ${forecast.arima_1_0_0.toFixed(1)}%.`,
      },
    ],
    links: [
      { label: "Model card: results and limits", href: file("models/model_card.md") },
      { label: "How the features avoid seeing the future", href: file("docs/module1-data-and-features.md") },
      { label: "Model choice, threshold, explanations", href: file("docs/module2-ml-engine.md") },
    ],
    notYet:
      "There is one test period and two years of data, and no experiment on whether contacting a customer keeps them. The scores predict; they don't show cause.",
  },
  {
    slug: "data-engineer",
    title: "Data engineer",
    summary: "SQL Server load, reconciliation, repeatable builds",
    question: "Can a million raw rows be loaded so every total can be trusted, and loaded again without breaking?",
    points: [
      {
        title: "Every row accounted for",
        text: `${int(cleaning.rows_in)} raw rows go in and each lands in exactly one group. ${int(cleaning.sales_rows)} are sales. The code stops if the groups don't add up.`,
      },
      {
        title: "Safe to run twice",
        text: "The automated check builds the whole SQL Server database twice and fails if any row count changes.",
      },
      {
        title: `${controlTotals.count} totals reconciled`,
        text: "The load compares SQL Server with Python and fails if a single total differs.",
      },
      {
        title: "The bug a default setting hides",
        text: "170 pairs of product codes differ only by upper and lower case. SQL Server's default comparison would have merged them.",
      },
    ],
    links: [
      { label: "SQL scripts", href: "https://github.com/Sourasish2503/InsightOS/tree/main/sql" },
      { label: "Data contract", href: file("docs/data-contract.md") },
      { label: "Automated SQL Server build", href: file(".github/workflows/sql-server.yml") },
    ],
    notYet: "This is a batch load. It has no scheduler, streaming, incremental load or cloud warehouse.",
  },
  {
    slug: "ml-ai-engineer",
    title: "ML or AI engineer",
    summary: "LangGraph assistant, prediction API, Docker, drift",
    question: "What does it take to turn a trained model into something other software can rely on?",
    points: [
      {
        title: "Agents that can't write on their own",
        text: "A LangGraph assistant answers questions through a read-only SQL guard and the churn model. Saving an action is a separate step that waits for a person.",
      },
      {
        title: "Tested on questions it hadn't seen",
        text: `It passed ${assistant.unseen.passed} of ${assistant.unseen.total} unseen questions, and ${assistant.main.passed} of ${assistant.main.total} that were also used while fixing it.`,
      },
      {
        title: "Refuses to give silent wrong answers",
        text: "The API won't start if a file is missing or the library version differs from the one that trained the model.",
      },
      {
        title: "Same answers as training",
        text: `Tests compare the API with the saved predictions for all ${int(model.testCustomers)} test customers.`,
      },
      {
        title: "Explains each prediction",
        text: "For this kind of model the SHAP values have an exact formula. A test checks it against the SHAP library.",
      },
      {
        title: "Watches for drift",
        text: `The latest customers have been quiet for longer than those in training, and the monitor raises an alert on it (PSI ${drift.recency.psi.toFixed(3)}, alert from ${drift.thresholds.psi_alert}).`,
      },
    ],
    links: [
      { label: "Assistant: design notes and results", href: file("docs/module6-assistant.md") },
      { label: "API code", href: "https://github.com/Sourasish2503/InsightOS/tree/main/src/insightos/api" },
      { label: "API design notes", href: file("docs/module4-api.md") },
      { label: "Drift monitoring", href: file("docs/module5-drift.md") },
    ],
    notYet:
      "The API runs in Docker but isn't deployed to a cloud service, and neither is the assistant. There is no authentication, load testing or automatic retraining.",
  },
];
