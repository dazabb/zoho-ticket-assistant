MAU Operation Desk v3.2.5 - Monde monthly RPO downloads
MAU Zoho Extension v1.6.9

Install or update in Microsoft Edge
1. Extract MAU-Zoho-Extension-v1.6.9.zip.
2. Copy the contents of MAU-Zoho-Extension into the existing unpacked
   extension folder and click Reload on its card at edge://extensions.
   For a first installation, enable Developer mode and use Load unpacked
   on the extracted folder. Keep one MAU extension enabled.

Download monthly reports
1. Open Zerto Analytics, choose Reporting > RPO, and select a full calendar month.
2. Click the MAU toolbar icon. If Edge asks, allow multiple downloads
   from analytics.zerto.com. Keep the Reporting tab open.
3. Find the original PDFs under Downloads/MAU/Monde-YYYY-MM-RPO.
   Use Stop to pause. Use Retry Failed or Resume to continue.

Applying the website patch
Copy the files into the corresponding paths in the MAU site checkout,
including MAU-Zoho-Extension-v1.6.9.zip in the site root. The homepage and
Monde reporting pages link to this archive. The optional local server can
serve the updated download. Deploy the changed site files through the
existing GitHub Pages workflow to update the public site.

Live verification in Microsoft Edge
- November 2026: 53 of 53 original RPO History PDFs verified.
- October 2026: 53 of 53 original RPO History PDFs verified after
  recovering one stale report by reloading its selected Zerto page.
- The audit matched the VPG and month inside each PDF and confirmed
  unique VPG IDs within each month. October included a continuation
  page with SLA breach details.
- Stop, resume, retry and duplicate prevention were exercised using
  the signed-in Zerto session.
