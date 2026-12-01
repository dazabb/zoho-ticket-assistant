MAU v3.2.5 — Monde RPO bulk PDF download only (extension v1.6.6)

1. Extract MAU-Zoho-Extension-v1.6.6.zip. Replace your existing unpacked extension files and click Reload in chrome://extensions or edge://extensions. Keep only one MAU extension enabled.
2. Open https://analytics.zerto.com/reports/rpo, select RPO and the full previous month (Nov 1–30, 2026 for Dec 2026), then click MAU. Keep the tab open and allow automatic downloads if prompted. If the controls cannot be detected, identify the VPG selector or download icon once when asked.
3. Individual original PDFs go to Downloads/MAU/Monde-2026-11-RPO (or the selected checklist month). Click MAU again to retry missing reports. Merge the files manually.

No PDF helper, Python, native messaging, or automatic PDF merge. The normal workflow scans the current live Monde VPG inventory. For another month or VPGs removed from the live inventory, optionally prepare a historical VPG CSV checklist in the MAU monthly page.

Optional website update: replace the three reporting files and publish the new extension ZIP to the website root. Existing daily report JS and ticket files are unchanged. Do not reinstall the old helper.

Validation: JavaScript syntax checks and simulated download queue (including a non-Monde-named SAPSOLMAN entry at a Monde site, Sta. Rosa, filename routing, completion, retry). Live Zerto selection/downloads and PDF contents have not been verified; compare downloaded reports with your expected inventory before manual merging.
