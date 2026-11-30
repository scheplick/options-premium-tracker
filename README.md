# Options Premium Tracker

| App | Production | Source |
| --- | --- | --- |
| Options Research Lab | [Micron](https://options.scheplick.com/mu) and [Backblaze](https://options.scheplick.com/blze) | Standalone HTML files in the repository root |
| Investing research tools | [Research directory](https://research.scheplick.com/) | `research-apps/` |
| Private stock charts | [Charts](https://charts.scheplick.com/) | `charts-app/` |

The options calculators use historical snapshots. To analyze another expiration, import a complete strike ladder with the columns `expiration,strike,call_oi,put_oi`. Dates use YYYY-MM-DD. Enter an explicit zero when you know open interest is zero. Imports and exports stay in the browser.

Each app has a separate Vercel project and root directory. The `wordpress/` folder contains the companion integrations for research links and chart sign-in. Chart access requires the WordPress administrator role. The data endpoint reads `MASSIVE_API_KEY` from the Charts project's Production environment. The preview uses illustrative prices until a production key is configured.
