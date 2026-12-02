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
    "We started with a chat that turned emails and alerts into ticket drafts.",
    "OP DESK suggests ticket details and fills the Zoho form for you to check.",
    "You can find old chats, edit or copy messages, and ask everyday questions.",
    "Managed Services can prepare ticket details, client emails, and engineer notes.",
    "Monde Nissin can build a daily report email and help download monthly recovery reports.",
    "OP DESK has a new look, its own logo, and a How to Use guide on each main tool."
  ];
  const seenKey = "opdesk.patch-notes.history-v1";

  function showOnce(storage, show) {
    try {
      if (storage.getItem(seenKey)) return false;
      storage.setItem(seenKey, "seen");
    } catch (_) {
      return false;
    }
    show();
    return true;
  }

  if (typeof module === "object" && module.exports) {
    module.exports = { guides, patchNotes, seenKey, showOnce };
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

  function openDialog(title, opener, render) {
    if (dialog?.open) return;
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
    openDialog("Patch Notes",opener,body => {
      body.append(element("p","What’s changed since OP DESK started","desk-help-lead"));
      const list = element("ul","","desk-help-changes");
      for (const note of patchNotes) list.append(element("li",note));
      body.append(list);
    });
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
      if (dialog?.open) return;
      try { showOnce(window.localStorage,() => openPatchNotes(document.getElementById("chat-input") || patchButton)); } catch (_) {}
    });
  }
})();
