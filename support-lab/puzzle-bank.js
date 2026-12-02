(function () {
  "use strict";

  const puzzles = {
    "planned-health-check": {
      mode: "order",
      title: "Rebuild the shift timeline",
      prompt: "Put the audit entries in chronological order, earliest first. The support desk logs in Philippine time (PHT, UTC+8).",
      tiles: [
        ["request", "Today · 09:10 PHT · Customer requests Friday’s DR health check"],
        ["handover", "Today · 01:05 UTC · Night shift hands over the restored incident"],
        ["restored", "Yesterday · 18:20 PHT · Replication service restored"]
      ],
      answer: ["restored", "handover", "request"],
      hint: "Convert the night-shift timestamp by adding eight hours. Then compare both entries from today.",
      explanation: "Restoration happened yesterday. Today’s 01:05 UTC handover was at 09:05 PHT, five minutes before the new request. The new request belongs to a separate work item."
    },
    "zoho-account-lookup": {
      mode: "match",
      title: "Reconnect the ticket fields",
      prompt: "Wire each field to the value supported by the current ticket and verified workload reference. Leave the extra candidate unused.",
      fields: ["Customer Company Name", "Affected workload", "Verified Zoho Account Name"],
      tiles: [
        ["other", "Harborline Retail Distribution - Sandz"],
        ["account", "Harborline Retail - Sandz"],
        ["host", "HBR-RETAIL-APP01"],
        ["company", "Harborline Retail"]
      ],
      answer: ["company", "host", "account"],
      hint: "The display company and registered account have different roles. Use the hostname to cross-check the account with the same spelling.",
      explanation: "HBR-RETAIL-APP01 ties the report to Harborline Retail. The verified Zoho Account Name includes the - Sandz suffix. The Distribution account is a different lookup result."
    },
    "veeam-offload": {
      mode: "select",
      title: "Filter the alert signal",
      prompt: "Keep the three facts the original Veeam screenshot supports. Leave out conclusions that would need more evidence.",
      tiles: [
        ["outage", "The entire customer environment is offline."],
        ["capacity", "The target pool displayed 0 GB free."],
        ["cause", "A storage-policy change caused the failure."],
        ["time", "Nightly-Archive showed Failed at 08:45 PHT."],
        ["one", "One failed job was visible in the screenshot."],
        ["verified", "L1 verified the issue directly in the customer console."]
      ],
      answer: ["capacity", "time", "one"],
      hint: "Ask whether each sentence describes the screenshot or assumes an action, a cause, or wider impact.",
      explanation: "The screenshot proves the visible status, time, and free space. It does not establish production impact, what filled the pool, or whether L1 logged in."
    },
    "rackware-sync": {
      mode: "match",
      title: "Trace the replication paths",
      prompt: "Link each part of the Stage 2 alert to its observed result. Leave the unsupported diagnosis unused.",
      fields: ["Protected workload", "C: delta", "D: transfer"],
      tiles: [
        ["passed", "Completed"],
        ["network", "Confirmed network outage"],
        ["host", "Demo-ERP-01"],
        ["timeout", "Timed out while sending"]
      ],
      answer: ["host", "timeout", "passed"],
      hint: "Record C: and D: separately. A transfer timeout does not identify the failing component.",
      explanation: "Stage 2 ran against Demo-ERP-01. C: timed out and D: completed. This preserves the scope of the failure for L2 without diagnosing the network."
    },
    "onsite-pos": {
      mode: "select",
      title: "Pack the CSA work order",
      prompt: "Keep the three entries that belong in the CSA’s Engineer Task / Activity section. The POS setup and cable management are requested separately, followed by a check of the new POS.",
      tiles: [
        ["packing", "Pack the RJ45 kit and cable ties."],
        ["verify", "Verify that the new POS starts."],
        ["old", "Replace the broken POS at the other branch."],
        ["setup", "Set up new POS SIM-POS-74."],
        ["done", "Record the visit as complete."],
        ["cabling", "Perform cable management at the branch."]
      ],
      answer: ["verify", "setup", "cabling"],
      hint: "Keep work the engineer will perform onsite for this visit. A packing list and a completion note go elsewhere.",
      explanation: "Setup, cable management, and the added startup check are work for this practice visit. A tool list, a different branch’s incident, and a visit completion claim do not belong in the CSA work scope."
    },
    "monde-daily": {
      mode: "select",
      title: "Join the VPG and alert rows",
      prompt: "For this report check, Payroll-LAB is red and Orders-LAB is yellow. Select the two alerts that match the full VPG name and its current severity.",
      tiles: [
        ["payroll-warning", "08:10 · Payroll-LAB · Warning"],
        ["orders-warning", "08:06 · Orders-LAB · Warning"],
        ["near-name", "08:14 · Payroll-LAB-DR · Error"],
        ["management", "08:12 · ZVM management · Warning"],
        ["payroll-error", "08:02 · Payroll-LAB · Error"]
      ],
      answer: ["orders-warning", "payroll-error"],
      hint: "Red matches Error and yellow matches Warning. Similar names and newer timestamps do not override the VPG or its current severity.",
      explanation: "Payroll-LAB joins to the 08:02 Error. Orders-LAB joins to the 08:06 Warning. Payroll-LAB-DR is another VPG, and the ZVM warning belongs to management review."
    },
    "monde-monthly": {
      mode: "select",
      title: "Audit the PDF manifest",
      prompt: "The November queue expects Payroll-LAB, Orders-LAB, and Archive-LAB. Select the two PDFs that can be counted. Read the metadata inside each file, since a filename can be misleading.",
      tiles: [
        ["archive-old", "Archive-November.pdf · Inside: Archive-LAB · October 1–31"],
        ["payroll", "Payroll-November.pdf · Inside: Payroll-LAB · November 1–30"],
        ["archive-alias", "Archive-LAB.pdf · Inside: Archive-LAB-DR · November 1–30"],
        ["orders", "Orders-November.pdf · Inside: Orders-LAB · November 1–30"],
        ["archive-short", "Archive-30days.pdf · Inside: Archive-LAB · October 29–November 27"]
      ],
      answer: ["payroll", "orders"],
      hint: "Check the full VPG name and the exact calendar month inside each PDF.",
      explanation: "Payroll and Orders match the manifest. Archive-LAB has no valid November PDF here. Retry that VPG and verify the report from inside the downloaded file."
    },
    "viber-followup": {
      mode: "match",
      title: "Route the shift queue",
      prompt: "It’s December 2, 10:00 PHT. Match each ticket to the right follow-up state. The nearing-overdue window is 72 hours.",
      fields: [
        "#900072 · Escalated · Due Dec 2, 09:00",
        "#900073 · Closed · Closed Time blank",
        "#900074 · Open · Due Dec 4, 10:00"
      ],
      tiles: [
        ["near", "Nearing overdue"],
        ["verify", "Verify closure date"],
        ["closed", "Confirmed closed today"],
        ["overdue", "Overdue"]
      ],
      answer: ["overdue", "verify", "near"],
      hint: "Compare the two deadlines with report time. A closed status still needs a dated confirmation to count as today’s closure.",
      explanation: "#900072 is an hour overdue. #900074 is due in 48 hours, inside the 72-hour window. #900073 needs a confirmed closing date."
    }
  };

  if (typeof module === "object" && module.exports) module.exports = puzzles;
  else window.SupportLabPuzzleBank = puzzles;
})();
