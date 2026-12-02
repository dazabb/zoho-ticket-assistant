(function () {
  "use strict";

  const cases = [
    {
      id: "planned-health-check",
      area: "Ticket intake",
      level: "L1",
      title: "The forwarded outage",
      summary: "Find the current request in a long email thread.",
      brief: "You’re on the SANDZ queue. A customer asks for help with a scheduled DR health check. The forwarded part of the email describes an old outage.",
      evidence: [
        ["Latest email · 09:10 PHT", "Please schedule a DR health check for Orion Distribution this Friday at 19:00 PHT. Production is running normally."],
        ["Older quoted reply", "Previous incident: a replication job stopped. The thread says service was restored."],
        ["Supported project", "The current request is covered by Orion Distribution’s Managed Services (MS) agreement."]
      ],
      decisions: [
        {
          prompt: "How should you classify the current ticket?",
          answer: 1,
          choices: [
            ["Incident, because the forwarded email mentions an outage.", "The quoted outage was resolved. Classify the work the customer is requesting now."],
            ["Request, because the customer is scheduling a health check.", "Correct. Planned work with no active disruption is a Request.", "The customer confirms the Friday window and says there is no active outage."],
            ["Incident, because a DR engineer needs to be involved.", "An assignment or escalation does not make a request an incident."]
          ]
        },
        {
          prompt: "Which subject best fits the service line and the requested work?",
          answer: 0,
          choices: [
            ["SANDZ-MSDCO-Orion Distribution-Scheduled DR Health Check", "Correct. The confirmed MS agreement calls for SANDZ-MSDCO, and the rest describes the planned work."],
            ["SANDZ-SI-Orion Distribution-Replication Outage", "SI is the wrong service line for this project. The subject also repeats the old incident."],
            ["DR issue — urgent", "The subject should name the customer and the actual request. The email provides no urgent outage evidence."]
          ]
        }
      ],
      writing: {
        title: "Write a client acknowledgment",
        prompt: "Draft a brief reply confirming what you received and what your team will do next.",
        checklist: ["Names the scheduled DR health check", "Includes Friday at 19:00 PHT", "Says the team will coordinate the work", "Avoids saying the work is already approved or completed"],
        example: "Hi team,\n\nWe received your request for a DR health check for Orion Distribution this Friday at 19:00 PHT. We’ll coordinate with the assigned engineer and confirm arrangements before the window.\n\nThank you."
      },
      reference: "SANDZ v2.3 subject rules and current-ticket Request/Incident guidance"
    },
    {
      id: "zoho-account-lookup",
      area: "Ticket intake",
      level: "L1",
      title: "Two names in the lookup",
      summary: "Match the correct customer and trace the original sender.",
      brief: "An AMTI colleague forwards an external customer email. You’re preparing a new SANDZ ticket, and Zoho shows two similar Account Names.",
      evidence: [
        ["Forwarded email", "From: training-forwarder@amti.com.ph\nSubject: Fwd: Harborline Retail nightly backup did not complete\n\n----- Forwarded message -----\nFrom: ops@harborline.example"],
        ["Current ticket details", "Customer Company Name: Harborline Retail\nAffected workload: HBR-RETAIL-APP01"],
        ["Verified training account reference", "HBR-RETAIL-APP01 → Harborline Retail - Sandz\nZoho suggestions: Harborline Retail Distribution - Sandz, Harborline Retail - Sandz"]
      ],
      decisions: [
        {
          prompt: "Which Channel and Ticket Source fit the original report?",
          answer: 2,
          choices: [
            ["Email · AMTI", "AMTI forwarded the email. The original sender is an external client."],
            ["Web · SANDZ", "The intake evidence is a copied email chain. Its original sender is outside SANDZ."],
            ["Email · CLIENT", "Correct. The original sender and the email headers establish both fields.", "You locate the original customer email. Its header confirms ops@harborline.example."]
          ]
        },
        {
          prompt: "Zoho returns one exact match for each similar name. What should you select?",
          answer: 1,
          choices: [
            ["The first result, Harborline Retail Distribution - Sandz.", "Search order is not evidence. The workload belongs to Harborline Retail."],
            ["The exact verified name, Harborline Retail - Sandz.", "Correct. The affected workload and the verified name agree.", "The lookup shows one exact verified match for Harborline Retail - Sandz."],
            ["Enter Harborline Retail as a new account.", "Use the verified registered account. If Zoho returns no exact match or duplicates, review it manually."]
          ]
        },
        {
          prompt: "What should happen after the new SANDZ form is filled?",
          answer: 0,
          choices: [
            ["Check the filled fields, including Level 1.5, before submitting manually.", "Correct. Level 1.5 is the new-ticket default; the agent reviews and submits in Zoho."],
            ["Submit automatically as soon as Account Name matches.", "The lookup only verifies one field. Zoho submission requires your review and action."],
            ["Change Support Level to Level 2 because any backup failure qualifies.", "Use the default for intake. A documented escalation or explicit change is a separate decision."]
          ]
        }
      ],
      writing: {
        title: "Write an intake note",
        prompt: "Explain why you chose this account and source so the next agent can verify your work.",
        checklist: ["Identifies the workload", "Names the verified Zoho Account Name", "Distinguishes the external sender from the internal forward", "Calls out anything still to verify before submitting"],
        example: "The report covers HBR-RETAIL-APP01, which maps to the verified account Harborline Retail - Sandz. The original sender is the client and AMTI forwarded the email, so Channel is Email and Ticket Source is CLIENT. Review the displayed Account Name and ticket details in Zoho before submitting."
      },
      reference: "SANDZ intake rules and Zoho extension v1.6.12 Account Name lookup"
    },
    {
      id: "veeam-offload",
      area: "Incident triage",
      level: "L1.5",
      title: "Capacity tier under pressure",
      summary: "Triage a Veeam offload failure with read-only evidence.",
      brief: "The customer shares a Veeam dashboard screenshot. One Scale-out Backup Repository (SOBR) offload job failed. Remote Support is unconfirmed.",
      evidence: [
        ["Veeam dashboard · 08:45 PHT", "Job: Nightly-Archive\nResult: Failed\nError: Storage pool full\nCapacity: 0 GB free in the offload target pool"],
        ["Impact so far", "The screenshot shows one failed job. The status of other jobs is unknown."]
      ],
      decisions: [
        {
          prompt: "Which Zoho category and subcategory match the visible fault?",
          answer: 0,
          choices: [
            ["Storage - Incident · Capacity Issue", "Correct. The explicit full pool and zero free space establish a storage capacity incident."],
            ["Backup - Incident · Restoration", "The alert shows an offload failure. It contains no restore request or restore failure."],
            ["Network - Incident · Network Connection", "The screenshot contains no network fault evidence."]
          ]
        },
        {
          prompt: "What should L1.5 do to confirm the scope?",
          answer: 2,
          choices: [
            ["Try logging into the customer console using a colleague’s access.", "Remote Support is unconfirmed. Ask the customer to share the approved read-only views.", "Direct console access is not available for this case."],
            ["Ask the customer to retry the offload immediately.", "A retry changes job state, and the pool is still full. Gather evidence and escalate first.", "The original screenshot remains the only confirmed evidence."],
            ["Ask for a screenshare of session history and the target capacity view.", "Correct. Record the job, exact error, timestamp and affected scope without changing settings.", "On the screenshare, the customer shows the same failure on a second offload job. Production impact remains unconfirmed."]
          ]
        },
        {
          prompt: "If the next action involves freeing space or retrying jobs, what is the right handoff?",
          answer: 1,
          choices: [
            ["Delete old backup data to free space, then retry.", "Deleting backup data can affect recovery and retention. L1.5 should escalate before any cleanup."],
            ["Send the evidence and confirmed scope to L2 or the assigned SE for direction.", "Correct. Include the exact error and distinguish confirmed symptoms from suspected cause."],
            ["Close the ticket because the dashboard already explains the root cause.", "The dashboard shows a full pool. It does not show why it filled or confirm recovery."]
          ]
        }
      ],
      writing: {
        title: "Write an L2 escalation",
        prompt: "Give L2 enough evidence to decide the next step. Include extra scope only if your route confirmed it.",
        checklist: ["Names Nightly-Archive and the 08:45 PHT alert", "Quotes the visible capacity error", "States what scope was confirmed and what remains unknown", "Requests L2 direction before changes"],
        example: "At 08:45 PHT, the Veeam dashboard showed Nightly-Archive failed with “Storage pool full” and 0 GB free on the target. Production impact is unconfirmed. No changes were made. Please advise on further evidence to collect and how to handle the full target before any retry or cleanup."
      },
      reference: "SANDZ Veeam offload triage guidance and exact Zoho dropdown options"
    },
    {
      id: "rackware-sync",
      area: "Incident triage",
      level: "L1.5",
      title: "A stopped replication wave",
      summary: "Read the RackWare alert and decide which ticket to update.",
      brief: "A RackWare Wave Sync alert reports a failed file-system delta for a protected host. Only one host is affected in the evidence you have.",
      evidence: [
        ["RackWare · 10:16 PHT", "Job RW-LAB-27 · Stage 2 · Demo-ERP-01\nC: delta sending timed out. D: completed."],
        ["Ticket queue", "#900041 is open for Demo-ERP-01 and the same RackWare sync issue. #900042 tracks a different host."],
        ["Impact check", "The service desk sees no evidence of a production outage or wider replication failures."]
      ],
      decisions: [
        {
          prompt: "Which classification best fits this alert?",
          answer: 2,
          choices: [
            ["BaaS · Backup - Incident · Reliability Issue", "RackWare Wave Sync is a disaster recovery replication workflow."],
            ["DRaaS · Disaster Recovery - Incident · Network Issue", "The category fits, but a transfer timeout alone does not prove a network fault."],
            ["DRaaS · Disaster Recovery - Incident · Performance Issue", "Correct. Performance Issue is an allowed suggestion for the documented delta-transfer timeout."]
          ]
        },
        {
          prompt: "Which ticket should you work on?",
          answer: 0,
          choices: [
            ["Verify the customer and update #900041 with the new alert.", "Correct. The open ticket already tracks the same workload and issue.", "Ticket #900041 contains the same workload and a previous RackWare timeout. The new alert adds a separate timestamp."],
            ["Open a duplicate ticket because the alert has a new timestamp.", "A new occurrence belongs in the verified existing ticket when it tracks the same open issue."],
            ["Use #900042 because it has the higher ticket number.", "That ticket tracks another host. Match the customer and workload, regardless of which ID is newer."]
          ]
        },
        {
          prompt: "Which severity is supported by the current impact evidence?",
          answer: 1,
          choices: [
            ["Sev1, because disaster recovery is involved.", "The product alone does not establish a critical business outage."],
            ["Sev3 / Medium as an initial suggestion. Confirm business impact.", "Correct. One affected host with no broader documented impact supports this starting point."],
            ["Sev2, because one file system timed out.", "A timeout documents a symptom. Confirm wider disruption before changing the severity."]
          ]
        }
      ],
      writing: {
        title: "Write a replication handoff",
        prompt: "Write an internal update for the verified ticket. Give the next engineer the exact failure and the current limits of the evidence.",
        checklist: ["Names #900041, Demo-ERP-01, and Stage 2", "Separates the C: timeout from the successful D: transfer", "States that wider impact is unconfirmed", "Asks L2 what read-only details to collect next"],
        example: "#900041 · RackWare Stage 2 job RW-LAB-27 on Demo-ERP-01. At 10:16 PHT, C: delta sending timed out. D: completed. No wider impact is documented. Please advise which session details to collect next. The alert alone does not establish the cause."
      },
      reference: "SANDZ L1.5 RackWare classification, severity, and duplicate-ticket rules"
    },
    {
      id: "onsite-pos",
      area: "Managed Services",
      level: "L1",
      title: "A new POS at the branch",
      summary: "Separate the company, work site, and engineer tasks.",
      brief: "The customer wants an onsite engineer to set up a new point-of-sale terminal. A previous message in the thread mentions a broken machine at another branch.",
      evidence: [
        ["Selected request", "Account Name: Northpoint Retail Group\nCustomer Company Name: blank\nStore: Northpoint Harbor Mall\nSerial Number: SIM-POS-74"],
        ["Customer instructions", "Set up one new POS and perform cable management at Unit 12, 18 Harbor Road, Demo City. Visit Saturday at 09:00 PHT."],
        ["Engineer packing note", "Bring an RJ45 kit and cable ties."]
      ],
      decisions: [
        {
          prompt: "What category and subject belong to this Managed Services ticket?",
          answer: 1,
          choices: [
            ["Incident · Broken POS at the old branch", "The earlier fault belongs to a different location. The selected request is for planned setup."],
            ["Request · Northpoint Harbor Mall POS setup (SIM-POS-74)", "Correct. Use the selected request and its serial number. The branch can supply the blank company field.", "The customer confirms the serial on the new POS and keeps the Saturday visit window."],
            ["Request · Generic POS support with no serial", "The request includes a specific serial number. Keeping it in the subject helps identify the device."]
          ]
        },
        {
          prompt: "Which values should move to the CSA?",
          answer: 2,
          choices: [
            ["Company Name: Northpoint Retail Group. Location Address: Demo City.", "Use the work site for Company Name and the full physical address for Location Address."],
            ["Tasks: Bring RJ45 kit and cable ties. Job Done: POS set up.", "A packing list is not the requested work. Job Done is completed after the visit."],
            ["Company Name: Northpoint Harbor Mall. Address: full street address. Tasks: POS setup and cable management.", "Correct. The CSA keeps the site and address separate and records the requested work."]
          ]
        }
      ],
      writing: {
        title: "Write the onsite engineer note",
        prompt: "Write a short work scope the assigned engineer can use to prepare for the visit.",
        checklist: ["Includes the branch, physical address, and visit time", "Identifies SIM-POS-74", "Lists POS setup and cable management", "Leaves completion and assignment status open"],
        example: "Scope for Saturday at 09:00 PHT at Northpoint Harbor Mall, Unit 12, 18 Harbor Road, Demo City. Set up one POS terminal (SIM-POS-74) and perform cable management. Please confirm the visit arrangements and record the work completed after the visit."
      },
      reference: "Managed Services v3.2.4 and CSA Generator field rules"
    },
    {
      id: "monde-daily",
      area: "Reporting",
      level: "L1",
      title: "Which alert belongs in the report?",
      summary: "Reconcile the current Zerto VPG status and alert history.",
      brief: "You’re checking the Monde Nissin daily report. A VPG (Virtual Protection Group) is red in the current export, but a warning appeared more recently.",
      evidence: [
        ["VPG Export.csv", "Payroll-LAB · Red · Demo recovery site · Actual RPO: 72 seconds"],
        ["Monitoring Alert.csv", "08:02 PHT · Payroll-LAB · Error · Journal history below SLA\n08:10 PHT · Payroll-LAB · Warning · Recovery site latency increased"],
        ["Separate alert", "08:12 PHT · ZVM · Management connection warning"]
      ],
      decisions: [
        {
          prompt: "Which alert represents Payroll-LAB in the VPG email summary?",
          answer: 0,
          choices: [
            ["The 08:02 Error for Payroll-LAB, which matches its current red status.", "Correct. Match the VPG name and the current severity before using the alert timestamp.", "The current export still shows Payroll-LAB as red. The yellow warning remains part of its history."],
            ["The 08:10 Warning, because it is the most recent VPG alert.", "The current VPG is red. The most recent warning does not represent its current error severity."],
            ["The 08:12 ZVM warning, because it is the latest row overall.", "The ZVM alert is a separate management alert. It does not count as a Payroll-LAB VPG alert."]
          ]
        },
        {
          prompt: "How should 72 seconds of Actual RPO be reported?",
          answer: 1,
          choices: [
            ["72 minutes", "The Zerto export supplies seconds. Treating it as minutes overstates the value."],
            ["1 minute and 12 seconds", "Correct. RPO values of 60 seconds or longer are shown in minutes or hours when appropriate."],
            ["1 hour and 12 minutes", "Convert the seconds before writing the summary."]
          ]
        }
      ],
      writing: {
        title: "Write a daily report summary",
        prompt: "Summarize the red VPG and its evidence in one or two lines. Keep the ZVM warning separate.",
        checklist: ["Names Payroll-LAB and its recovery site", "Uses the current red status and matching error", "Shows the RPO in minutes and seconds", "Avoids implying recovery or a confirmed cause"],
        example: "At the Demo recovery site, Payroll-LAB is red. The matching VPG error at 08:02 PHT reports journal history below SLA. Actual RPO is 1 minute and 12 seconds. A separate ZVM management warning is available for review."
      },
      reference: "Monde Nissin daily reporting guide, current VPG alert matching, and v2.3 RPO formatting"
    },
    {
      id: "monde-monthly",
      area: "Reporting",
      level: "L1.5",
      title: "One PDF is still missing",
      summary: "Run a full-month Zerto export and recover a failed download.",
      brief: "You need the original monthly Recovery Point Objective (RPO) PDFs for November. The Zerto date picker currently shows a rolling 30-day range.",
      evidence: [
        ["Requested reporting period", "November 1–30, 2026"],
        ["Tool path", "Microsoft Edge · Zerto Analytics → Reporting → RPO · MAU toolbar icon"],
        ["Practice download inventory", "3 VPGs: Payroll-LAB, Orders-LAB, Archive-LAB"]
      ],
      decisions: [
        {
          prompt: "How should you start the download queue?",
          answer: 2,
          choices: [
            ["Leave the rolling 30-day range selected and click MAU.", "The report needs November 1 through November 30, even when a rolling range has 30 days."],
            ["Upload the daily alert CSV and use the daily email preview as a PDF.", "The monthly workflow downloads original RPO History PDFs from Zerto Reporting."],
            ["Select the full November calendar month in Zerto, then click MAU in Edge.", "Correct. Keep the Zerto Reporting tab open while the queue runs.", "Queue result: Payroll-LAB and Orders-LAB downloaded. Archive-LAB timed out."]
          ]
        },
        {
          prompt: "On the full-month run, the queue shows 2 of 3 complete and Archive-LAB failed. What should you do?",
          answer: 0,
          choices: [
            ["Check the selected month, use Retry Failed, and verify the resulting PDFs.", "Correct. Retry targets incomplete items. Check the month and VPG names before marking the export complete.", "Retry completes Archive-LAB. All three original PDFs are visible for the requested month."],
            ["Rename one of the downloaded PDFs to Archive-LAB.", "The files must match the actual VPG and month. A renamed duplicate does not replace the missing report."],
            ["Mark the batch complete because two downloads worked.", "Report the missing VPG and retry it before calling the batch complete.", "Archive-LAB remains missing until the failed item is recovered."]
          ]
        }
      ],
      writing: {
        title: "Write a monthly report handover",
        prompt: "Tell your teammate the month, which files are ready, and what still needs checking based on your queue outcome.",
        checklist: ["States November 2026", "Separates completed PDFs from missing or retried items", "Includes Downloads/MAU/Monde-2026-11-RPO", "Asks the next person to verify the month and VPG names"],
        example: "November 2026 RPO PDFs are in Downloads/MAU/Monde-2026-11-RPO. Payroll-LAB and Orders-LAB downloaded. Archive-LAB timed out on the first attempt. If it is still missing after retry, flag it in the handover. Verify the VPG names and November dates inside the available PDFs."
      },
      reference: "Monde monthly RPO downloads guide and current Edge retry workflow"
    },
    {
      id: "viber-followup",
      area: "Reporting",
      level: "L1",
      title: "Yesterday’s Viber update",
      summary: "Reconcile stale messages with the current Zoho CSV.",
      brief: "It’s December 2 at 10:00 PHT. You’re preparing the Viber follow-up using a current Zoho CSV and yesterday’s copied update.",
      evidence: [
        ["Current Zoho row #900072", "Status: Escalated to Sandz\nAssigned: Demo Support\nDue: December 2 at 09:00 PHT"],
        ["Current Zoho row #900073", "Status: Closed\nClosed Time: blank"],
        ["Yesterday’s Viber message", "#900072 · Work in progress, waiting for logs\n#900073 · Due December 2 at 08:00 PHT"]
      ],
      decisions: [
        {
          prompt: "Where does #900072 belong in the Viber update?",
          answer: 1,
          choices: [
            ["Work in Progress, because yesterday’s update says so.", "The current CSV takes priority for status and due date. An older remark may still help if verified."],
            ["Overdue, using the current CSV due time.", "Correct. The due time passed at 09:00 PHT. Escalated status does not remove the overdue follow-up.", "The assigned team confirms it is still waiting for the customer’s logs."],
            ["Nearing overdue, because it was escalated.", "The due time is already past. Escalation does not reset the deadline."]
          ]
        },
        {
          prompt: "Can #900073 be included under tickets closed on December 2?",
          answer: 2,
          choices: [
            ["Yes. The ticket is currently Closed, so it must have closed today.", "Current status alone does not establish the date of closure."],
            ["Yes. Use the December 2 due time as the closing time.", "A due time is not a closure timestamp."],
            ["Verify Closed Time in Zoho before counting it as closed today.", "Correct. Use a confirmed dated closure. Keep the entry out of the same-day total until verified."]
          ]
        }
      ],
      writing: {
        title: "Write the shift follow-up",
        prompt: "Write two short lines for the next shift. Call out the overdue action and the missing closing evidence.",
        checklist: ["Names #900072 and the passed 09:00 PHT deadline", "Notes what to follow up with the assigned team", "Shows #900073 as Closed with date unverified", "Keeps #900073 out of the same-day total"],
        example: "#900072 · Overdue since 09:00 PHT. Follow up with Demo Support on the outstanding logs and next update.\n#900073 · Zoho shows Closed, with no Closed Time in the CSV. Verify the closure date before counting it in today’s update."
      },
      reference: "Viber Follow-up v1.5, current CSV precedence and confirmed closure time"
    }
  ];

  if (typeof module === "object" && module.exports) module.exports = cases;
  else window.OPDESK_CASES = cases;
})();
