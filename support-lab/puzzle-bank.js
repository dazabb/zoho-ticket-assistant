(function () {
  "use strict";

  const puzzles = {
    "planned-health-check": {
      mode: "timeline", label: "Timeline", title: "Put the emails in order",
      prompt: "Tap the three entries from oldest to newest.",
      events: [
        ["request", "Today · 9:10 AM", "Customer asks for Friday’s DR health check."],
        ["handover", "Today · 9:05 AM", "Night shift hands over the old incident."],
        ["restored", "Yesterday · 6:20 PM", "Replication service was restored."]
      ],
      answer: ["restored", "handover", "request"],
      retry: "Start with yesterday’s update, then compare today’s times.",
      explanation: "The outage was already resolved. The 9:10 email is a new request for planned work."
    },
    "zoho-account-lookup": {
      mode: "lookup", label: "Account match", title: "Which account fits this ticket?",
      prompt: "Pick the account with both the same ticket layout and the same workload.",
      target: { layout: "SANDZ", workload: "HBR-RETAIL-APP01" },
      accounts: [
        { id: "AC-501", name: "Harborline Retail", layout: "Managed Shared Service", workload: "HBR-RETAIL-APP01" },
        { id: "AC-207", name: "Harborline Retail - Sandz", layout: "SANDZ", workload: "HBR-RETAIL-APP01-DR" },
        { id: "AC-184", name: "Harborline Retail - Sandz", layout: "SANDZ", workload: "HBR-RETAIL-APP01" }
      ],
      explanation: "AC-184 matches both fields. The other choices have the wrong layout or a different workload."
    },
    "veeam-offload": {
      mode: "triage", label: "Backup checks", title: "Open the two useful views",
      prompt: "Choose the screens that show which jobs failed and how much free space was left.",
      views: [
        ["history", "Job history", "Nightly-Archive and Weekly-Tier failed on the same target."],
        ["inventory", "Server inventory", "Shows the server name and version."],
        ["capacity", "Target capacity", "0 GB free. Veeam reports Storage pool full."]
      ],
      answer: ["history", "capacity"],
      retry: "The server version doesn’t show which jobs failed. Look for job history and free space.",
      explanation: "Two jobs failed and the target had no free space. Production impact still needs confirmation."
    },
    "rackware-sync": {
      mode: "trace", label: "Replication check", title: "Follow the two drives",
      prompt: "The Stage 2 log says C: timed out and D: completed. Pick the outcome for each drive.",
      drives: ["C:", "D:"],
      options: [["complete", "Completed"], ["timeout", "Timed out"], ["network", "Network outage"]],
      answer: ["timeout", "complete"],
      retry: "Read C: and D: separately. A timeout doesn’t tell you the cause.",
      explanation: "C: timed out and D: completed. The alert doesn’t confirm a network outage."
    },
    "onsite-pos": {
      mode: "schedule", label: "Visit plan", title: "Plan the POS visit",
      prompt: "Tap the right tasks in order. You have 55 minutes from 9:00 AM.",
      startMinute: 540,
      limit: 55,
      tasks: [
        { id: "test", text: "Test the new POS", duration: 10 },
        { id: "setup", text: "Set up SIM-POS-74", duration: 25 },
        { id: "check-in", text: "Check in and verify the serial", duration: 5 },
        { id: "old-pos", text: "Repair a POS at another branch", duration: 20 },
        { id: "cables", text: "Tidy the cables", duration: 15 }
      ],
      answer: ["check-in", "setup", "cables", "test"],
      retry: "Check in before setup. Tidy the cables after setup, then test the new POS.",
      explanation: "Check-in, setup, cables, and testing fill the 55-minute visit."
    },
    "monde-daily": {
      mode: "join", label: "Alert match", title: "Match the two VPG alerts",
      prompt: "Tap a VPG, then its alert. Match the full name, site, and status.",
      vpgs: [
        { id: "payroll", name: "Payroll-LAB", site: "Demo North", level: "Error" },
        { id: "orders", name: "Orders-LAB", site: "Demo South", level: "Warning" }
      ],
      alerts: [
        { id: "a1", name: "Payroll-LAB", site: "Demo North", level: "Warning", time: "08:10" },
        { id: "a2", name: "Orders-LAB", site: "Demo South", level: "Warning", time: "08:06" },
        { id: "a3", name: "Payroll-LAB-DR", site: "Demo North", level: "Error", time: "08:14" },
        { id: "a4", name: "Payroll-LAB", site: "Demo North", level: "Error", time: "08:02" }
      ],
      retry: "A newer warning doesn’t match a red VPG. Check the exact name and status.",
      explanation: "Payroll-LAB matches the 08:02 Error. Orders-LAB matches the 08:06 Warning."
    },
    "monde-monthly": {
      mode: "audit", label: "PDF check", title: "Which report needs a retry?",
      prompt: "Open each file and read the month inside. Pick the one to download again.",
      month: "November 2026",
      files: [
        { file: "Archive-November.pdf", vpg: "Archive-LAB", month: "October 2026" },
        { file: "Payroll-November.pdf", vpg: "Payroll-LAB", month: "November 2026" },
        { file: "Orders-November.pdf", vpg: "Orders-LAB", month: "November 2026" }
      ],
      retry: "Look at the month inside the PDF, even if the filename says November.",
      explanation: "Archive-November.pdf contains an October report. Retry Archive-LAB for November."
    },
    "viber-followup": {
      mode: "queue", label: "Ticket sorting", title: "Sort the shift tickets",
      prompt: "It’s Dec 2 at 10:00 AM. Tap a ticket and choose where it belongs.",
      lanes: [
        ["overdue", "Overdue"], ["near", "Due within 3 days"], ["verify", "Check closing date"]
      ],
      tickets: [
        { id: "900072", status: "Escalated", note: "Due Dec 2 at 9:00 AM", lane: "overdue" },
        { id: "900073", status: "Closed", note: "Closing date missing", lane: "verify" },
        { id: "900074", status: "Open", note: "Due Dec 4 at 10:00 AM", lane: "near" }
      ],
      retry: "Compare the deadlines with 10:00 AM. A blank closing date needs verification.",
      explanation: "#900072 is overdue. #900074 is due in two days. Verify the closing date for #900073."
    }
  };

  if (typeof module === "object" && module.exports) module.exports = puzzles;
  else window.SupportLabPuzzleBank = puzzles;
})();
