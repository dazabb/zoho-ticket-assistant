MAU v3.2.5 — Auto Scroll & Capture All VPGs (REPORTING PATCH ONLY)
Browser extension: v1.6.3 (supersedes 1.6.2; existing Zoho content.js and dropdown map unchanged)

INSTALLATION
1. Back up the GitHub repository. Extract this patch ZIP into its root, preserving paths:
   reporting/monde.html, reporting/monde.js, reporting/monde-screenshot.js,
   reporting/monde-auto-capture.js, MAU-Zoho-Extension-v1.6.3.zip, and the
   changed/new chrome-extension source files. Publish and hard refresh MAU.
   The main Ticket Workspace is not replaced. Its older v1.6.2 Zoho setup
   download remains compatible for ticket autofill, but use v1.6.3 for capture.
2. Extract MAU-Zoho-Extension-v1.6.3.zip separately. Open edge://extensions
   (or chrome://extensions), turn on Developer mode, remove the older MAU
   extension to avoid two autofill handlers, and Load unpacked the extracted
   MAU-Zoho-Extension folder. Pin its toolbar icon. Refresh both MAU and Zerto.
3. The extra activeTab/scripting permissions enable user-triggered capture of
   the active HTTPS tab; no blanket Zerto host permission is needed. The
   extension checks for VPG table headers and Monde recovery-site rows before
   capturing. It does not capture the desktop or automatically submit tickets.

DAILY WORKFLOW
1. In MAU Monde report, upload the VPG and Monitoring Alert CSVs as usual.
2. Open the Zerto VPG list in another tab. Search monde, sort by Recovery Site,
   keep the standard columns visible (including VPG Name and Actual RPO),
   and use normal readable zoom. Click the pinned MAU extension icon.
3. Keep the Zerto tab in focus and do not scroll, resize, or switch tabs during
   capture. The badge shows observed row count, OK means ready, ! means there
   is an error (hover the toolbar icon to see it). The extension restores the
   original table scroll position when possible. It captures overlapping
   sections, not a single full-page screenshot. If capture is interrupted,
   a partial capture may be available. Click again to capture anew.
4. Return to MAU Monde report. In the screenshot panel click Import captured
   VPGs. It matches each row by normalized VPG Name + Recovery Site against
   the uploaded CSV, removes repeated observations, and assembles site images
   from actual screenshot pixels with column headers. Unique truncated-name
   prefixes are accepted only if unambiguous. Review missing names and crops.
   A count of 53/53 is specific to the supplied sample CSV; daily counts vary.
   Existing screenshots are replaced only after your confirmation.
5. Confirm the crop review and Generate report. Click Copy full email + images,
   then paste normally into Zoho. Check every image before sending. Individual
   Copy PNG / Download PNG, manual file upload and paste options remain.

VALIDATION AND LIMITATIONS
JavaScript syntax checks passed. A headless Chromium virtual scrolling table
using the supplied 53-row VPG CSV matched 53/53 unique VPGs across all five
sites, removed 11 overlapping row observations and restored original scroll
position. Browser report test used actual screenshots of the simulated table,
the supplied CSVs and a mocked extension messaging bridge. Generated report
and mocked HTML clipboard contained six inline site images (AWS split into two)
and the legend. Native toolbar click/capture API, actual Zerto DOM, live Zoho
paste and deployment have not been tested. The detector assumes visible VPG
headers and readable DOM row labels; if Zerto uses a different layout or
inaccessible/virtualized cells, capture may be incomplete. Check CSV coverage;
manual screenshot paste is retained. CSV data remains authoritative for SLA,
RPO and alerts. No Gemini usage. Screenshots are held locally in extension
session storage (7.5 MB capture limit) until the next capture or extension
session ends. A long or interrupted capture may require manual supplementation.
