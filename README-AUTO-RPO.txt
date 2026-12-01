MAU v3.2.5 - Automatic RPO Download and Merge (extension v1.6.5)

ONE-TIME SETUP (Windows)
1. Extract this patch locally. Extract MAU-Zoho-Extension-v1.6.5.zip and load the MAU-Zoho-Extension folder at edge://extensions (or chrome://extensions). Prefer replacing files in the existing unpacked folder, then Reload. Do not leave two versions enabled.
2. Keep PDF Helper in a permanent local folder. Python 3.11+ must already be installed. Run Setup PDF Helper.cmd, paste the installed MAU extension ID from the extensions page. This registers a current-user native messaging host for that ID; no administrator access or external service is used. Do not publish the local helper folder to a public website. Corporate browser policies may block native messaging; contact IT if blocked.
3. Optional website patch: replace the three reporting files and publish the new extension ZIP alongside them. The previous monthly assembler remains optional, not required for RPO merging.

MONTHLY WORKFLOW
Open https://analytics.zerto.com/reports/rpo (signed in). Select RPO and the full previous month (Nov 1-30, 2026 for the December 1 run). Click the MAU toolbar icon. If prompted, identify the VPG selector and download icon once. Keep Zerto open and allow automatic downloads if the browser asks. The extension briefly opens the VPG inventory tab, scrolls it, collects Monde VPG names and sites, then returns to RPO to download individual native PDFs. No manual PDF collection or merge. Use the optional CSV checklist on the monthly page if the live inventory scan is unsupported or the historical list differs.
The helper reads only completed files in MAU/Monde-YYYY-MM-RPO under your browser download folder and verifies each report identity and full date range before producing VPGs Report November 2026.pdf (or the selected month). Output is in the browser download folder; if a file already exists, a numbered copy is saved. Missing, invalid or wrong-month reports prevent a complete output; click MAU again to retry.

TESTED: JS syntax, Python native message protocol, actual October PDF merge including continuation pages and invalid/missing report rejection. Live Zerto selectors, Windows registration and browser download behavior not tested. Live inventory represents currently listed VPGs, not necessarily VPGs removed during the month.
