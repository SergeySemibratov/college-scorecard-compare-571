# College Scorecard Compare · COMPSCI 571

Compare the cost and outcomes of two colleges side by side. The app runs locally in a browser and works without an account or a server.

## Try it

1. Open `index.html` in a browser. The initial names and values are fictional examples.
2. Search and select two colleges. The difference column shows College B minus College A.
3. To compare real institutions, choose **Open a Scorecard CSV** and select an extracted institution-level CSV from the [U.S. Department of Education’s College Scorecard](https://collegescorecard.ed.gov/data/). The file stays in your browser.

The importer reads `UNITID`, `INSTNM`, `STABBR`, `CONTROL`, `NPT4_PUB`, `NPT4_PRIV`, `C150_4`, `MD_EARN_WNE_P10`, and `GRAD_DEBT_MDN`. Open one institution-level file at a time. Unreported or suppressed values appear as unavailable. Completion differences use percentage points, such as an increase from 66% to 79% shown as +13 pp.

Net price is an annual average after grants and scholarships. Public-college figures are for students paying in-state tuition. The completion rate covers full-time, first-time bachelor’s students completing within 150% of normal time. Median earnings describe former students working and not enrolled ten years after entry. Median graduate debt is cumulative federal student debt for borrowers who completed. Measures can reflect different populations and periods, so the comparison is descriptive. See the [institution-level technical documentation](https://collegescorecard.ed.gov/assets/InstitutionDataDocumentation.pdf) for details.

## Tests

Run `node --test app.test.cjs` to check CSV parsing, missing values, and numeric differences. No dependencies need to be installed.

## Project context

This standalone comparison tool was inspired by [College ROI Explorer](https://github.com/AlthanN/College-ROI-Explorer), a team project by Althan Nguyen, Oleg Polin, and Sergey Semibratov for UMass Amherst COMPSCI 571. The original team project remains available in its own repository.
