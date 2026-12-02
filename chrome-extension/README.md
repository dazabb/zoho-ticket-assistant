# MAU Operation Desk - Zoho Autofill Extension

## Install in Chrome

If an older **Ticket Assistant Zoho Autofill** extension is installed, remove or disable it first to avoid duplicate autofill actions.

1. Extract `MAU-Zoho-Extension-v1.6.12.zip` to a folder (MAU-Zoho-Extension).
2. Open **chrome://extensions/** in the Chrome address bar.
3. Turn on **Developer mode** (upper-right corner).
4. Click **Load unpacked** and select the extracted **MAU-Zoho-Extension** folder.
5. If you run MAU by directly opening `index.html` (file://), open the extension **Details** and turn on **Allow access to file URLs**. The recommended method is to start MAU using `START-MAU-DESK.bat` and `http://127.0.0.1:3000`.
6. Return to MAU, click **Install extension** > **Refresh**. You should see **Zoho extension connected**.
7. Generate a Zoho ticket using Gemini, click **Create Ticket**, then choose a New Ticket or an already-open Edit Ticket. For an Edit Ticket, verify the ticket ID and customer and check the confirmation box. Then review the fields in Zoho and Save or Submit manually.

### Supported MAU addresses

- `http://127.0.0.1:3000/` or `http://localhost:3000/`
- `https://dazabb.github.io/zoho-ticket-assistant/`
- `file:///.../index.html` (requires access to file URLs)

### Notes

- **The extension does not create or submit tickets automatically.** It fills the form for review.
- **The extension is not published in the Chrome Web Store**. Chrome requires manual Load unpacked for local extensions. A site cannot install it silently.
- Check `chrome://extensions/` to make sure the extension is enabled and has no errors.
- If you update files in the extracted extension folder, click **Reload** on its extension card.
- Keep the extension in its own permanent folder. Deleting or moving it may prevent Chrome from loading it.
- On Chrome's extension details page, grant appropriate site access if Chrome requests it. Never use arbitrary extension installers or paste credentials into the extension.
- Some Zoho fields might require manual selection if Zoho changed its form.

### Existing ticket editing (v1.6.1)

- Keep a Zoho tab open at `https://helpcenter.amti.com.ph/agent/amtiphilippines/<department>/tickets/edit/<numeric-id>`.
- In MAU, click **Create Ticket**. If edit tabs are present, select a specific ID or choose **Create a new Zoho ticket**. New is the default.
- Selecting an existing ticket requires confirming the ID and customer.
- **Edit mode always preserves Account Name, Contact Name, and Email**, even if MAU contains different values. The extension also preserves status, channel, ticket source, serial number, and ownership fields by default. Other editable ticket fields remain available for review.
- On Zoho Edit Ticket forms, open the ticket property fields before autofilling. The extension won't fill if they're not available, and it never clicks Save.
- If the edit tab changes between selection and filling, MAU cancels rather than sending data to a different ticket.

### Managed Services Tickets (v1.6.1)

- Open **Managed Services Tickets** in MAU, paste the customer's request, and select **Generate ticket**.
- The Managed Shared Service layout is separate from the SANDZ ticket-mapping rules.
- Subjects include the selected device serial number; source fields take priority over later technician updates about other devices.
- **Create Ticket** selects the Managed Shared Service layout on the New Ticket form before filling its customer, category, location, support agent, assigned engineer and serial fields. If a dropdown cannot be identified or selected reliably, check it manually.
- Existing Managed Services Edit Ticket tabs are selected automatically when unambiguous; ticket ID and selected tab are checked before filling. Account Name, Contact Name and Email are never modified. The extension never clicks Save or Submit.
- v1.6.11 fills Customer Company Name, Subject and Issue Description on identifiable editable controls, including when Zoho uses a different label or field wrapper.

## v1.6.3 — Zerto VPG Auto Scroll & Capture
Open the HTTPS Zerto Analytics VPG page, filter `monde`, sort Recovery Site,
keep all the standard columns visible and click the MAU extension toolbar icon.
The extension uses activeTab and scripting only after that user action. It
scrolls the inner table, captures overlapping visible sections, restores the
original scroll position, and stores cropped table frames temporarily in the
extension session. No credentials or external AI requests are used. Keep the
Zerto tab active during capture. OK on the icon means frames are ready, not a
guarantee of full CSV coverage. In the MAU v3.2.5 Monde report, click Import
captured VPGs and review unique CSV coverage. A new capture or browser/extension
session reset discards old frames. Zoho ticket autofill behavior is unchanged.


## v1.6.9 monthly RPO

In Microsoft Edge, sign in to Zerto Analytics and open Reporting > RPO.
Select the full calendar month you want, then click the MAU toolbar icon.
If Edge prompts to allow multiple downloads from Zerto Analytics, select
Allow. Keep the reporting tab open until the queue finishes.

The panel shows completed downloads, unavailable reports, and the folder
under Downloads/MAU/Monde-YYYY-MM-RPO. Use Stop to pause and Retry Failed
or Resume to continue. MAU checks existing downloads before retrying.

## v1.6.11 SANDZ ticket autofill

Use **Fill Zoho Form** in Ticket Workspace. New forms default to **Level 1.5**.
Channel and Ticket Source come from the current ticket, email headers, or
the visible intake interface in a screenshot. The workspace offers exact
account names when a customer has several plausible matches.

MAU checks live lookup options before selecting an account or contact. The
review panel shows missing matches and values that need checking. For
Edit Ticket, confirm the target and choose any changes to populated intake
fields before filling. Review the populated Zoho form.

To refresh the bundled account reference from the two SANDZ reports, run
`node scripts/build-sandz-account-reference.js` from the project root.

## v1.6.12 Account Name lookup

The extension waits for account search results in both dropdown and inline
suggestion lists. It selects a unique exact account name and reports when
the selection needs review.
