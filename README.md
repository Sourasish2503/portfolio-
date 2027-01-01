# Portfolio

The website of Sourasish Paul: one main project, [InsightOS](https://github.com/Sourasish2503/InsightOS),
with its churn model running in the browser.

## Run it

Needs Node 22.18 or later.

```bash
npm install
npm run dev        # http://localhost:3000
```

## Check it

```bash
npm test                 # browser model against Python, for all 5,256 test customers
npm run build            # writes plain files to out/
npm run check:links
```

GitHub Actions runs these on every pull request. It also compares the site's
figures with the current InsightOS reports.

## Where things are

| To change | Edit |
| --- | --- |
| Name, email, links | `src/lib/site.ts` |
| Role pages | `src/lib/roles.ts` |
| Page text | `src/app/*/page.tsx` |
| Colours, type, spacing | `src/app/globals.css` |
| The churn model demo | `src/components/ChurnDemo.tsx`, `src/lib/churn.ts` |

Don't edit `src/data/`, `public/data/` or `public/power-bi/` by hand. After retraining InsightOS or
replacing its Power BI screenshots, run:

```bash
python scripts/export_data.py ../InsightOS
```

## Put it online

In Vercel, choose **Add New > Project**, import this repository and press **Deploy**.
No settings or keys are needed. Each merge to `main` then updates the site.

## Data

UCI Online Retail II, Chen, D. (2012), [doi.org/10.24432/C5CG6D](https://doi.org/10.24432/C5CG6D), CC BY 4.0.
Customer numbers are the anonymous IDs from that dataset.
