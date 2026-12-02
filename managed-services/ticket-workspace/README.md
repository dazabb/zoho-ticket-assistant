# Managed Services Ticket Workspace

Open **Managed Services Tickets** in the MAU sidebar. This workspace is separate from the SANDZ ticket assistant and uses the **Managed Shared Service** Zoho layout.

1. Paste the selected Zoho ticket or the customer's original request.
2. Choose **Generate ticket**. The supplied Customer Company Name, Account Name and Store / Site populate separate fields. Recognized Golden ABC outlets can use a company code such as `GABC_OXYGEN` when the source omits the company name.
3. Review the Subject and Issue Description. MAU preserves the supplied title and issue details when present. A generated subject follows changes to the company, site and issue, and includes the device serial when supplied.
4. Optional: choose **Improve with Gemini**, or paste an image and generate. Image interpretation requires your profile's Gemini API key.
5. Choose **Create Ticket**. MAU fills a new Zoho form or an already-open Managed Services Edit Ticket. Open the intended ticket before filling an edit form. Review the fields and use Zoho's Save or Submit button.
6. Use **Client email** and **Engineer notes** tabs to prepare related messages. Enter a Zoho ticket number before copying a client acknowledgment.

### Zoho extension

Use **MAU Zoho Extension v1.6.10** for the updated Managed Services fields. In Chrome, open `chrome://extensions` and use **Developer mode → Load unpacked** to select the extracted `MAU-Zoho-Extension` folder. Refresh MAU and Zoho after loading the extension.

The workspace opens the Managed Shared Service department's New Ticket form.

### Safety

- The selected ticket's original customer request takes priority over later replies about other devices.
- An existing valid Zoho category, severity and engineer assignment are preserved when present.
- The CSA Creation and Tickets By Priority exports provide examples of issue wording, company labels and subjects. Review the Issue Sub-Category against the available Zoho options.
- The SANDZ MS/SI, Backup, and DRaaS rules **are not applied** to Managed Shared Service tickets.
- The current draft, recent tickets, and follow-up conversations are saved only in each profile's browser storage. They are not synchronized to coworkers' computers; no shared chat-history feature is included.
- Personal Gemini keys are used through the existing MAU profile configuration and never copied into the new workspace's storage.
- No ticket is created or edited in Zoho until the user chooses Create Ticket. The final Zoho Save/Submit action is always manual.
- Screenshots are kept in memory for the current draft and are not stored with chat history.
