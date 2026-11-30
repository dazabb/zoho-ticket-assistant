MAU v3.2.5 — Monde recovery-site screenshot crop patch

INSTALLATION
Back up your existing GitHub repository. Extract this ZIP into the repository root, replacing reporting/monde.html and reporting/monde.js and adding reporting/monde-screenshot.js. Publish and hard refresh (Ctrl+Shift+R). No Chrome extension update or other application files are needed. Based on the source ZIP uploaded on November 30, 2026.

WORKFLOW
1. Upload the VPG and Monitoring Alert CSV exports as usual.
2. In Edge, open the Zerto VPG list, filter Monde, and sort by Recovery Site. Keep the original 10 columns and headers visible, including Recovery Site and Actual RPO. Use Edge screenshot (Ctrl+Shift+S). Save the screenshot(s) as PNG if possible.
3. In Monde Nissin Report, under Optional · Recovery site screenshots, select your full screenshot or several screenshots. MAU locally identifies the VPG table header, finds complete rows and compares the Recovery Site label shapes against known site names. It crops each contiguous site block, retaining the table header. No AI/API request or screenshot upload is used.
4. Review each crop, correct any uncertain site assignment, remove overlaps and compare the per-site row counts with the VPG CSV. Matching row counts alone do not establish unique coverage. If Edge only captures the visible part of a scrolling VPG table, capture the remaining rows separately. Partial rows can be skipped, so review completeness. You can add manual per-site images as a fallback for unsupported layouts or unclear crops.
5. Confirm the review and click Use reviewed crops in email. New reviewed crops append; manually remove any duplicates. Generate report. Each image appears immediately after the corresponding recovery site's Status and before its Alerts. The CSVs continue to determine SLA status, RPO and alert wording.
6. Copy email + images + table and paste into Zoho. The rich HTML includes embedded PNG data. Zoho's editor may strip embedded data images; verify the pasted email, and use Copy PNG or Download PNG for each site if necessary. Never send the report before checking that the correct images and text are present.

VALIDATION / LIMITATIONS
JavaScript syntax checks and headless Chromium upload/review/generate/download workflow passed. The available real screenshot was split into MONDE-MK2 (15 complete rows) and MONDE-MK2-2 (2 complete rows); one clipped top row was flagged. All five site labels were recognized on a synthetic table test. Actual full-page Edge capture and paste into live Zoho were not tested. The splitter is designed for the provided standard Zerto layout; different column configurations, themes, or low-quality images may require manual assignment or manual screenshots. No previous status/alert/date-parser rules were changed.
