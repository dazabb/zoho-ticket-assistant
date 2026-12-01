MAU v3.2.5 — Monde RPO list detection fix / extension v1.6.7

Replace the old extension with the included MAU-Zoho-Extension-v1.6.7.zip (extract first). Reload the extension in Chrome/Edge, refresh Zerto Reporting > RPO, choose November 1–30, 2026, and click MAU. Allow automatic downloads if the browser prompts. Original PDFs are saved individually in Downloads/MAU/Monde-2026-11-RPO. No helper, Python, or merge step in MAU.

The extension first attempts the VPG table inventory. If unavailable, it scans the RPO dropdown, searching Monde and the known non-Monde-named SAPSOLMAN VPG. Before downloading, it verifies the selected VPG name, protected/recovery sites and report month. The dropdown fallback is name-based, so it may miss newly added VPGs with unrelated names. Compare with the actual inventory or use the optional VPG Export CSV checklist in the monthly page if necessary. Do not treat dropdown-only completion as independently verified inventory coverage. If both readers fail, the optional CSV bypasses list detection.

Optional website files in reporting/ update the monthly extension download link and help text; upload the new extension ZIP to the repository root if using those files. Other MAU functionality is unchanged.

Tests: JavaScript syntax; simulated virtualized dropdown with all 53 names from the supplied CSV and unrelated entries; four simulated native report selections; worker download naming, completion, retry, and rejection of non-Monde sites in unresolved entries. Live Zerto DOM and real PDF downloads remain unverified.
