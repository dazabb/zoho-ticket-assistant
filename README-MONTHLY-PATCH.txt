MAU v3.2.5 — MONDE MONTHLY REPORT PATCH ONLY

INSTALL
1. Extract into your existing website repository. Only reporting and extension files are changed. Publish and hard-refresh.
2. Extract MAU-Zoho-Extension-v1.6.4.zip. In edge://extensions or chrome://extensions replace the installed older MAU extension with the extracted MAU-Zoho-Extension folder (Load unpacked). Pin MAU. Approve the new Downloads permission.

MONTHLY REPORT
1. Open Monde Report > Monthly report. Select the month and upload the VPG Export CSV. Click Prepare downloads.
2. Open Zerto Reporting > RPO, set the complete selected month. Click MAU in the toolbar. The extension selects the VPGs in the CSV and triggers native downloads sequentially. If a control cannot be identified, click the requested VPG selector or download icon once. Do not change the date during the run. If the browser asks, allow automatic downloads for Zerto. Stay on the RPO page.
3. Return to MAU, click Save monthly checklist. Missing/failed reports can be retried by clicking MAU on the Zerto RPO page again. Downloads go to Downloads/MAU/Monde-YYYY-MM-RPO unless the browser changes their location.
4. Extract MAU-Monde-Monthly-Assembler.zip, open START-MONTHLY-REPORT.bat (Python 3.11+ with Tkinter required). Select the checklist, PDF folder and current VM inventory export (CSV/XLSX). Enter actual extraction/report dates, names and license counts if known. Generate all documents.

IMPORTANT
The native RPO dropdown/download controls were simulated, not verified in the authenticated Zerto portal. The extension may need a small selector adjustment if the real control differs; it stops rather than guessing a VPG or month. Downloads must be actual PDFs. The local assembler checks each PDF header and date range, includes original pages, and marks missing VPGs. It cannot recreate historical RPO data outside the available Zerto report period. The DOCX is a fresh editable orange SANDZ-style layout, not a pixel-identical copy; old signatures, license figures and dates are not reused. The VM export is a dated inventory snapshot, not a historical monthly report. No Gemini API or separate Zerto API credentials required. Nothing is sent to a remote service by this monthly workflow.

VALIDATION
Actual October sample: 53 expected VPGs from supplied VPG export, 49 distinct RPO reports across all 50 original pages; 4 missing MONDE-LenovoSTR. VM workbook: all 53 VPGs represented, 68 VM-to-VPG rows, 42 unique protected VMs grouped as 33 MK2 / 9 Sta. Rosa. Generated document rendered successfully. Simulated browser selection/export tested four representative VPGs; mocked extension worker tested native download matching, foreign download exclusion, naming and completion. Live portal and browser automatic-download policy remain unverified.
