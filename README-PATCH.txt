MAU v3.2.5 — Monde screenshot paste and full email copy (cumulative reporting patch)

INSTALLATION
Back up your repository. Extract this ZIP into its root, replacing reporting/monde.html and reporting/monde.js and adding/replacing reporting/monde-screenshot.js. Publish and hard refresh (Ctrl+Shift+R). Includes the previous automatic recovery-site screenshot cropping feature. No Chrome extension update required.

WORKFLOW
1. Upload both original CSV exports (VPG and Monitoring Alert).
2. In Edge, open the Zerto VPG list, filter Monde and sort by Recovery Site. Keep all ten table columns and their headers visible. Use Ctrl+Shift+S to capture and copy a screenshot.
3. Return to the Monde report maker, click Paste Edge screenshots and press Ctrl+V. Repeat for additional captures. File upload is still supported. Clipboard images are processed locally, not sent to an AI or server. Paste the actual image, not a URL or a filename.
4. Review crops, choose the correct site for uncertain labels, and compare coverage against CSV counts. Remove overlaps or repeated captures. Matching counts alone do not prove unique coverage. If Edge captures only the visible part of a scrolling table, capture the rest separately. Partial rows can be skipped. Manual per-site file input is still available.
5. Check the review confirmation and click Generate report. Reviewed pending crops are automatically applied; the separate Use reviewed crops in email button is optional. Unreviewed or still-processing crops block generation to prevent accidental omission. Images appear under the appropriate Status before the alerts. CSVs remain the source of truth for SLA status, RPO and alert text.
6. Click Copy full email + images. Paste normally (Ctrl+V, not plain-text paste) in Zoho. Copied rich HTML contains the complete report, self-contained PNG images and legend table. Verify all images in Zoho before sending. The browser or destination editor may strip HTML data images; individual Copy PNG and Download PNG controls remain available. Subject and recipients are copied separately, as before.

VALIDATION / LIMITATIONS
JavaScript syntax checks passed. Headless Chromium tests with synthetic paste events carrying the actual supplied PNG verified image detection, text-only paste rejection, successive queued captures, review gating, automatic application, image placement, and generated HTML containing both embedded PNG images and the legend table. A mocked clipboard captured the exact HTML payload, which also rendered with both images and table in a separate editable element. Prior file upload/review/generation/PNG download tests and the synthetic five-site recognition tests passed. Native OS clipboard / live Zoho paste could not be verified due to browser environment restrictions. The splitter is designed for the supplied standard Zerto layout; other layouts/themes can require manual assignment. No ticket-workspace or report SLA/date/alert rules changed.
