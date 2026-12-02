(function () {
  "use strict";

  const guides = {
    tickets: {
      title: "Ticket Workspace",
      setup: "Open API key to set up AI help. Install the OP DESK extension to fill Zoho forms.",
      steps: [
        ["Send your request", "Paste an alert or ticket in chat and click Send. You can also ask a question.", "ticket-send", "Ticket Workspace with an example alert in the message box and the Send button."],
        ["Check the draft", "Click Edit draft to change a field. Scroll to the bottom of the draft and click Save draft when you’re done.", "ticket-draft", "Zoho Ticket Autofill showing the Edit draft button and sample customer details."],
        ["Fill the Zoho form", "Click Fill Zoho Form. If asked, choose New ticket form or confirm the open ticket you want to edit. Review the fields in Zoho before saving or submitting.", "ticket-fill", "Review Zoho fill dialog with the New ticket form choice and Fill new form button."]
      ]
    },
    managed: {
      title: "Managed Services Tickets",
      setup: "Install the OP DESK extension to fill Zoho. An API key is needed for screenshot reading and Improve with Gemini.",
      steps: [
        ["Paste the customer’s request", "Paste the original message in Customer request and click Generate ticket.", "managed-generate", "Managed Services Tickets with a sample request and the Generate ticket button."],
        ["Check the details", "Check the company, site, subject, and issue. Check the serial number if the customer supplied one.", "managed-details", "Prepared ticket showing a sample company, site, issue description, and serial number in the subject."],
        ["Open the filled form", "If you’re editing a ticket, open the right Edit Ticket tab first. Click Create Ticket to fill Zoho, then review the form before saving or submitting.", "managed-fill", "Prepared ticket header with Create Ticket, Client email, and Engineer notes."]
      ],
      tip: "Use Client email or Engineer notes to prepare a message. Add the Zoho ticket number before copying the client email."
    },
    daily: {
      title: "Monde Nissin daily report",
      steps: [
        ["Upload both files", "Choose VPG Export.csv and Monitoring Alert.csv from Zerto.", "monde-upload", "The two daily report upload boxes labeled VPG Export.csv and Monitoring Alert.csv."],
        ["Choose the report date", "Check Report date and click Generate report.", "monde-generate", "Report date and Generate report after both example files have loaded."],
        ["Copy the email", "Review the report. Use Copy subject and Copy full email + images, then paste them into your email draft.", "monde-email", "Generated example email showing the Copy subject and Copy full email + images buttons."]
      ],
      tip: "Optional: paste or import screenshots in the Screenshots section before copying the email."
    },
    monthly: {
      title: "Monde Nissin monthly report",
      setup: "Install the OP DESK extension in Edge for monthly downloads.",
      steps: [
        ["Open the monthly report", "From Monde Nissin Report, click Monthly report.", "monthly-open", "The daily report header with the Monthly report link."],
        ["Start the downloads in Zerto", "Click Open Zerto Reporting. Select the full month in Zerto, then click the MAU extension icon in Edge. Keep the Zerto tab open while it works.", "monthly-zerto", "The monthly report page with the Open Zerto Reporting button."],
        ["Check the downloads", "Check RPO downloads for the progress. Find the PDFs in Downloads/MAU/Monde-YYYY-MM-RPO.", "monthly-downloads", "Monthly report showing example download progress and the folder under Monthly documents."]
      ]
    }
  };

  const patchNotes = [
    {
      version: "Extension v1.6.10–v1.6.12",
      title: "Zoho autofill and Account Name lookup",
      changes: [
        "On a new SANDZ ticket, the extension waits for Zoho’s Account Name search results, including inline suggestions. It selects a unique exact match. Missing or duplicate matches are flagged for manual review.",
        "The SANDZ account reference uses known customer aliases and ticket history to suggest Account Names. When several accounts fit, confirm the right one in Review Zoho fill.",
        "New SANDZ tickets default to Support Level 1.5. Channel can come from email headers or the screenshot: Email for copied email threads, Chat for Viber or Teams, and Web for monitoring dashboards. Ticket Source uses the original sender domain when available: sandz.com → SANDZ, amti.com.ph → AMTI, other domains → CLIENT.",
        "Managed Services autofill locates Subject, Issue Description, and Customer Company Name even when Zoho uses an alternate field label. Account Name, Contact Name, and Email on existing tickets are protected.",
        "For the Account Name lookup fix, use extension v1.6.12 from Workspace tools → Zoho extension. Reload it in the browser’s extensions page, then refresh OP DESK and Zoho."
      ]
    },
    {
      version: "OP DESK workspace update",
      title: "Editable drafts, saved chats, and guides",
      changes: [
        "Use Edit draft and Save draft to correct the fields before copying them or choosing Fill Zoho Form. Existing SANDZ tickets require you to confirm the ticket ID and customer. Review the filled fields and use Save or Submit yourself in Zoho.",
        "Named profiles keep their chats in the same browser. Reopen, rename, or copy a saved chat, and hover over a message for Edit and Copy. The assistant also answers general questions and keeps the active ticket draft available.",
        "The refreshed workspace has the OP DESK logo, light and dark themes, and screenshot guides under How to Use for Ticket Workspace, Managed Services Tickets, and both Monde Nissin reports."
      ]
    },
    {
      version: "v3.2.5",
      title: "Monde Nissin reports and ticket review",
      changes: [
        "The daily report reads VPG Export and Monitoring Alert CSVs. Import VPG table captures from Zerto or paste screenshots, then use Copy full email + images to copy the report together.",
        "For monthly Recovery Point Objective (RPO) reports, select a full calendar month in Zerto and start the download from the MAU icon in Edge. The queue tracks progress, supports retry and resume, and saves the original PDFs in Downloads/MAU/Monde-YYYY-MM-RPO.",
        "Ticket Workspace shows a separate MAU subcategory suggestion only when it adds information beyond the official Zoho field."
      ]
    },
    {
      version: "v3.2.1–v3.2.4",
      title: "Managed Services Tickets",
      changes: [
        "Prepare tickets in the Managed Shared Service layout. The selected MAU profile supplies the Support Agent. The ticket parser keeps the selected subject and device serial number, and checks whether the request is a hardware Request or Incident.",
        "Customer Company Name and the registered Zoho Account Name have separate fields. A site or branch can supply the company field when the source ticket leaves it blank. Issue Description stays separate from the general Description.",
        "Prepare a client acknowledgment and engineer notes from the same request. The Client email tab saves Cc lists by profile and customer. Add the Zoho ticket number before copying the email."
      ]
    },
    {
      version: "v3.0–v3.1.0",
      title: "CSA extraction and verification",
      changes: [
        "Download the CSA directly as #<ticket-number>.docx, or open Edit details first to review the fields. The parser separates the store or work site, physical address, visit schedule, brand, and engineer tasks. It prefers the address from the current request.",
        "Optional Gemini verification checks the parsed fields against the pasted ticket. The built-in parser still generates a draft without an API key. Review missing values or work scope before downloading."
      ]
    },
    {
      version: "v2.9–v2.9.2",
      title: "CSA Generator",
      changes: [
        "Generate one CSA DOCX or a batch ZIP from pasted Zoho tickets using the built-in Word template. The review checks help catch missing ticket numbers or schedule values, and the DOCX keeps special characters and formatted engineer task bullets."
      ]
    },
    {
      version: "v2.4–v2.8",
      title: "Zoho extension setup and field validation",
      changes: [
        "The extension setup gained a connection and version check. Autofill can open a new Zoho ticket or use a verified existing Edit Ticket tab.",
        "Drafts and autofill validate Solutions, Supported Portfolio, Technology/Platform, Ticket Category, Issue Category, and Issue Sub-Category against Zoho’s exact dropdown values. Unclear choices stay open for review."
      ]
    },
    {
      version: "v2.3",
      title: "SANDZ subject prefixes and Monde recipients",
      changes: [
        "SANDZ subjects use SANDZ-MSDCO for Managed Services (MS) and SANDZ-SI for Systems Integration (SI). The ticket’s Request or Incident category is checked separately.",
        "The daily Monde report formats RPO durations in seconds, minutes, and hours, and lets named profiles save and copy separate To and Cc lists."
      ]
    }
  ];
  const seenKey = "opdesk.patch-notes.history-v2";
  const reminderKey = "opdesk.patch-notes.reminders-disabled";

  function showOnce(storage, show) {
    try {
      if (storage.getItem(reminderKey) || storage.getItem(seenKey)) return false;
      storage.setItem(seenKey, "seen");
    } catch (_) {
      return false;
    }
    show();
    return true;
  }

  if (typeof module === "object" && module.exports) {
    module.exports = { guides, patchNotes, seenKey, reminderKey, showOnce };
    return;
  }

  const screenshots = new URL("../images/help/",document.currentScript.src);
  let dialog;

  function element(tag,text = "",className = "") {
    const item = document.createElement(tag);
    item.textContent = text;
    if (className) item.className = className;
    return item;
  }

  function openDialog(title, opener, render, footer) {
    if (dialog) return;
    dialog = element("dialog","","desk-help-dialog");
    dialog.setAttribute("aria-labelledby","desk-help-title");
    const header = element("header","","desk-help-header");
    const heading = element("h2",title);
    heading.id = "desk-help-title";
    const close = element("button","Close","desk-help-close");
    close.type = "button";
    close.addEventListener("click",() => dialog.close());
    const body = element("div","","desk-help-body");
    render(body);
    header.append(heading,close);
    dialog.append(header,body);
    if (footer) dialog.append(footer);
    dialog.addEventListener("close",() => {
      dialog.remove();
      dialog = null;
      if (opener?.isConnected) opener.focus();
    },{once:true});
    document.body.append(dialog);
    dialog.showModal();
    close.focus();
  }

  function openGuide(id,opener) {
    const guide = guides[id];
    if (!guide) return;
    openDialog(guide.title + " guide",opener,body => {
      if (guide.setup) body.append(element("p",guide.setup,"desk-help-tip"));
      const list = element("ol","","desk-help-steps");
      for (const [title,text,file,alt] of guide.steps) {
        const step = element("li");
        const image = element("img");
        const caption = element("figcaption","Example screen");
        const figure = element("figure");
        image.src = new URL(file+".png",screenshots).href;
        image.alt = alt;
        image.loading = "lazy";
        figure.append(image,caption);
        step.append(element("h3",title),element("p",text),figure);
        list.append(step);
      }
      body.append(list);
      if (guide.tip) body.append(element("p",guide.tip,"desk-help-tip"));
    });
  }

  function openPatchNotes(opener) {
    const footer = element("footer","","desk-help-footer");
    const hint = element("p","Reopen anytime from Workspace tools.");
    hint.setAttribute("role","status");
    const silence = element("button","Don’t remind me again","desk-help-close");
    silence.type = "button";
    try {
      if (window.localStorage.getItem(reminderKey)) {
        hint.textContent = "Automatic reminders are off in this browser.";
        silence.hidden = true;
      }
    } catch (_) {}
    silence.addEventListener("click",() => {
      try {
        window.localStorage.setItem(reminderKey,"disabled");
        dialog.close();
      } catch (_) {
        hint.textContent = "This browser couldn’t save your reminder preference.";
      }
    });
    footer.append(hint,silence);
    openDialog("Patch Notes",opener,body => {
      body.append(element("p","What’s changed since v2.3","desk-help-lead"));
      for (const {version,title,changes} of patchNotes) {
        const section = element("section","","desk-help-release");
        const list = element("ul","","desk-help-changes");
        for (const change of changes) list.append(element("li",change));
        section.append(element("p",version,"desk-help-release-version"),element("h3",title),list);
        body.append(section);
      }
    },footer);
  }

  for (const button of document.querySelectorAll("[data-desk-help]")) {
    button.addEventListener("click",() => openGuide(button.dataset.deskHelp,button));
  }
  const patchButton = document.getElementById("openDeskPatchNotes");
  if (patchButton) {
    patchButton.addEventListener("click",() => {
      try { localStorage.setItem(seenKey,"seen"); } catch (_) {}
      openPatchNotes(patchButton);
    });
    window.addEventListener("opdesk:profile-ready",() => {
      if (dialog) return;
      try { showOnce(window.localStorage,() => openPatchNotes(document.getElementById("chat-input") || patchButton)); } catch (_) {}
    });
  }
})();
