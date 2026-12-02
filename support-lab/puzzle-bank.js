(function () {
  "use strict";

  const puzzles = {
    "planned-health-check": {
      mode: "timeline", label: "Log terminal", title: "Normalize the shift logs",
      prompt: "Type the event IDs or click rows to add them in chronological order. Convert UTC to PHT (UTC+8), then identify the event that starts the current ticket.",
      events: [
        { id: "L7", stamp: "Dec 2 · 09:10 PHT", iso: "2026-12-02T09:10:00+08:00", text: "Customer requests Friday’s DR health check." },
        { id: "L2", stamp: "Dec 1 · 16:03 UTC", iso: "2026-12-01T16:03:00Z", text: "Night monitor records a healthy replication check." },
        { id: "L9", stamp: "Dec 1 · 18:20 PHT", iso: "2026-12-01T18:20:00+08:00", text: "Replication service restored on the older incident." },
        { id: "L4", stamp: "Dec 2 · 01:05 UTC", iso: "2026-12-02T01:05:00Z", text: "Night shift hands over the restored incident." },
        { id: "L3", stamp: "Dec 1 · 23:55 PHT", iso: "2026-12-01T23:55:00+08:00", text: "Operations takes the older incident out of the active queue." }
      ],
      opening: "L7",
      hint: "A late UTC timestamp may roll into the following PHT day. Find the record that introduces the new work.",
      explanation: "L2 is December 2 at 00:03 PHT and L4 is 09:05 PHT. L7 starts the new request. The earlier recovery records describe a separate incident."
    },
    "zoho-account-lookup": {
      mode: "lookup", label: "Account resolver", title: "Resolve the ambiguous lookup",
      prompt: "Search the account directory. Use the ticket layout and exact affected workload to isolate one verified record, then attach it to the draft.",
      layouts: ["SANDZ", "Managed Shared Service"],
      target: { layout: "SANDZ", workload: "HBR-RETAIL-APP01" },
      accounts: [
        { id: "AC-184", name: "Harborline Retail - Sandz", alias: "Harborline Retail", layout: "SANDZ", workload: "HBR-RETAIL-APP01" },
        { id: "AC-207", name: "Harborline Retail - Sandz", alias: "Harborline Retail", layout: "SANDZ", workload: "HBR-RETAIL-APP01-DR" },
        { id: "AC-501", name: "Harborline Retail", alias: "Harborline Retail", layout: "Managed Shared Service", workload: "HBR-RETAIL-APP01" },
        { id: "AC-411", name: "Harborline Retail Distribution - Sandz", alias: "Harborline Distribution", layout: "SANDZ", workload: "HBR-DIST-APP01" }
      ],
      hint: "One result shares the exact display name and another shares the workload. Cross-check both the full workload ID and the department.",
      explanation: "AC-184 is the only record for HBR-RETAIL-APP01 in the SANDZ layout. Display names and prefixes alone do not establish the correct account."
    },
    "veeam-offload": {
      mode: "triage", label: "Triage budget", title: "Spend three diagnostic checks",
      prompt: "You can request three read-only views in this practice shift. Build a handoff that proves the current failure, counts affected jobs, and distinguishes customer impact from assumptions.",
      limit: 3,
      views: [
        ["history", "Offload session history", "08:45 Nightly-Archive failed. 08:52 Weekly-Tier failed on the same target. Other jobs in this view completed."],
        ["retention", "Retention policy", "Policy remains at 30 days. This screen contains no result for the failing offload session."],
        ["capacity", "Target pool capacity", "Archive target · 0 GB free. Both failed sessions show Storage pool full."],
        ["inventory", "Backup server inventory", "The backup host and version are visible. This view does not show customer impact or target capacity."],
        ["impact", "Customer impact update", "Customer has not confirmed any production outage. Two offload jobs are affected in the visible history."]
      ],
      required: ["history", "capacity", "impact"],
      fields: [
        { label: "Confirmed failure", options: [["network", "Network outage"], ["capacity", "Target pool had no free space"], ["policy", "Retention policy change"]], answer: "capacity" },
        { label: "Affected jobs seen", options: [["one", "One job"], ["two", "Two jobs"], ["all", "All jobs"]], answer: "two" },
        { label: "Production impact", options: [["down", "Confirmed outage"], ["healthy", "Confirmed unaffected"], ["unknown", "Unconfirmed"]], answer: "unknown" }
      ],
      hint: "Find a view for the failure condition, one for the affected jobs, and one that addresses what the customer experienced.",
      explanation: "The target is full, two offload jobs failed, and production impact is unconfirmed. Send those facts to L2 before any change."
    },
    "rackware-sync": {
      mode: "trace", label: "Replication path trace", title: "Trace both Stage 2 paths",
      prompt: "Build one chain to the first confirmed C: failure and one to the successful D: outcome. Each hop must be supported by the Stage 2 log.",
      nodes: {
        source: { text: "Demo-ERP-01", next: ["old", "c-delta", "d-delta"] },
        old: { text: "Stage 1 snapshot", next: ["old-done"] },
        "old-done": { text: "Previous stage completed", next: [] },
        "c-delta": { text: "Stage 2 · C: delta", next: ["c-send", "network"] },
        "c-send": { text: "C: send started", next: ["timeout", "d-applied"] },
        timeout: { text: "C: transfer timed out", next: [] },
        network: { text: "Network outage reported", next: [] },
        "d-delta": { text: "Stage 2 · D: delta", next: ["d-send", "network"] },
        "d-send": { text: "D: transfer sent", next: ["d-applied", "timeout"] },
        "d-applied": { text: "D: transfer completed", next: [] }
      },
      routes: [
        { label: "Failed file system", answer: ["source", "c-delta", "c-send", "timeout"] },
        { label: "Successful file system", answer: ["source", "d-delta", "d-send", "d-applied"] }
      ],
      hint: "The same source host has two file-system results. Keep them separate, and stop the C: chain at the first visible error.",
      explanation: "Stage 2 reached C: send before timing out. D: completed. The alert does not establish a cause such as network, storage, or permissions."
    },
    "onsite-pos": {
      mode: "schedule", label: "Visit scheduler", title: "Build the 55-minute POS visit",
      prompt: "Plan a 09:00–09:55 visit. Check in first, fit the requested POS setup and cable management after setup, then finish with a startup and print check. Keep packing and the other branch’s work out of the onsite schedule.",
      startMinute: 540,
      limit: 55,
      tasks: [
        { id: "test", text: "Startup and receipt print test", duration: 10 },
        { id: "old-pos", text: "Diagnose the old POS at the other branch", duration: 20 },
        { id: "setup", text: "Set up SIM-POS-74", duration: 25 },
        { id: "check-in", text: "Check in and verify the branch and serial", duration: 5 },
        { id: "pack", text: "Pack the RJ45 kit and cable ties", duration: 10 },
        { id: "cables", text: "Perform cable management", duration: 15 },
        { id: "inventory", text: "Inventory every register in the branch", duration: 20 }
      ],
      answer: ["check-in", "setup", "cables", "test"],
      hint: "Verify the device before working on it. Tidy the installed cables before testing. The onsite window covers four items.",
      explanation: "Check-in takes 5 minutes, setup 25, cable management 15, and testing 10. That fills the 55-minute window with the new POS scope."
    },
    "monde-daily": {
      mode: "join", label: "Alert cross-match", title: "Wire the Zerto report rows",
      prompt: "Wire each VPG to the newest alert with the same full name, recovery site, and current severity. Use No matching alert where the export supplies none. Management alerts stay out of the VPG summary.",
      vpgs: [
        { id: "payroll", name: "Payroll-LAB", site: "Demo North", level: "Error" },
        { id: "orders", name: "Orders-LAB", site: "Demo South", level: "Warning" },
        { id: "archive", name: "Archive-LAB", site: "Demo South", level: "Error" }
      ],
      alerts: [
        { id: "a1", name: "Payroll-LAB", site: "Demo North", level: "Warning", time: "08:10", kind: "VPG" },
        { id: "a2", name: "Orders-LAB", site: "Demo South", level: "Warning", time: "08:06", kind: "VPG" },
        { id: "a3", name: "Payroll-LAB-DR", site: "Demo North", level: "Error", time: "08:14", kind: "VPG" },
        { id: "a4", name: "Payroll-LAB", site: "Demo North", level: "Error", time: "08:02", kind: "VPG" },
        { id: "a5", name: "Payroll-LAB", site: "Demo South", level: "Error", time: "08:15", kind: "VPG" },
        { id: "a6", name: "Archive-LAB", site: "Demo South", level: "Warning", time: "08:03", kind: "VPG" },
        { id: "a7", name: "Payroll-LAB", site: "Demo North", level: "Error", time: "07:58", kind: "VPG" },
        { id: "a8", name: "ZVM management", site: "Demo South", level: "Warning", time: "08:12", kind: "ZVM" }
      ],
      hint: "Compare name, site, and severity before looking at the timestamp. A newer Warning can be the wrong severity.",
      explanation: "Payroll-LAB uses the 08:02 Error at Demo North. Orders-LAB uses the 08:06 Warning at Demo South. Archive-LAB has no matching Error."
    },
    "monde-monthly": {
      mode: "audit", label: "PDF audit desk", title: "Audit the downloaded report folder",
      prompt: "Inspect the VPG and period inside each PDF. Accept exactly one full November report per expected VPG, set aside the rest, and queue the missing VPG for retry.",
      start: "Nov 1, 2026",
      end: "Nov 30, 2026",
      manifest: ["Payroll-LAB", "Orders-LAB", "Archive-LAB"],
      files: [
        { id: "r1", file: "Archive-November.pdf", vpg: "Archive-LAB", start: "Oct 1, 2026", end: "Oct 31, 2026" },
        { id: "r2", file: "Payroll-November.pdf", vpg: "Payroll-LAB", start: "Nov 1, 2026", end: "Nov 30, 2026" },
        { id: "r3", file: "Archive-LAB.pdf", vpg: "Archive-LAB-DR", start: "Nov 1, 2026", end: "Nov 30, 2026" },
        { id: "r4", file: "Orders-November.pdf", vpg: "Orders-LAB", start: "Nov 1, 2026", end: "Nov 30, 2026" },
        { id: "r5", file: "Payroll-November (1).pdf", vpg: "Payroll-LAB", start: "Nov 1, 2026", end: "Nov 30, 2026" },
        { id: "r6", file: "Archive-30days.pdf", vpg: "Archive-LAB", start: "Oct 29, 2026", end: "Nov 27, 2026" }
      ],
      hint: "If two files have identical VPG and period values, keep either one. Compare the retry list with the remaining gaps in the manifest.",
      explanation: "The folder contains valid Payroll and Orders reports. Either Payroll copy will do. None of the Archive files matches the expected VPG and full month, so retry Archive-LAB."
    },
    "viber-followup": {
      mode: "queue", label: "Shift board", title: "Run the two-shift follow-up board",
      prompt: "Select a ticket and destination, or drag it with a mouse. Run both snapshots using the latest status, verified closing time, and 72-hour deadline window. The active rows are assigned ordinary-severity tickets.",
      lanes: [
        ["overdue", "Overdue"], ["near", "Nearing overdue"], ["open", "Open later"],
        ["verify", "Verify closure"], ["closed", "Closed this day"], ["archive", "Closed earlier"]
      ],
      snapshots: [
        {
          label: "Dec 2 · 10:00 PHT", at: "2026-12-02T10:00:00+08:00",
          tickets: [
            { id: "900072", status: "Escalated", due: "2026-12-02T09:00:00+08:00" },
            { id: "900073", status: "Closed" },
            { id: "900074", status: "Open", due: "2026-12-04T10:00:00+08:00" },
            { id: "900075", status: "Open", due: "2026-12-05T14:00:00+08:00" },
            { id: "900076", status: "Open", due: "2026-12-02T18:00:00+08:00" }
          ]
        },
        {
          label: "Dec 3 · 08:00 PHT", at: "2026-12-03T08:00:00+08:00",
          tickets: [
            { id: "900072", status: "Closed", closed: "2026-12-03T07:30:00+08:00" },
            { id: "900073", status: "Closed", closed: "2026-12-01T17:00:00+08:00" },
            { id: "900074", status: "Open", due: "2026-12-04T10:00:00+08:00" },
            { id: "900075", status: "Open", due: "2026-12-05T14:00:00+08:00" },
            { id: "900076", status: "Open", due: "2026-12-02T18:00:00+08:00" }
          ]
        }
      ],
      hint: "Compare due timestamps with the current snapshot. A closed ticket without a verified closing timestamp belongs in verification.",
      explanation: "The later CSV moves #900072 to today’s closures, confirms #900073 closed earlier, and makes #900076 overdue."
    }
  };

  if (typeof module === "object" && module.exports) module.exports = puzzles;
  else window.SupportLabPuzzleBank = puzzles;
})();
