# College Scorecard Compare · COMPSCI 571

Compare the cost and outcomes of two colleges side by side. The app runs locally in a browser and works without an account or a server.

[App entry point](index.html) · [Comparison and CSV import code](app.js) · [Fictional sample CSV](scorecard-sample.csv) · [Original team dashboard source](https://github.com/AlthanN/College-ROI-Explorer/blob/main/src/routes/%2Bpage.svelte)

## Try it

1. Download or clone this repository and open `index.html` in a browser. The initial names and values are fictional examples.
2. Search and select two colleges. The difference column shows College B minus College A. **Swap colleges** reverses the order and the signs of the differences.
3. To try the importer, use **Download the fictional sample CSV**, then choose **Open a Scorecard CSV** and select `scorecard-sample.csv`. The sample has three fictional institutions and includes one suppressed earnings value.
4. To compare real institutions, open an extracted institution-level CSV from the [U.S. Department of Education’s College Scorecard](https://collegescorecard.ed.gov/data/). Your file stays in your browser.

For example, fictional Northfield College has a net price of $14,200 and a completion rate of 66%. Fictional Harbor University has a net price of $22,900 and a completion rate of 79%. Place Northfield on the left and Harbor on the right to see **+$8,700** and **+13 percentage points**.

The importer reads `UNITID`, `INSTNM`, `STABBR`, `CONTROL`, `NPT4_PUB`, `NPT4_PRIV`, `C150_4`, `MD_EARN_WNE_P10`, and `GRAD_DEBT_MDN`. Open one institution-level file at a time. Unreported or suppressed values appear as unavailable. Completion differences use percentage points, such as an increase from 66% to 79% shown as +13 pp.

Net price is an annual average after grants and scholarships. Public-college figures are for students paying in-state tuition. The completion rate covers full-time, first-time bachelor’s students completing within 150% of normal time. Median earnings describe former students working and not enrolled ten years after entry. Median graduate debt is cumulative federal student debt for borrowers who completed. Measures can reflect different populations and periods, so the comparison is descriptive. See the [institution-level technical documentation](https://collegescorecard.ed.gov/assets/InstitutionDataDocumentation.pdf) for details.

## Tests

Run `node --test app.test.cjs` to check CSV parsing, missing values, numeric differences, and whether the downloadable sample matches the built-in dataset. No dependencies need to be installed.

## Project context

This standalone comparison tool was inspired by [College ROI Explorer](https://github.com/AlthanN/College-ROI-Explorer), a team project by Althan Nguyen, Oleg Polin, and Sergey Semibratov for UMass Amherst COMPSCI 571. [Original team dashboard demo](https://college-roi-explorer.vercel.app/).
