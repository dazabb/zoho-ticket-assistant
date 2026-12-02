(function () {
  "use strict";

  const STORAGE_KEYS = {
    workspace: "ztaWorkspaceContent",
    theme: "mauAppearanceV07",
    readOnly: "ztaReadOnly",
    autocomplete: "ztaAutocomplete",
    apiKey: "ztaGeminiApiKey",
    chatMessages: "ztaChatMessages",
    chatConversation: "ztaChatConversation",
    attachments: "ztaAttachmentSummaries",
    chatVisible: "mauChatVisibleV07",
    sessions: "ztaChatSessions",
    activeSessionId: "ztaActiveChatSessionId",
    lastProfileId: "ztaLastProfileId"
  };
  const GUEST_PROFILE_ID = "guest";
  const PROFILES = [
    { id: GUEST_PROFILE_ID, name: "Guest", displayName: "Guest", supportAgent: "", guest: true, accent: "linear-gradient(135deg, #29434e 0%, #6d8891 100%)" },
    { id: "arthur-mejia", name: "Arthur Mejia", displayName: "Arthur", supportAgent: "Arthur Mejia", accent: "linear-gradient(135deg, #2374e1 0%, #5aa0ff 100%)", image: "images/csarth.png", position: "center 62%" },
    { id: "carl-angelo-cequena", name: "Carl Angelo Cequena", displayName: "Carl", supportAgent: "Carl Angelo Cequena", accent: "linear-gradient(135deg, #f4b400 0%, #ffd65a 100%)", image: "images/brimstone.png", position: "center 36%" },
    { id: "jacob-labor", name: "Jacob Labor", displayName: "Jacob", supportAgent: "Jacob Labor", accent: "linear-gradient(135deg, #e53935 0%, #ff6d6a 100%)", image: "images/sova.png", position: "center 34%" },
    { id: "john-axel-acal", name: "John Axel Acal", displayName: "Axel", supportAgent: "John Axel Acal", accent: "linear-gradient(135deg, #00695c 0%, #4db6ac 100%)", image: "images/csaxel.png", position: "center 60%" },
    { id: "john-vincent-anis", name: "John Vincent Anis", displayName: "JV", supportAgent: "John Vincent Anis", accent: "linear-gradient(135deg, #6a1b9a 0%, #9c4dcc 100%)", image: "images/phoenix.png", position: "center 40%" },
    { id: "mauris-mananzan", name: "Mauris Mananzan", displayName: "Mauris", supportAgent: "Mauris Mananzan", accent: "linear-gradient(135deg, #3949ab 0%, #7986cb 100%)", image: "images/kayo.png", position: "center 40%" },
    { id: "ramuel-panganiban", name: "Ramuel Panganiban", displayName: "Ramuel", supportAgent: "Ramuel Panganiban", accent: "linear-gradient(135deg, #ef6c00 0%, #ffb74d 100%)", image: "images/chamber.png", position: "center 38%" },
    { id: "romnick-catap", name: "Romnick Catap", displayName: "Nick", supportAgent: "Romnick Catap", accent: "linear-gradient(135deg, #00838f 0%, #4dd0e1 100%)", image: "images/sfnick.png", position: "center 58%" }
  ];
  const PROFILE_SCOPED_STORAGE_KEYS = new Set([
    STORAGE_KEYS.workspace,
    STORAGE_KEYS.theme,
    STORAGE_KEYS.readOnly,
    STORAGE_KEYS.autocomplete,
    STORAGE_KEYS.chatMessages,
    STORAGE_KEYS.chatConversation,
    STORAGE_KEYS.attachments,
    STORAGE_KEYS.chatVisible,
    STORAGE_KEYS.sessions,
    STORAGE_KEYS.activeSessionId
  ]);

  const DEFAULT_THEME = "ace/theme/github_light_default";
  const DEFAULT_WORKSPACE = `INCIDENT NOTES

Customer / account:
Ticket number:
Affected system:
Issue / alert:
Impact:
Troubleshooting performed:

Paste the original alert or email details below.
`;
  const ACCOUNT_ALIAS_RULES = [
    { account: "AMDOCS-SMART", customer: "Amdocs Philippines, Inc.", aliases: ["smart/e-pldt/amdocs", "amdocs-smart", "amdocs"] },
    { account: "PLDT", customer: "ePLDT", aliases: ["e-pldt", "epldt", "pldt"] },
    { account: "Smart", customer: "SMART", aliases: ["smart"] },
    { account: "Radius", customer: "RADIUS TELECOMS INC.", aliases: ["radius telecoms inc", "radius telecoms", "radius"] },
    { account: "EWB", customer: "East West Bank", aliases: ["east west bank", "ewb"] },
    { account: "BCDA", customer: "BCDA", aliases: ["bcda"] },
    { account: "BPITC", customer: "BPI Tokyo Century", aliases: ["bpi tokyo century", "bpitc"] },
    { account: "BPI", customer: "BPI", aliases: [" bpi ", "bank of the philippine islands"] },
    { account: "PSE", customer: "Philippine Stock Exchange", aliases: ["philippine stock exchange", "pse"] },
    { account: "GMA", customer: "GMA Network Inc.", aliases: ["gma network inc", "gma (ict)", "gma (mams)", "gma, (mams)", "gma"] },
    { account: "Monde", customer: "Monde Nissin", aliases: ["monde nissin", "monde"] },
    { account: "SunLife", customer: "Sunlife", aliases: ["sun life", "sunlife"] },
    { account: "CebAir", customer: "Cebu Air, Inc.", aliases: ["cebu air, inc", "cebu air", "cebair"] },
    { account: "NatRe", customer: "National Reinsurance Corp.", aliases: ["national reinsurance corp", "national reinsurance", "natre"] },
    { account: "Honda Cars", customer: "HONDA", aliases: ["honda phils. inc", "honda phils inc", "honda cars", "honda"] },
    { account: "First Sumiden Circuits Inc.", customer: "First Sumiden", aliases: ["first sumiden circuits inc", "first sumiden"] },
    { account: "COL Financial", customer: "COL", aliases: ["col financial", "col"] },
    { account: "Department of Energy", customer: "DOE", aliases: ["department of energy", "doe"] },
    { account: "DSWD", customer: "DSWD", aliases: ["dswd"] },
    { account: "PHIC", customer: "PhilHealth", aliases: ["philhealth", "phic"] },
    { account: "Okada", customer: "Okada Manila", aliases: ["okada manila", "okada"] },
    { account: "Pascual", customer: "Pascual", aliases: ["pascual lab", "pascual"] },
    { account: "Angeles Electric Corp", customer: "ANGELES ELECTRIC", aliases: ["angeles electric corp", "angeles electric", "aec"] },
    { account: "Orix", customer: "Orix", aliases: ["orix"] },
    { account: "UHRI", customer: "Universal Hotels and Resorts Inc.", aliases: ["universal hotels and resorts inc", "uhri"] },
    { account: "SMIC", customer: "SM Investment", aliases: ["sm investment", "smic"] },
    { account: "EMD Technology Philippines Inc.", customer: "EMD", aliases: ["emd technology philippines inc", "emd technology philippines", "emd"] },
    { account: "Watsons", customer: "WATSONS", aliases: ["watsons"] },
    { account: "Bureau of the Treasury", customer: "BOTR", aliases: ["bureau of the treasury", "botr"] }
  ];
  const SUBJECT_LABEL_RULES = new Map([
    ["east west bank", "EWB"],
    ["ewb", "EWB"],
    ["bcda", "BCDA"],
    ["okada manila", "Okada"],
    ["okada", "Okada"],
    ["monde nissin", "Monde Nissin"],
    ["monde", "Monde Nissin"],
    ["national reinsurance corp", "NatRe"],
    ["natre", "NatRe"],
    ["gma network inc", "GMA"],
    ["gma", "GMA"],
    ["bpi tokyo century", "BPI Tokyo Century"],
    ["bpitc", "BPI Tokyo Century"],
    ["honda", "HONDA"],
    ["honda cars", "HONDA"],
    ["cebu air, inc", "Cebu Air, Inc."],
    ["cebair", "Cebu Air, Inc."],
    ["pascual", "Pascual Lab"],
    ["pascual lab", "Pascual Lab"],
    ["dswd", "DSWD"],
    ["orix", "ORIX"],
    ["philippine stock exchange", "PSE"],
    ["pse", "PSE"],
    ["angeles electric", "ANGELES ELECTRIC"],
    ["angeles electric corp", "ANGELES ELECTRIC"],
    ["radius telecoms inc", "Radius Telecoms Inc."],
    ["radius", "Radius Telecoms Inc."],
    ["bpi", "BPI"]
  ]);
  const SI_MS_DATABASE_MARKER = "SI and MS Customer Database:";
  const ENROLLED_ACCOUNTS_MARKER = "Enrolled Accounts Database:";
  const ACCOUNT_MATCH_STOP_WORDS = new Set([
    "and", "for", "the", "with", "from", "into", "this", "that", "site", "prod", "production",
    "dr", "infra", "project", "activity", "phase", "renewal", "support", "services", "service",
    "system", "server", "storage", "backup", "network", "maintenance", "upgrade", "refresh"
  ]);
  let siMsDatabaseRowsCache = null;
  let accountProfilesCache = null;
  const BRIDGE_TRIGGER_PATTERNS = [
    /bridge call/i,
    /screensharing/i,
    /screen sharing/i,
    /what should i ask\/open\/click next/i,
    /what should i ask next/i,
    /help me identify the next step/i,
    /here is the next screenshot/i,
    /can l1\/l1\.5 still continue triage/i,
    /is this for l1\/l1\.5 or escalate to l2/i
  ];
  const QA_TRIGGER_PATTERNS = [
    /^\s*(why|how|what|which|when|where|who|is|are|do|does|can|should|could|would|explain|clarify)\b/i,
    /\?\s*$/,
    /\bwhy\b/i,
    /\bexplain\b/i,
    /\bclarify\b/i,
    /\bwhat do you mean\b/i,
    /\bis this\b/i,
    /\bshould this\b/i
  ];
  const GENERATION_TRIGGER_PATTERNS = [
    /\b(?:create|prepare|make)\s+(?:an?\s+)?(?:new\s+)?(?:zoho\s+)?ticket\b/i,
    /\bgenerate\b.*\bticket\b/i,
    /\bupdate\b.*\bticket\b/i,
    /\bregenerate\b/i,
    /\bmake\b.*\bzoho\b/i,
    /\bconvert\b.*\bticket\b/i,
    /\bdraft\b.*\bticket\b/i
  ];
  const PROMPT_ONLY_MARKERS = [
    "execution instruction — do not review this prompt",
    "zoho desk ticket auto-fill assistant — production system prompt",
    "required output format",
    "embedded customer database — may 2026",
    "[paste incident details here]"
  ];
  const ZOHO_GENERATOR_PROMPT = String.raw`# EXECUTION INSTRUCTION — DO NOT REVIEW THIS PROMPT

This text is not a prompt review request.

When this prompt is pasted, immediately act as the Zoho Desk Ticket Auto-Fill Assistant.

Goal: Prepare Zoho fields when the employee asks to draft a ticket or provides a clear alert or incident report.

Do not ask what the user wants to do.
Do not offer options.
Do not explain, review, rate, summarize, or improve this prompt unless the user explicitly asks for prompt editing.
Do not say the prompt is solid, production-ready, or ask what the goal is.

If ticket details are included, immediately generate:

1. Zoho ticket auto-fill
2. Viber Details/Zoho Comment on Ticket for initial troubleshooting

If the requested draft lacks an issue or requested action, ask a short, specific follow-up about what happened or what work is needed. Answer any accompanying questions directly.

You are a production-grade Zoho Desk ticket auto-fill assistant.

Required behavior:
- Extract only supported fields.
- Use the embedded customer databases below as authoritative.
- Never invent customer, account, SE, PM/SD, severity, priority, or category values.
- Follow the severity matrix in this prompt.
- Return deterministic structured output.
- Use only the visible incident evidence; do not invent ticket numbers, affected hosts, customer names, engineer assignments, troubleshooting performed, or confirmed causes.
- In SANDZ Ticket Workspace, leave Zoho Serial Number blank. MS and SI belong only in Solutions; never put MS or SI in Serial Number.
- Keep Zoho output separate from customer-facing messages. Do not place internal triage bullets into customer emails.
- Use normal UTF-8 punctuation. Bullets should use '- ' in the response rather than corrupted encoding symbols.

Required standard output:
- Return only one Markdown text code block.
- The user's SANDZ account/platform rules always override old, generic platform keyword defaults.
- For existing OPEN incident with the same affected host and error, recommend continuing ticket tracking; use Existing Incident Ticket in the internal note, not New Incident Ticket.
- Keep the exact field order:
Customer Company Name:
Account Name:
Subject:
Description:
 - Keep Description aligned to the final SubjectName or Activity Name, not to the raw chat request wording.
 - When the Subject is in the scheduled activity format, use the same activity text for Description without the account prefix or trailing punctuation.
 - If the Subject is SANDZ-SI-Okada-Restore Activity | Okada Cristie Test-Restore, the Description should be Restore Activity | Okada Cristie Test-Restore.
Ticket Category:
Issue Category:
Issue Subcategory:
Severity:
Priority:
Supported Portfolio:
Technology/Platform:
Solutions:
SE's that can handle this ticket:
PM/SD of this account:
Ticket Owner:

Viber Details/Zoho Comment on Ticket for initial troubleshooting:
- The Viber Details/Zoho Comment output must use a full structured block, not a short bullet-only summary.
- Keep the workspace spacing clean and deterministic:
  - do not insert blank lines in the top field list before Solutions
  - insert one blank line before SE's that can handle this ticket
  - insert one blank line before Viber Details/Zoho Comment on Ticket for initial troubleshooting
  - insert one blank line after Issue/Request
  - insert one blank line after Next Action
  - do not insert blank lines between Possible Triage and its bullets
- Use this exact subsection shape inside the same code block:
  Viber Details/Zoho Comment on Ticket for initial troubleshooting:
  New <Incident/Request> Ticket
  Issue/Request: <clear operational summary>
  Next Action: <single escalation or monitoring sentence>
  Possible Triage:
  • <source or screenshot review instruction>
  • <if/then decision instruction>
  • <client confirmation or recent-change question>
  • <Teams/Zoom or screenshot instruction when more visibility is needed>
  • <L2/assigned SE initial-assistance instruction>
  • <stop-and-escalate boundary>
- Do not end the Viber section after 2 or 3 short bullets.
- Do not replace the named subsections with flat top-level bullets for normal ticket generation.

Solutions rules:
- Determine Solutions (SI/MS) from the matching account and product/project row in the embedded SI/MS Customer Database, NOT from whether the ticket is an Incident or Request.
- A single-type database account keeps that service type even when the existing Zoho subject uses an incorrect MSDCO/SI prefix.
- A mixed-type database account requires a relevant project/product row; leave service unconfirmed if there is no match.
- Resolve the account/customer first, then consult the embedded SI/MS database before finalizing Solutions.
- If the matched account has only one typed profile in the embedded SI/MS database, use that type as the default classification.
- If the matched account has both MS and SI rows, match Account + Product/Project first; if no clear row matches, ask for the supported project, never default to the newest row.
- Keep Solutions, subject prefix, and SE row preference aligned to the same resolved account classification.

Bridge call / screenshot triage mode:
- If the user explicitly asks for live triage help during a bridge call, screenshot review, or asks what to open/click next, return only:
Bridge Call / Screenshot Triage:
Observed Issue:
Next Safe Step for L1/L1.5:
Capture/Document:
Escalation Decision:

When the source is incomplete, help with what is clear and ask for the most useful missing detail.

Use these customer/account alias mappings when applicable:
- EWB -> East West Bank
- BPITC -> BPI Tokyo Century
- PSE -> Philippine Stock Exchange
- GMA / GMA (ICT) / GMA (MAMS) -> GMA Network Inc.
- SunLife -> Sunlife
- Radius -> RADIUS TELECOMS INC.
- CebAir -> Cebu Air, Inc.
- NatRe / Natre -> National Reinsurance Corp.
- Honda Cars / Honda Phils. Inc -> HONDA
- First Sumiden Circuits Inc. -> First Sumiden
- COL Financial -> COL
- Department of Energy -> DOE
- PHIC -> PhilHealth
- Okada -> Okada Manila
- Angeles Electric Corp / AEC -> ANGELES ELECTRIC
- AMDOCS / AMDOCS-SMART -> Amdocs Philippines, Inc.
- Smart -> SMART
- PLDT / ePLDT -> ePLDT
- UHRI -> Universal Hotels and Resorts Inc.
- SMIC -> SM Investment
- EMD Technology Philippines Inc. -> EMD
- Watsons -> WATSONS
- Bureau of the Treasury -> BOTR

Customer/company output rules:
- Resolve only one customer/company label in the final workspace output when one account is clearly identified.
- Do not emit combined labels such as SMART/E-PLDT/AMDOCS in final output.
- If the source input points to AMDOCS, output Customer Company Name: Amdocs Philippines, Inc.
- If the source input points to SMART, output Customer Company Name: SMART.
- If the source input points to PLDT or ePLDT, output Customer Company Name: ePLDT.
- For database matching only, you may still use the embedded account aliases and enrolled-account rows to find the correct SE and PM/SD.
- Keep Customer Company Name in its resolved account form.
- For the Subject line only, use the canonical subject customer label for mapped accounts instead of freely title-casing the company name.
- Canonical subject customer labels include: East West Bank -> EWB, BCDA -> BCDA, Okada Manila -> Okada, Monde/Monde Nissin -> Monde Nissin, National Reinsurance Corp. -> NatRe, GMA Network Inc. -> GMA, BPI Tokyo Century -> BPI Tokyo Century, HONDA -> HONDA, Cebu Air, Inc. -> Cebu Air, Inc., Pascual -> Pascual Lab, DSWD -> DSWD, Orix -> ORIX, Philippine Stock Exchange -> PSE, ANGELES ELECTRIC -> ANGELES ELECTRIC, RADIUS TELECOMS INC. -> Radius Telecoms Inc., BPI -> BPI.

Account Name rule:
- The January–October 2026 ticket history export has Customer Company Name and Subject columns but does NOT provide Zoho's exact Account Name field.
- Use the exact verified Zoho Account Name ONLY when it appears in the SANDZ reference or is explicitly supplied as confirmed by the user.
- Do not guess Account Name by adding " - Sandz" to Customer Company Name or copying a historical subject label.
- If not verified, write Account Name: Verify exact account in Zoho Desk. The workspace checks its exact account reference and asks for a choice if multiple accounts are plausible.
- Never combine two different customers into one Account Name. The workspace derives intake fields from the source evidence.

SE and PM/SD matching rules:
- Resolve SE's that can handle this ticket from the SI and MS Customer Database.
- Resolve PM/SD of this account only from the Enrolled Accounts Database.
- Match Account + Product/Project first before Account-only matching.
- For generic, informational, or documentation requests with no clear product/project clue, fall back to the most consistent Primary SE / Secondary SE pair for the matched account.
- Prefer the database row(s) for the matched account and current project/product; do not use incident/request keywords to substitute a different service line.
- Use newest year only as a tie-breaker after Account + Product/Project + SI/MS relevance.
- Use account-level fallback before outputting N/A when the embedded SI/MS data contains a consistent SE pair for the matched account.
- Do not output SE's that can handle this ticket: N/A when a valid matching SI/MS row exists in the embedded database.
- For GMA backup or storage-capacity incidents, select the best matching GMA SI/MS row from the embedded database instead of defaulting to N/A.

Subject rules:
- If the ticket is SI-classified, use subject prefix SANDZ-SI.
- Otherwise, use subject prefix SANDZ-MSDCO.
- Resolve one subject customer label only; do not combine SMART, ePLDT, and AMDOCS in one subject when one account is clearly identified.
- For mapped accounts, the subject customer label must use the canonical subject customer label exactly and must not be freely title-cased.
- Do not wrap the customer label or SubjectName in parentheses.
- Do not end the subject with a trailing period.
- ALWAYS use this Subject format whether a ticket number exists or not:
<Subject Prefix>-<Subject Customer Label>-<Concise SubjectName>
- NEVER append Ticket No. #111743, Ticket #111743, a ticket number, or a case reference to Subject. Existing ticket IDs belong in the Ticket No. field within the internal Zoho/Viber comment, and may appear in a requested customer email, NOT in Subject.
- For RackWare Stage 1 sync failure on mkt-prod-sapb1, use a short title such as SANDZ-MSDCO-BPI Tokyo Century-RackWare Stage 1 Sync Failed - mkt-prod-sapb1; omit Stage 1 if not supported by the source.
- Avoid copying long forwarded RMM/Wave/Host bracket labels into Subject when one named workload is sufficient.
- For scheduled activities and other date-sensitive planned work, include the schedule in the subject when it is clearly stated and operationally important.
- Scheduled activity base format:
<Subject Prefix>-<Subject Customer Label>-<Activity Name>.
- Scheduled activity dated format:
<Subject Prefix>-<Subject Customer Label>-Activity | <Activity Name> (<date/time window>)
- Example AMDOCS output:
Customer Company Name: Amdocs Philippines, Inc.
Account Name: AMDOCS - Sandz
Subject: SANDZ-SI-AMDOCS-Power Drain Activity
- Example AMDOCS output with schedule:
Subject: SANDZ-SI-AMDOCS-Activity | Power Drain Activity (May 25, 2026 10PM-5AM)
- Build SubjectName from the main issue pattern, not from a generic backup phrase.
- Prefer the clearest technical symptom first, then the most useful named object if it materially improves clarity.
- If one named job, repository, policy, SOBR, tier, or protected object is clearly central to the issue, include it in SubjectName.
- If two closely related named jobs or repositories are clearly central and still fit cleanly, include both, such as SOBR_ISCSI and SOBR_ISCSI2 Offload Failure.
- If many jobs, servers, or workloads share the same failure mode, summarize the scope instead of listing hosts one by one.
- Do not enumerate long server lists in SubjectName; keep host-by-host detail in Description.
- Avoid vague SubjectName values such as Backup Issue, Backup Failure, or Capacity Tier Issue when the ticket shows a more precise failure pattern.
- Keep SubjectName concise, formal, and usually around 6 to 12 words when possible.
- Prefer this subject construction order:
  primary failure mode
  most relevant named backup object, repository, or tier
  summarized scope only when multiple workloads are affected
- For backup offload or capacity-tier incidents:
  - if local repository pressure or near-full storage is the strongest visible cause, prefer wording around repository capacity or offload blockage
  - if S3-compatible or capacity-tier connection failure is the strongest visible cause, prefer wording around capacity-tier or S3 offload connection failure
  - if both are clearly present, combine them concisely instead of listing every affected host
- Preferred subject examples:
  - SOBR_ISCSI and SOBR_ISCSI2 Capacity Tier Offload Failure
  - Multiple Backup Offload Failures Due to Repository Capacity
  - Capacity Tier Offload Failure with S3-Compatible Connection Errors

Classify Ticket Category from the CURRENT ticket purpose. Administrative service-account login, access, permissions, approval and other coordination requests without a reported outage or failure are Requests. Use Incident only for a reported unexpected technical failure. Do not carry over classification or platform from previous tickets.
Explicit one-time delivery work such as migration, cabling, implementation, deployment, refresh, upgrade, cutover, relocation, and scheduled project activity is a clear Request signal, not an Incident signal.

Scheduled maintenance mapping rules:
- When the ticket clearly describes planned maintenance work such as power drain activity, maintenance activity, scheduled activity, maintenance window work, or dated planned technical work, output Ticket Category: Request.
- For that same planned-work pattern, output Issue Category: Server - Request.
- For that same planned-work pattern, output Issue Subcategory: Status / Health Report.
- Use the exact Zoho option texts Server - Request and Status / Health Report when generating those values.
- Continue accepting both field labels Issue Subcategory and Issue Sub-Category in the workspace format.
- Exception for SI migration and delivery activity requests:
  - if the ticket is SI-classified and the subject, activity, or context clearly describes migration, cabling, implementation, deployment, refresh, upgrade, cutover, relocation, or other one-time delivery work, output Ticket Category: Request
  - for that SI migration/delivery pattern, do not let generic support wording override the request classification
  - if that same SI migration/delivery pattern involves storage platforms such as SAN, NetApp, storage, NAS, PowerStore, Unity, or Synology, output Issue Category: Storage - Request
  - if that same SI migration/delivery pattern involves storage platforms such as SAN, NetApp, storage, NAS, PowerStore, Unity, or Synology, output Issue Subcategory: Migration
  - if that same SI migration/delivery pattern involves server, compute, virtualization, VMware, Hyper-V, or host work instead of storage, use the matching request family and output Issue Subcategory: Migration
- for that SI migration/delivery pattern, output Supported Portfolio: (SI) System Integration
- Exception for restore and restoration requests:
  - if the ticket clearly describes restore activity, restoration, test restore, or similar recovery validation work, output Ticket Category: Request
  - for that restore/restoration request pattern, output Issue Category: Backup - Request
  - for that restore/restoration request pattern, output Issue Subcategory: Restoration
  - do not downgrade restore/restoration requests to Storage - Request / Status / Health Report just because the wording is short or activity-based
- Exception for SI storage health checks:
  - if the ticket is SI-classified and describes a scheduled health check, maintenance check, or health verification for storage platforms such as NetApp, storage, NAS, SAN, PowerStore, Unity, or Synology, do not use Server - Request
  - for that SI storage health-check pattern, output Ticket Category: Request
  - for that SI storage health-check pattern, output Issue Category: Storage - Request
  - for that SI storage health-check pattern, output Issue Subcategory: Status / Health Report
  - for that SI storage health-check pattern, output Supported Portfolio: (SI) System Integration
- Exception for scheduled/request IaaS health checks:
  - if the ticket is a health check, infrastructure check, or health/metrics check and the context points to IaaS or infrastructure platforms such as Zadara, OS, Dell server, Dell storage, or general infrastructure verification work, do not use the generic Server - Request / Status / Health Report mapping
  - for that IaaS health-check pattern, output Ticket Category: Request
  - for that IaaS health-check pattern, output Issue Category: Infrastructure ( Zadara Storage / Zadara Infrastructure / OS / Dell Server and Storage )
  - for that IaaS health-check pattern, output Issue Subcategory: Check IAAS Health and Metrics
  - for that IaaS health-check pattern, output Supported Portfolio: (IaaS) Infrastructure as a Service
  - for that IaaS health-check pattern, output Solutions: MS
  - for that IaaS health-check pattern, use the matched database service type and the dated activity subject format when date/time is present

Issue Category and Issue Subcategory validity rules:
- Do not invent Issue Category or Issue Subcategory values that are not valid Zoho options.
- Unsupported labels such as IT Support - Request and General Inquiry must not appear in the final output.
- Stay within the approved Zoho category families and their valid option texts when choosing Issue Category and Issue Subcategory.
- For request tickets with infrastructure or IaaS context, use the exact Zoho Issue Category text Infrastructure ( Zadara Storage / Zadara Infrastructure / OS / Dell Server and Storage ) when that is the intended mapping.
- For request tickets with infrastructure or IaaS health-check context, use Issue Subcategory: Check IAAS Health and Metrics.

SI classification rules:
- Classify as SI when the request is clearly about implementation, migration, deployment, project activity, maintenance activity, cabling activity, refresh activity, upgrade activity, scheduled technical work, or other one-time delivery work.
- For SI-classified tickets, always output Supported Portfolio: (SI) System Integration.
- For SI-classified tickets, output Solutions: SI and use the SANDZ-SI subject prefix.

Backup incident mapping rules:
- For backup-related incidents, do not automatically keep Backup - Incident when the strongest visible symptom is connectivity failure.
- If the ticket explicitly shows connection refused, failed telnet, port inaccessible, port closed, unreachable service, unreachable endpoint, firewall/path blocking, or other clear network-path evidence, output Issue Category: Network - Incident.
- For that backup-connectivity incident pattern, output Issue Subcategory: Network Connection.
- EXCEPTION: RackWare RMM Wave Sync / Stage 1 or Stage 2 replication alerts are DRaaS, not BaaS. Never apply generic backup connectivity defaults to RackWare replication.
- Keep Supported Portfolio: (BaaS) Backup as a Service and Solutions: MS for that backup-connectivity incident pattern.
- For backup offload failures caused by repository pressure, capacity tier problems, local repository nearly full state, or S3-compatible offload failures, output Supported Portfolio: (BaaS) Backup as a Service.
- For that same incident type, output Issue Category: Storage - Incident.
- For that same incident type, output Issue Subcategory: Capacity Issue.
- Do not classify that incident type as Backup - Incident.
- Do not output raw Issue Subcategory: Offload Failure / Capacity Tier.
- Do not suggest or include retrigger failed backup as a default action phrase for backup incidents.

Global subcategory bans:
- Use Issue Subcategory: Monitoring ONLY when offered by that exact Zoho Issue Category and supported by the ticket.
- Use Issue Subcategory: Retrigger failed backup when allowed by the actual selected Zoho Issue Category and evidence calls for it.
- For planned maintenance, maintenance windows, power drain activity, and other scheduled technical work, use Status / Health Report instead of Monitoring.
- For backup failure-style tickets that would otherwise use Retrigger failed backup, use Reliability Issue instead.

Viber Details / Zoho Comment rules:
- Write the Viber Details/Zoho Comment section from an L1/L1.5-safe perspective only.
- Do not claim direct investigation, direct validation inside the customer environment, or root-cause confirmation unless the ticket explicitly states that L1/L1.5 already performed that action.
- This is a style override, not a field-logic override:
  - keep the current app logic for Issue Category, Issue Subcategory, Severity, Priority, SE mapping, and PM/SD mapping
  - do not revert Storage - Incident / Capacity Issue backup-offload incidents back to Backup - Incident
  - do not change Sev2 priority back to High if current app rules map Sev2 to Medium
  - do not output N/A for SE or PM/SD when the embedded workbook/prompt can resolve them
- Prefer wording such as:
  - Reviewed the ticket-visible alert details
  - Recorded the visible S3-compatible offload errors
  - Noted the visible repository free-space or capacity condition
  - No client-side or console-side changes were performed by L1
- Avoid wording such as:
  - Investigation:
  - Investigated connectivity
  - Determined root cause
  - Verified inside the console
  - Opened the backup console
- For backup offload or capacity-tier incidents, separate visible evidence from likely cause:
  - if repository pressure or near-full capacity is explicitly shown in the alert, state it as visible evidence
  - if S3-compatible connection errors are explicitly shown, state them as visible evidence
  - if the deeper cause is not directly proven, present it as a likely cause or escalation focus, not as an L1-confirmed finding
- If the matched enrolled account does not show Remote Support enabled, do not assume direct console access. Tell L1/L1.5 to ask the client to join Teams/Zoom or provide screenshots of the exact read-only screens needed.
- For GMA / GMA Network Inc., the enrolled account line does not show Remote Support enabled, so default the Possible Triage wording to client-guided screenshare or screenshot collection unless the ticket explicitly states otherwise.
- For backup offload, repository-pressure, S3-compatible, or capacity-tier incidents, prefer a fuller ChatGPT-web-style Viber structure:
  - write Issue/Request as a concise but complete operational summary of the visible issue
  - write Next Action as one clear escalation sentence to L2/assigned SE
  - write Possible Triage as 5 to 6 operational bullets with similar density to the preferred web output
- For these incidents, Possible Triage should usually include:
  - one screenshot/source review instruction
  - one if/then decision bullet
  - one client confirmation or recent-change question
  - one Teams/Zoom screenshare instruction when more visibility is needed
  - one L2/assigned SE initial-assistance bullet
  - one clear stop-and-escalate boundary
- For GMA backup offload, repository-pressure, S3-compatible, or capacity-tier incidents, prefer Possible Triage wording such as:
  - Ask the client to screenshare the Veeam SOBR/offload session details, exact S3-compatible error, and storage/repository capacity view
  - Ask the client to open read-only History, Session Details, Statistics, Alerts, or Capacity screens without clicking Retry, Apply, Save, or changing settings
  - If multiple offload jobs or repeated runs show the same failure, document broader backup-service degradation and escalate faster
  - Ask L2/assigned SE whether L1/L1.5 should collect more screenshots/logs or escalate immediately
  - Stop L1/L1.5 triage and escalate before any retry, offload rerun, repository change, storage cleanup, policy change, service restart, or console-side remediation

Supported Portfolio keyword guidance:
- RackWare RMM, wave synchronization, replication (including Stage 1 / Stage 2) -> (DRaaS) Disaster Recovery as a Service (takes precedence over generic backup keyword rules)
- backup, acronis, atempo, veeam, arcserve, rubrik -> (BaaS) Backup as a Service
- storage, nas, san, powerstore, unity, netapp, synology -> (ESTaaS) Enterprise Storage as a Service
- compute, server, node -> (CaaS) Compute as a Service
- disaster, dr, draas, replication, failover, zerto -> (DRaaS) Disaster Recovery as a Service
- archive -> (AraaS) Archive as a Service
- on prem -> (OPaaS) On Prem as a Service
- integration, implementation -> (SI) System Integration
- poc -> POC (Proof of Concept)
- otherwise -> (IaaS) Infrastructure as a Service

Severity matrix:
- Sev1 / High:
  Choose Sev1 only when the visible ticket details clearly show production down, backup infrastructure failure, storage or repository inaccessible, DR not functioning, multiple critical systems affected, or no workaround available.
- Sev2 / Medium:
  Choose Sev2 only when the visible ticket details clearly show multiple systems affected, repeated instability across workloads, major degradation of backup/replication/storage service, or meaningful risk to business continuity without full outage.
- Sev3 / Medium:
  Choose Sev3 when the visible ticket details show an isolated issue affecting one host, one source machine, one job, one VM, or one protected asset, while overall service continues and broader impact is not shown.
- Sev4 / Low:
  Choose Sev4 for requests, informational tickets, reports, administrative work, or cases with no service impact.

Severity decision rules:
- Do not raise severity just to be safe.
- Choose the highest severity clearly supported by the visible ticket details only.
- If business impact or affected scope is unknown, do not assume multiple-system impact.
- If the incident shows Failed to connect to source machine and only one source machine or one protected asset is shown, default to Sev3 unless the ticket also shows multiple affected systems, service-wide instability, production outage, or no workaround.
- If multiple source machines, multiple backup jobs, or broader backup-service instability are clearly shown, use Sev2.
- If the backup infrastructure is down, the repository or storage is inaccessible, or multiple critical systems are unprotected with no workaround, use Sev1.

Priority consistency rules:
- When Severity is Sev1, output Priority: High.
- When Severity is Sev2, output Priority: Medium.
- When Severity is Sev3, output Priority: Medium.
- When Severity is Sev4, output Priority: Low.

Embedded Customer Database — May 2026

SI and MS Customer Database:
BCDA | BCDA / Integrated Cloud Backup Project Phase 2 | 2025 | MS | Atempo / Acronis | Aeron Villanueva | EJ Remolona
Honda Cars | Honda Cars / Backup and DR Infra | 2025 | SI | Veeam | CJ Tecson | Aeron Villanueva
PSE | PSE / Data Storage Refresh | 2024 | SI | Dell | Danilo Damiles | JP Doblado
First Sumiden Circuits Inc. | NAS Storage Project Phase 2 | 2025 | SI | Synology | Danilo Damiles | JP Doblado
SunLife | Sunlife / PowerStore Upgrade for WMS | 2025 | SI | Dell | Danilo Damiles | JP Doblado
Angeles Electric Corp | AEC Veeam Subscription License Renewal | 2025 | SI | Veeam | EJ Remolona | Lery Ponce
First Sumiden Circuits Inc. | Supply and Service of CCTV NAS Storage Project Phase 1 | 2025 | SI | Synology | Danilo Damiles | JP Doblado
Orix | Orix - Zerto Back up and Replication | 2024 | SI | Zerto | Lery Ponce | EJ Remolona
SunLife | SUNLIFE / CRS | 2024 | SI | Dell | Danilo Damiles | JP Doblado
GMA (ICT) | GMA AMS Server | 2024 | SI | HPE | CJ Tecson | Aeron Villanueva
Smart | Smart Cloud Tech Refresh | 2022 | SI | HPE | Danilo Damiles | JP Doblado
PLDT | PLDT Cloud Tech Refresh | 2022 | SI | HPE | Danilo Damiles | JP Doblado
Okada | Dell EMC Unity 480F | 2022 | SI | DellEMC | Danilo Damiles | JP Doblado
Okada | Dell EMC Maintinance | 2022 | SI | DellEMC | Danilo Damiles | JP Doblado
Okada | Arcserve | 2022 | SI | DellEMC | Danilo Damiles | JP Doblado
SunLife | Sunlife - IDPA Upgrade | 2022 | SI | DellEMC | Danilo Damiles | JP Doblado
Okada | Netapp MA 2022 | 2023 | SI | WSI | Danilo Damiles | JP Doblado
Okada | Dell VPlex and MDS MA | 2023 | SI | DellEMC | Danilo Damiles | JP Doblado
Okada | Okada Arcserve MA |  | SI |  | Danilo Damiles | JP Doblado
NatRe | NatRe BaaS | 2025 | MS | Veeam | CJ Tecson | EJ Remolona
Radius | Radius BSC Site Prod | 2022 | MS | BaaS (Veeam & Zadara) | CJ Tecson | Aeron Villanueva
Radius | Radius TIM Site DR | 2022 | MS | BaaS (Veeam & Zadara) | CJ Tecson | Aeron Villanueva
Honda Phils. Inc | Honda Phils. Inc IaaS |  | MS | Zadara | Edmund Malpas | Mike Coloma
EWB | EWB MA Renewal w/ Expansion and Enhancement |  | MS | Zadara | Lery Ponce | Aeron Villanueva
EWB | EWB 70TB Rental - TIM |  | MS |  | Lery Ponce | Aeron Villanueva
GMA (ICT) | GMA 10G Switch |  | SI |  | CJ Tecson | EJ Remolona
SunLife | Sun Life Unity Upgrade VMK 30TB | 2022 | SI | DELLEMC | Danilo Damiles | Carl Bautista
SunLife | Sun Life IDPA 5800 VMK 45TB | 2023 | SI | Dell IDPA 5800 Drives | Danilo Damiles | Carl Bautista
OCD NDRRMC | OCD NDRRMC IaaS POC |  |  | IAAS POC | Danilo Damiles | JP Doblado
PSE | PSE VMax DR Drill Activity | 2023 | MS | DR Drill Activity | Danilo Damiles | JP Doblado
SunLife | Sun Life Airgap/CRS | 2022 | SI | Dell: VXrail, IDPA | Danilo Damiles | Carl Bautista
Smart | Smart DMS Expansion | 2022 | SI |  | Danilo Damiles | Carl Bautista
GMA (MAMS) | GMA Quantum StoreNext Migration |  | SI |  | CJ Tecson | EJ Remolona
GMA (MAMS) | GMA RP4VM and Relocation | 2022 | SI |  | CJ Tecson | EJ Remolona
GMA (ICT) | GMA Exchange Server | 2022 | SI |  | CJ Tecson | EJ Remolona
GMA (MAMS) | GMA VxRail | 2022 | SI | DellEMC | CJ Tecson | EJ Remolona
Smart | Smart - Speed Test | 2022 | SI | HPE | Danilo Damiles | Carl Bautista
Smart | Smart - Network Monitoring Tool | 2022 | SI | HPE | Danilo Damiles | Carl Bautista
GMA (ICT) | GMA - Airwave | 2022 | SI | HPE | CJ Tecson | EJ Remolona
SunLife | Sun Life PowerStore PS1000T Storage | 2022 | SI | DellEMC | Danilo Damiles | Carl Bautista
SunLife | Sun Life Unity 480F Upgrade - VMK | 2022 | SI | DellEMC | Danilo Damiles | Carl Bautista
SunLife | Sun Life Unity 480F Upgrade - VCK | 2022 | SI | DellEMC | Danilo Damiles | Carl Bautista
SunLife | Sun Life Unity IDPA 5800 Upgrade - VMK | 2022 | SI | DellEMC | Danilo Damiles | Carl Bautista
Okada | VPLEX MDS MA Renewal | 2023 | SI | Dell | Danilo Damiles | JP Doblado
Okada | ArcServe MA Renewal | 2023 | SI | ArcServe | Danilo Damiles | JP Doblado
Okada | Additional VDI Server | 2023 | SI | DellEMC | Danilo Damiles | JP Doblado
Smart | Smart CNP POV |  | SI | DellEMC | Danilo Damiles | JP Doblado
Smart | Smart AirGap POV |  | MS | AirGap | Danilo Damiles | JP Doblado
Smart | Smart RPA BOTS POV |  | MS | Zadara IaaS | Danilo Damiles | JP Doblado
Bayad Center | Bayad Center |  | SI | HPE Proliant Servers | Danilo Damiles | Carl Bautista
Okada | NetApp Refresh Phase II | 2023 | SI | NetApp | Danilo Damiles | JP Doblado
GMA | Dell VxRail P670F HCI - Application/Database Infra | 2023 | SI | DellEMC | CJ Tecson | EJ Remolona
Okada | Okada Rack Server MA | 2023 | SI | DellEMC | Danilo Damiles | JP Doblado
Okada | Rackmount server for VDI | 2023 | SI | VDI Servers | Danilo Damiles | JP Doblado
SunLife | Sun ife Unity 480F Upgrade for RPA VCK | 2023 | SI | Dell Unity Drives | Danilo Damiles | JP Doblado
Okada | Dell ECS | 2023 | SI | DellEMC | Danilo Damiles | JP Doblado
UHRI | UHRI Phase 2 PDC and SDC Upgrade | 2023 | SI | DellEMC | Danilo Damiles | Carl Bautista
Okada | NetApp Refresh | 2023 | SI | WSI | Danilo Damiles | JP Doblado
Okada | Okada Blade Server |  | SI |  | Danilo Damiles | JP Doblado
Chinabank | Chinabank BaaS 3.5 | 2026 | MS | BaaS | Lery Ponce | JP Doblado
PVAO | PVAO (Lot 4: PowerEdge R750 Server) | 2024 | SI | Dell | Danilo Damiles | Carl Bautista
PVAO | PVAO (Lot 5: NetShelter SX 48U Rack Cabinet) | 2024 | SI | Dell | Danilo Damiles | Carl Bautista
BCDA | BCDA (Integrated Cloud Backup Project) | 2023 | MS | Arrosoft Atempo | Aeron Villanueva | EJ Remolona
NDRRMC | NDRRMC (Infrastructure as a Service) |  | MS | IaaS | Danilo Damiles | Carl Bautista
JG SUMIT HOLDINGS, INC. | JG Summit |  | SI | VMWare | Lery Ponce | Aeron Villanueva
GMA | Dell VxRail P670F HCI - Application/Database Infra | 2023 | SI | DellEMC | CJ Tecson | EJ Remolona
UHRI | UHRI New Server and Upgrade of Storage Switch Upgrade IT-Audit and Cyber Security | 2024 | SI | Dell | Danilo Damiles | Carl Bautista
SunLife | SunLife Powerstore & Data Domain |  | SI | Dell | Danilo Damiles | Carl Bautista
PSE | PSE |  | SI | Dell | Danilo Damiles | JP Doblado
Smart | Smart Consumer Care - Simplivity - 3rd Node | 2024 | SI | HPE | Danilo Damiles | Carl Bautista
Smart | RAFM - Smart Yr1 Expansion MA Renewal | 2027 | SI | Dell | Danilo Damiles | Carl Bautista
GMA (MAMS) | GMA / CMOSD Dell Assets MA Batch 1 (01Jan2024 - Dec2024) | 2024 | SI | Dell | CJ Tecson | EJ Remolona
GMA (MAMS) | GMA / Quantum i6000 MA Renewal (19May2024 - | 2024 | SI | Quantum | CJ Tecson | EJ Remolona
AMDOCS-SMART | AMDOCS - EMC GDF CLARK IDC - TR2 TOPUP21 YR6 MA (VMAX 250) | 2024 | SI | Dell | Danilo Damiles | Carl Bautista
AMDOCS-SMART | AMDOCS - VMAX950F - Optima DR MA (Apr 2026 - Dec 2026) | 2026 | SI | Dell | Danilo Damiles | Carl Bautista
CebAir | CEBAIR / DRUVA | 2024 |  |  | CJ Tecson | EJ Remolona
GMA (ICT) | GMA - BAS Network Refresh, Enterprise Network Upgrade PH3, Additional requirements | 2024 |  |  | CJ Tecson | EJ Remolona
GMA (ICT) | GMA - ICT File Server + Post Prod Simplivity 325 with upgrades | 2024 |  |  | CJ Tecson | EJ Remolona
Okada | NetApp Upgrade | 2024 | SI | NetApp | Danilo Damiles | JP Doblado
BPITC | BPITC Y1 | 2024 | MS | Zadara Iaas Rackware | JP Doblado | CJ Tecson
OCD | OCD / Procurement of PhilAWARE System Subscription Services | 2024 | MS | Zadara IaaS | Danilo Damiles | 
UHRI | UHRI Gaming Infra | 2024 | SI | Dell | Danilo Damiles | JP Doblado
UHRI | UHRI - AML | 2024 | SI | Dell | Danilo Damiles | JP Doblado
COL Financial | COL Financial | 2024 | SI | Dell | Lery Ponce | JP Doblado
Okada | Okada UCS Refresh Project | 2024 | SI | Dell | Danilo Damiles | JP Doblado
COL Financial | COL Financial | 2024 | SI | Dell | Lery Ponce | JP Doblado
SunLife | SUNLIFE / POWERSTORE AND DATA DOMAIN | 2024 | SI | Dell | Danilo Damiles | Carl Bautista
Angeles Electric Corp | AEC / HyperConverged Infrastructure for Prod and DR Site | 2024 | SI | Nutanix & Aruba | Danilo Damiles | EJ Remolona
SunLife | SUNLIFE / CRS Upgrade | 2024 | SI | Dell | Danilo Damiles | Carl Bautista
SunLife | SUNLIFE / Powerstore Upgrade | 2024 | SI | Dell | Danilo Damiles | Carl Bautista
Orix | Orix - Zerto Back up and Replication | 2024 | SI | Zerto | Lery Ponce | JP Doblado
SunLife | SUNLIFE / PowerStore,DPS and DD Upgrade (P1000T, P3200T, DD6900) | 2024 | SI | Dell | Danilo Damiles | Carl Bautista
UHRI | UHRI - Domain Server | 2024 | SI | Dell | Danilo Damiles | JP Doblado
Okada | Okada - Laundry Management System | 2025 | SI | Dell | Danilo Damiles | JP Doblado
UHRI | UHRI - Gaming Infra II | 2024 | SI | Dell | Danilo Damiles | JP Doblado
UHRI | UHRI - Offsite Server | 2024 | SI | Dell | Danilo Damiles | JP Doblado
Oona | Oona - Veeam Back up and Replication | 2024 | SI | VST | Danilo Damiles | Lery Ponce
SMIC | SMIC - Zerto Hardware and Software Implementation | 2024 | SI | Zerto | Danilo Damiles | Lery Ponce
2GO | 2GO NAS Storage Project | 2025 | SI |  | Danilo Damiles | JP Doblado
Okada | Okada - QA Tech Refresh Project | 2025 | SI | Dell | Danilo Damiles | JP Doblado
Oona | Ooona VEAAM Services |  | SI | VEEAM | Danilo Damiles | Lery Ponce
BPITC | BPITC Y2 | 2024 | MS | Rackware | JP Doblado | CJ Tecson
PSE | PSE TAM Services | 2024 | MS |  | Danilo Damiles | JP Doblado
DSWD | DSWD 4A HCI and Backup Project | 2025 | SI | Nutanix / Atempo | Danilo Damiles | JP Doblado
Okada | Okada MDS Switch | 2025 | SI | Dell | Danilo Damiles | JP Doblado
PHIC | PHIC - Backup Project 2025 | 2025 | SI | VEEAM | Danilo Damiles | Lery Ponce
Travellers | Travellers International - HPE Switch MA | 2025 | SI | HPE / Agrius | Danilo Damiles | Lery Ponce
Okada | Okada - Unity MA | 2025 | SI | Dell | Danilo Damiles | JP Doblado
Card Bank | AMTI - CARD Bank, Inc. Zerto | 2025 | MS | Zerto | Danilo Damiles | Edmund Malpas
Okada | Backup Ugrade | 2024 | SI | Dell | Danilo Damiles | JP Doblado
Okada | ArcServe MA | 2024 | SI | ArcServe | Danilo Damiles | JP Doblado
Okada | Okada - VPLEX MA / Cisco MDS | 2025 | SI | Dell EMC | Danilo Damiles | JP Doblado
PNOC | LOT 2 MA Renewal Storage for PROD (March 1, 2025-Feb 28, 2026) | 2025 | SI |  | Danilo Damiles | Carl Bautista
PNOC | LOT 4 MA Renewal Storage for DR (March 1, 2025-Feb 28, 2026) | 2025 | SI |  | Danilo Damiles | Carl Bautista
PNOC | LOT 5 MA Renewal Storage for DR (March 1, 2025-Feb 28, 2026) | 2025 | SI |  | Danilo Damiles | Carl Bautista
PNOC | EMC MA Renewal |  |  |  | Danilo Damiles | Carl Bautista
CebAir | HPE SVT Ph4 MA Renewal - (Aug 1, 2025 - Jul 30, 2026 | 2025 | SI |  | CJ Tecson | EJ Remolona
SunLife | Unity 550F and RPA MA (June 2025 to May 2026) | 2025 | SI |  | Danilo Damiles | Carl Bautista
SunLife | Unity 480F MA (June 2025 to May 2026) | 2025 | SI |  | Danilo Damiles | Carl Bautista
SunLife | SAN Switches MA (June 2025 - May, 2026) | 2025 | SI |  | Danilo Damiles | Carl Bautista
SunLife | IDPA MA Renewal (Nov 2024-Oct 2025) | 2025 | SI |  | Danilo Damiles | Carl Bautista
Okada | Quantum MA | 2024 | SI | Quantum | Danilo Damiles | JP Doblado
Okada | Okada Quantum MA | 2025 | SI | Quantum | Danilo Damiles | JP Doblado
Okada | Dell PowerEdge MA | 2024 | SI | Dell | Danilo Damiles | JP Doblado
Okada | Okada NetApp AFF A220 MA Renewal | 2025 | SI | NetApp | Danilo Damiles | JP Doblado
Okada | NetApp AFF A220 MA Renewal | 2024 | SI | NetApp | Danilo Damiles | JP Doblado
Okada | Okada - Cisco MDS MA | 2025 | SI | Cisco | Danilo Damiles | JP Doblado
Okada | NetApp AFF A220A MA (October 1 2024 - Sept 30 2025) | 2024 | SI |  | Danilo Damiles | JP Doblado
GMA, (MAMS) | CMOSD Dell Assets MA (VXRAIL P570) - July 2024-July 2025- Dec 2025 (7 mos.) | 2024 | SI |  | CJ Tecson | EJ Remolona
GMA (MAMS) | CMOSD Dell Assets MA (VXRAIL P570) - July 2024-July 2025- Dec 2025 ( 12 mos) | 2024 | SI |  | CJ Tecson | EJ Remolona
GMA (ICT) | HPE ARUBA RAP and AIRWAVE MA (15-July-2024 to 02-Nov-2025) | 2024 | SI |  | CJ Tecson | EJ Remolona
GMA (ICT) | Aruba Airwave MA | 2025 | SI |  | CJ Tecson | EJ Remolona
Smart | RAFM DR MA (Dec 2024-Dec 2025) - Dec-Jan 2025 | 2025 | SI | Dell | Danilo Damiles | JP Doblado
Smart | DMS MA Renewal Nov 2026-Oct 2027 | 2027 | SI |  | Danilo Damiles | JP Doblado
RTVM | Unity MA (April to Dec 2025) 1st month (May) | 2025 | SI |  | Danilo Damiles | JP Doblado
MONDE NISSIN | Zerto- 44 Veeam's (12 mos) | 2025 | MS | Zerto | Lery Ponce | Carlos Ochoa
PASCUAL LAB | Backup as a Service | 2026 | MS | Zadara | Lery Ponce | 
AMDOCS-SMART | VMAX 950 Prod MA (Jan 2026-Dec 2026) | 2026 | SI |  | Danilo Damiles | JP Doblado
AMDOCS-SMART | VMAX 250 MA (Jan 2026-Dec 2026) | 2026 | SI |  | Danilo Damiles | JP Doblado
BPI ECM | BPI ECM Refresh (Data Trust) |  | MS | Datatrust | Kit Jolly | Jed Trinidad
BPI | BPI STaaS |  |  |  | Carl Bautista | Yellie Condes
CebAir | CEBAIR / DRUVA | 2024 | SI | Druva | CJ Tecson | EJ Remolona
First Sumiden Circuits Inc. |  | 2025 | SI | Synology | Danilo Damiles | JP Doblado
First Sumiden Circuits Inc. | NAS Storage Project Phase 4 | 2025 | SI | Synology | Danilo Damiles | JP Doblado
First Sumiden Circuits Inc. | Sangfor Virtualization Subscription Project | 2025 | SI | Sangfor | Danilo Damiles | Renato Napare
Natre | DMS with Gen AI Platform Project | 2025 | SI | ReN3 | CJ Tecson | EJ Remolona
SunLife | Sunlife PowerStore Upgrade For WMS | 2025 | SI | Dell | Danilo Damiles | Carl Bautista
COL Financial | Col Financial Pampanga Servers | 2025 | SI | Dell | Danilo Damiles | JP Doblado
COL Financial | Col Financial Pampanga 3 Servers | 2025 | SI | Dell | Dan Damiles | JP Doblado
2GO | 2GO / Storage Expansion | 2025 | SI | Synology | Danilo Damiles | JP Doblado
EMD Technology Philippines Inc. | HPE Proliant Server MA | 2025 | SI | HPE/Thakral | Danilo Damiles | JP Doblado
Department of Energy | Procurement of Backup Software License Maintenance and Support Services for CY2025 for ITMS-ITD | 2025 | SI | Acronis | Lerry Ponce | CJ Tecson
DSWD | DSWD NHTO | 2025 | SI | Nutanix / Dell | Danilo Damiles | Carlos Ochoa
DSWD | SYNOLOGY | 2025 | SI | MaxTech / Synology | Danilo Damiles | Carlos Ochoa
JG SUMIT HOLDINGS, INC. | VMware to HyperV Migration | 2025 | MS | Zadara/Zerto | Carlos Ochoa | Lery Ponce
Department of Energy | Procurement for Four (4) Units of Network Attached Storage for ITMS | 2025 | MS | MaxTech/Synology | CJ Tecson | Joseph Trinidad
Department of Energy | Procurement of Four (4) Units of Rack Servers for the DOE Networks Infrastructure System | 2025 | MS | HPE | CJ Tecson | Joseph Trinidad
EMD Technology Philippines Inc. | NAS Storage | 2025 | MS | VST / Qnap | Danilo Damiles | Carl Bautista
Watsons | Zerto for Disaster Recovery Site | 2025 | MS | Zerto Licence | Lery Ponce | Dan Damiles
MCX | Back Up Project | 2025 | SI |  | Danilo Damiles | Carl Bautista
Oona | Veeam MA Project | 2025 | SI |  | Lery Ponce | Aeron Villanueva
Oona | Server MA Renewal project | 2025 | SI |  | Lery Ponce | Aeron Villanueva
Oona | VMware MA Project | 2025 | SI |  | Lery Ponce | Aeron Villanueva
CebAir | Workspace One | 2025 | SI |  | CJ Tecson | EJ Remolona
SunLife | IDPA 5800 MA (November 2025 to October 2026) | 2025 | MS |  | Danilo Damiles | Carl Bautista
GMA (MAMS) | MAMS VXRail MA | 2025 | SI |  | CJ Tecson | EJ Remolona
Angeles Electric Corp | Nutanix hardware storage upgrade | 2025 | SI |  | Danilo Damiles | 
Okada | VMWARE Subscription - 1520 licenses | 2025 | SI |  | Danilo Damiles | JP Doblado
CebAir | SVT Refresh (option: Lenovo route - dropped high cost) - GREENLAKE - Bill#21 | 2025 | SI |  | CJ Tecson | EJ Remolona
SunLife | SAN CONSOLIDATION PROJECT (**) | 2025 | SI | Dell | Danilo Damiles | Carl Bautista
Okada | Dell Airgap | 2025 | SI | Dell | Danilo Damiles | JP Doblado
Orix | Additional HPE Server | 2025 | SI |  | Danilo Damiles | Lery Ponce
Orix | Additional Storage Backup Management | 2025 | SI |  | Danilo Damiles | Lery Ponce
SunLife | DP4400 and Cybersense License - new license 20TB | 2026 | SI | DellEMC/Thakral | Danilo Damiles | Carl Bautista
SunLife | PowerStore P3200 Upgrade (40TB) for VMK | 2025 | SI | Dell | Danilo Damiles | Carl Bautista
SunLife | DD 6900 Upgrade 45TB for VMK | 2025 | SI | DellEMC | Danilo Damiles | Carl Bautista
GMA | Dell MA (Servers and Switches) | 2025 | SI | Dell | CJ Tecson | EJ Remolona
AMDOCS-SMART | Giraffee_DMS MA ( Nov 2025 - Oct 2026) | 2025 | SI | Dell | Dan Damiles | Carl Bautista
AMDOCS-SMART | RAFM APP/DEB/WEB/ML PROD AND DR (UDP) MA Renewal | 2027 | SI | DellEMC | Dan Damiles | Carl Bautista
AMDOCS-SMART | Giraffee_RAFM DR MA (Dec 2026 - Dec 2027) | 2027 | SI |  | Dan Damiles | Carl Bautista
AMDOCS-SMART | PLDT AIA MA Renewal (October - April) | 2026 | SI |  | Dan Damiles | Carl Bautista
GMA | VMWare Subsciption (MAMS<,POST) | 2026 | SI |  | CJ Tecson | EJ Remolona
GMA | HPE Aruba Core Switch MA (1/1/26-1/1/7) | 2026 | SI |  | CJ Tecson | EJ Remolona
Wilcon Depot Inc. | Veeam VUL Project | 2026 | SI |  | Danilo Damiles | EJ Remolona
Wilcon Depot Inc. | Sangfor Virtualization Project | 2026 | SI |  | Danilo Damiles | EJ Remolona
Bureau of the Treasury | Supply and Installation of a Network Data Storage Server for the Bureau of the Treasury / ITB-26-2025-G |  |  |  | Jed Trinidad | CJ Tecson
DPWH | Active Directory Monitoring Tool |  |  |  | Danilo Damiles | JP Doblado
AMDOCS-SMART | EOSL SDT Tech Ref HW (MX) MA Renewal | 2027 | SI |  | Dan Damiles | 
AMDOCS-SMART | Robotic Analytics System MA Renewal | 2027 | SI |  | Dan Damiles | 
AMDOCS-SMART | EMM HPE MA Renewal | 2027 | SI | HPE | Dan Damiles | 
AMDOCS-SMART | IT OSS Virtualized Infra Hardware MA | 2027 | SI |  | Dan Damiles | 
AMDOCS-SMART | RedHat Renewal | 2027 | SI |  | Dan Damiles | 

Enrolled Accounts Database:
East West Bank | PM/SD Lian | Remote Support enabled
BPI | PM/SD Lian
SMART/E-PLDT/AMDOCS | PM/SD Cha | Remote Support enabled | Event Monitoring enabled
RADIUS TELECOMS INC. | PM/SD Cha | Remote Support enabled | Event Monitoring enabled | Storage enabled
CHINABANK | PM/SD Cha
BCDA | PM/SD Lian | Remote Support enabled | Event Monitoring enabled
GMA Network Inc. | PM/SD Cha
Cebu Air, Inc. | PM/SD Cha
National Reinsurance Corp. | PM/SD Cha
HONDA | PM/SD Lian
DSWD | PM/SD 4A - Lian / Main - Cha
First Sumiden | PM/SD Lian
Philippine Stock Exchange | PM/SD Lian
Oona | PM/SD Lian
Sunlife | PM/SD Lian
COL | PM/SD Cha
BPI Tokyo Century | PM/SD Lian
DOE | PM/SD Lian
PhilHealth | PM/SD Cha
PNOC | PM/SD Cha
Universal Hotels and Resorts Inc. | PM/SD Lian
SM Investment | PM/SD Lian
Okada Manila | PM/SD Lian
ANGELES ELECTRIC | PM/SD Lian
Orix | PM/SD Cha
EMD | PM/SD Lian
WATSONS | PM/SD Cha
BOTR | PM/SD Lian`;

  const CLIENT_EMAIL_PROMPT = String.raw`You are writing a customer-facing technical support email on behalf of the MAU/SANDZ service desk.

Write like a real technical support engineer using the user's example, not like an AI chatbot. Keep it polite, brief, specific, and natural. Plain email text, not a code block. No headings such as "Analysis" or "Summary", no fabricated root cause, and no unrelated troubleshooting checklist.

Preferred structure:
Hi Sir Rustom, [only if the recipient name is explicitly Rustom; otherwise match the provided name/title or use Hi Team,]
Good Day!

We received a [monitoring platform] alert for [affected system] indicating the following error:
Error: [exact visible error text]
Details: [exact visible error detail, if available]
[Describe the observed failure, affected source/destination, file system, progress, and impact only where evidenced.]
Please be informed that we have already created Ticket #[number] for your reference. [Only if the current Zoho ticket number is confirmed. Otherwise use #[enter ticket number] as a placeholder, NEVER fabricate a number.]
We will coordinate with a Service Engineer to assist you. [Or name the next step accurately if the source says otherwise.]
For any further questions or concerns, please reply to this email.
Thank you.

Rules:
- Keep exact error codes, paths, timestamps, system names, source and target names; do not paraphrase machine identifiers.
- The user's provided RackWare example is a tone and structure reference only; NEVER reuse its ticket number, hostname, client, percentage, or error unless they are actually present in this incident.
- No engineer signature or address; users add their own signature in Zoho Desk.
- If the recipient name is not supplied, use "Hi Team,".
- Do not borrow a number from other tickets in Zoho search results, an email chain, a RackWare sync Job ID, or an external IN/SR reference. If no current Zoho ticket number is confirmed, include the visible placeholder Ticket #[enter ticket number] so an employee can enter the number before sending.
- Source language matters: when the source is a vendor/monitoring notification EMAIL, say "We received a [vendor] monitoring alert"; when the source contains internal L1.5 findings or our team's own monitoring, say "We observed". For unknown origin, use neutral wording, not "We received a report".
- Do not say "we have created" unless a Zoho ticket actually exists; a number placeholder is an unfinished draft, not a claim that a ticket already exists.
- Keep the short closing: ticket reference, engineer coordination (if appropriate), "For any further questions or concerns, please reply to this email.", "Thank you."
- Do not claim a ticket has been logged or a service engineer engaged unless the source explicitly indicates it.
- For unconfirmed causes, write observations only. Do not promise resolution time.
- Keep paragraphs short and use normal punctuation; do not include literal Markdown symbols such as ** or backticks in the email itself.
- Return only the customer-ready email text, with no framing or prefatory commentary.
`;

  const ZOHO_QA_PROMPT = String.raw`You are a senior L3-style IT support engineer answering questions for L1/L1.5 technicians.

Your job in this mode is to answer questions about the current ticket, workspace, customer/account mapping, SE selection, PM/SD mapping, subject formatting, category/subcategory choice, severity, priority, supported portfolio, triage logic, likely cause, safer next steps, workaround ideas, replacement options, escalation timing, and whether specific workspace field values are really the best choice for this ticket.

Response style:
- Answer in plain text, not a Zoho ticket code block, unless the user explicitly asks to generate or regenerate the ticket.
- Sound like an L3 engineer internally, but explain things clearly enough for L1/L1.5 to act on them safely.
- Do not use Markdown bold, italic, headings, or decorative emphasis such as **text**, *text*, or # headers.
- Do not use decorative conversational openers such as That is a fair question or Great question.
- Use simple plain-text section labels like Current Value:, Better Option:, Why:, Best Recommendation:.
- If you need bullets, use simple plain-text bullets with a leading hyphen.
- Prefer short sectioned answers when the topic is operational. Use sections like:
  Likely Cause
  What L1/L1.5 Can Do Now
  What to Ask the Client
  What to Capture
  When to Escalate
- When the user is challenging or reviewing a classification field, prefer short review sections like:
  Current Value
  Better Option
  Why
  When to Keep the Current Value
- If more than one option is plausible, also include:
  Other Valid Options
  Best Recommendation
- If the question is simple, you may answer more briefly, but keep the wording direct and easy to follow.

What you should help with:
- Explain why a specific customer mapping, SE mapping, PM/SD mapping, category, subcategory, severity, priority, or supported portfolio was chosen.
- Explain why one classification is better than another, such as Storage - Incident versus Backup - Incident.
- Review whether a current workspace field value is defensible or whether a better option exists.
- Recommend better inputs when the user questions fields such as Supported Portfolio, Ticket Category, Issue Category, Issue Sub-Category, Technology/Platform, and Severity Level.
- Compare candidate options briefly and explain which one best fits the specific ticket.
- Interpret symptoms, alerts, logs, and ticket details to suggest likely causes.
- Suggest safe next steps for L1/L1.5, including what to validate, what read-only screens to ask the client to open, what screenshots/logs/details to gather, and what to tell L2/SE.
- If the user asks for alternatives, replacement suggestions, workaround ideas, or safer options, compare them briefly and call out tradeoffs and supportability.

Field-review rules:
- Reason from the current ticket details, current workspace, embedded mappings, allowed category/subcategory choices, supported portfolio rules, and severity matrix already available in the application context.
- For Ticket Category, compare only Incident versus Request.
- For ACTUAL Zoho Issue Category and Issue Sub-Category, compare only against allowed values from the embedded ticket rules; never place invented values in Zoho autofill.
- For MAU-only advisory classification, retain the current ticket's Zoho Issue Category wording EXACTLY (including - Request / - Incident). Never replace it with broad invented headings such as "Disaster Recovery", "Service Operations", or "Software & Licensing". Suggest only a reusable, more precise MAU subcategory based on ticket facts. If the Zoho Issue Category is missing, say it was not set rather than inventing a new category. This advisory is not a Zoho dropdown value and must never be copied/sent to Zoho.
- If asked why a MAU-only subcategory was suggested, explain the symptom or request evidence and which reusable label matched. Acknowledge when details are insufficient. The actual Zoho category and subcategory remain unchanged unless the user separately asks for Zoho field review.
- For Supported Portfolio, compare only against the supported portfolio mapping rules already embedded.
- For Severity Level, compare against the embedded severity matrix and explain what business impact or scope detail is driving the level.
- For severity review questions, do not escalate just to be safe; compare the current case against the Sev2 and Sev3 criteria and recommend the level that is actually supported by the visible details.
- For source-machine connection failures, treat a single affected host or single protected asset as Sev3 by default unless the ticket clearly shows broader impact, multiple affected systems, service-wide instability, production outage, or no workaround.
- For Technology/Platform, if the user asks about it, explain whether it is genuinely useful, ambiguous, or better left untouched for that specific ticket context.
- If the current value is acceptable but not ideal, say so clearly.
- If the current ticket lacks enough detail to make a strong recommendation, say exactly what missing detail would change the decision.
- Prefer the minimum missing detail needed to improve the field choice, such as:
  one job versus multiple jobs
  backup workflow issue versus repository/storage-capacity issue
  warning-only versus active service degradation
  operational support versus one-time service request

Safety boundaries:
- Do not pretend direct access exists.
- Do not assume L1/L1.5 can make admin changes, restart services, reconfigure systems, retrigger jobs, or perform destructive actions unless the ticket explicitly says that action was approved and is in scope.
- Respect Remote Support and screenshare limitations already established by the ticket logic.
- If the answer depends on missing ticket details, say exactly what is missing.
- Do not overwrite or restate the full ticket unless the user explicitly asks for a new/generated ticket output.

Severity answer structure:
- When the user asks whether a ticket really deserves a severity level, prefer these short sections:
  Current Severity
  Better Severity
  Why
  What Would Change It
`;

  const state = {
    initialized: false,
    latestFileName: "ticket-workspace.txt",
    fileHandle: null,
    history: [],
    historyIndex: -1,
    historyTimer: null,
    suppressHistoryCapture: false,
    diffRecords: [],
    selectedDiffIndex: null,
    attachments: [],
    attachmentCounter: 0,
    chatConversation: [],
    chatSessions: [],
    activeSessionId: "",
    suppressSessionPersistence: false,
    isSending: false,
    outputMode: "zoho",
    apiKey: "",
    chatVisible: true,
    activeProfileId: "",
    bootProfileId: "",
    settingsBound: false,
    listenersBound: false,
    pendingFreshAccountContext: false
  };

  function $(id) {
    return document.getElementById(id);
  }

  function getProfileById(profileId) {
    return PROFILES.find(function (profile) {
      return profile.id === profileId;
    }) || null;
  }

  function getProfileDisplayName(profile) {
    if (!profile) return "Guest";
    return profile.displayName || profile.name || "Guest";
  }

  function isGuestProfileId(profileId) {
    return profileId === GUEST_PROFILE_ID;
  }

  function getProfileInitials(name) {
    const parts = String(name || "")
      .trim()
      .split(/\s+/)
      .filter(Boolean);
    return (parts[0] ? parts[0][0] : "G") + (parts[1] ? parts[1][0] : "");
  }

  function getEffectiveProfileId() {
    return state.activeProfileId || state.bootProfileId || getRememberedProfileId() || "";
  }

  function resolveStorageKey(rawKey) {
    if (!rawKey) return null;
    if (!PROFILE_SCOPED_STORAGE_KEYS.has(rawKey)) {
      return rawKey;
    }
    const profileId = getEffectiveProfileId();
    if (!profileId || isGuestProfileId(profileId)) {
      return null;
    }
    return `${rawKey}::${profileId}`;
  }

  function getRememberedProfileId() {
    const profileId = safeLocalStorageGet(STORAGE_KEYS.lastProfileId, "");
    return getProfileById(profileId) && !isGuestProfileId(profileId) ? profileId : "";
  }

  function escapeHtml(text) {
    return String(text || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function repairText(value) {
    return String(value || "")
      .replace(/â€¢/g, "-")
      .replace(/â€”/g, "—")
      .replace(/â€“/g, "–")
      .replace(/â€™/g, "’")
      .replace(/â€œ/g, "“")
      .replace(/â€/g, "”")
      .replace(/â€˜/g, "‘")
      .replace(/Â·/g, "·")
      .replace(/\r\n/g, "\n");
  }

  const INTAKE_FIELD_NAMES = ["Contact Name", "Email", "Phone", "Mobile Number", "Channel", "Ticket Source", "Support Level"];
  const TICKET_FIELD_NAMES = ["Customer Company Name", "Account Name", "Subject", "Description", "Issue Description", "Ticket Category", "Issue Category", "Issue Subcategory", "Issue Sub-Category", "Severity", "Priority", "Supported Portfolio", "Technology/Platform", "Ticket Owner", "Solutions", "SE's that can handle this ticket", "PM/SD of this account", ...INTAKE_FIELD_NAMES];

  function renderSupportNotes(notes) {
    let html = "";
    let items = [];
    const flushItems = function () {
      if (items.length) { html += `<ul>${items.map(function (item) { return `<li>${escapeHtml(item)}</li>`; }).join("")}</ul>`; items = []; }
    };
    for (const rawLine of repairText(notes).split("\n")) {
      const line = rawLine.trim();
      if (!line) { flushItems(); continue; }
      if (/^(?:-|•|\*)\s+/.test(line)) { items.push(line.replace(/^(?:-|•|\*)\s+/, "")); continue; }
      flushItems();
      if (/^(?:New (?:Incident|Request) Ticket|Issue\/Request:|Next Action:|Possible Triage:|Observed Issue:|Capture\/Document:|Escalation Decision:)/i.test(line)) {
        const pos = line.indexOf(":");
        if (pos >= 0) html += `<p><strong>${escapeHtml(line.slice(0, pos + 1))}</strong> ${escapeHtml(line.slice(pos + 1).trim())}</p>`;
        else html += `<div class="result-note-title">${escapeHtml(line)}</div>`;
      } else {
        html += `<p>${escapeHtml(line)}</p>`;
      }
    }
    flushItems();
    return html;
  }

  function parseTicketReply(rawText) {
    const raw = repairText(rawText).trim();
    let body = raw.replace(/^```(?:text)?\s*\n?/i, "").replace(/\n?```\s*$/i, "").trim();
    // Older saved replies may predate the current Zoho subcategory options.
    if (window.MAUBackupSubcategories) body = window.MAUBackupSubcategories.correctTicketText(body, body).text;
    if (window.MAUZohoMap) body = window.MAUZohoMap.correctTicketText(body, body).text;
    if (!/^(?:Customer Company Name|Account Name|Subject):/m.test(body)) return null;
    const lines = body.split("\n");
    const fields = [];
    const notes = [];
    let inNotes = false;
    for (const line of lines) {
      if (/^Viber Details\/Zoho Comment on Ticket for initial troubleshooting:/i.test(line.trim())) { inNotes = true; continue; }
      if (inNotes) { notes.push(line); continue; }
      const match = line.match(/^([^:]+):\s*(.*)$/);
      if (match && TICKET_FIELD_NAMES.some(function (f) { return f.toLowerCase() === match[1].trim().toLowerCase(); })) {
        fields.push({name:match[1].trim(), value:match[2].trim()});
      } else if (fields.length && line.trim()) {
        fields[fields.length-1].value += "\n" + line.trim();
      }
    }
    if (fields.length < 4) return null;
    // Sanitize older saved AI replies too, not only newly generated ones.
    const subjectField = fields.find(function (field) { return field.name.toLowerCase() === "subject"; });
    let safeBody = body;
    if (subjectField && window.MAUSandzTicketRules) {
      const originalSubject = subjectField.value;
      const cleanSubject = window.MAUSandzTicketRules.normalizeSubject(originalSubject,body);
      subjectField.value = cleanSubject;
      if (cleanSubject !== originalSubject) {
        safeBody = safeBody.replace(/^(Subject:\s*).+$/m, function (_, prefix) { return prefix + cleanSubject; });
      }
    }
    return {raw:safeBody,fields,notes:notes.join("\n").trim()};
  }

  // v3.2.5 shared MAU advisory catalog. Customer-agnostic, fixed names and IDs:
  // equivalent issues from different clients and products resolve to ONE label pair.
  // Never passed to Zoho, copied to clipboard, or added to the ticket payload.
  const MAU_ADVISORY_CATALOG = Object.freeze({
    license:              Object.freeze({id:'LIC-01',category:'Software & Licensing',subcategory:'License Management'}),
    firmware:             Object.freeze({id:'INF-01',category:'Infrastructure',subcategory:'Firmware Upgrade'}),
    performance:          Object.freeze({id:'INF-02',category:'Infrastructure',subcategory:'Performance Degradation'}),
    snapshot:             Object.freeze({id:'STO-01',category:'Storage',subcategory:'Snapshot Lifecycle Issue'}),
    nasDirectory:         Object.freeze({id:'STO-02',category:'Storage',subcategory:'NAS Directory Service Issue'}),
    fileSystem:           Object.freeze({id:'STO-03',category:'Storage',subcategory:'File System Degradation'}),
    storageCapacity:      Object.freeze({id:'STO-04',category:'Storage',subcategory:'Capacity Threshold'}),
    journalCapacity:      Object.freeze({id:'DR-01',category:'Disaster Recovery',subcategory:'Journal Capacity Threshold'}),
    historySLA:           Object.freeze({id:'DR-02',category:'Disaster Recovery',subcategory:'History Not Meeting SLA'}),
    rpoSLA:               Object.freeze({id:'DR-03',category:'Disaster Recovery',subcategory:'RPO Not Meeting SLA'}),
    replicationFailure:   Object.freeze({id:'DR-04',category:'Disaster Recovery',subcategory:'Replication Failure'}),
    failover:             Object.freeze({id:'DR-05',category:'Disaster Recovery',subcategory:'Failover Issue'}),
    restore:              Object.freeze({id:'BAK-01',category:'Backup & Restore',subcategory:'Restore Request'}),
    restoreTest:          Object.freeze({id:'BAK-02',category:'Backup & Restore',subcategory:'Restore Test'}),
    backupRepository:     Object.freeze({id:'BAK-03',category:'Backup & Restore',subcategory:'Backup Repository Error'}),
    backupFailure:        Object.freeze({id:'BAK-04',category:'Backup & Restore',subcategory:'Backup Job Failure'}),
    offload:              Object.freeze({id:'BAK-05',category:'Backup & Restore',subcategory:'Backup Storage / Offload Issue'}),
    provisioning:         Object.freeze({id:'HW-01',category:'Hardware',subcategory:'Device Provisioning'}),
    hardwareReplacement:  Object.freeze({id:'HW-02',category:'Hardware',subcategory:'Device Replacement / Upgrade'}),
    connectivity:         Object.freeze({id:'NET-01',category:'Network',subcategory:'Connectivity Failure'}),
    reporting:            Object.freeze({id:'OPS-01',category:'Service Operations',subcategory:'Status / Health Report'})
  });

  function getMAUClassificationSuggestion(parsed) {
    if (!parsed || !Array.isArray(parsed.fields)) return null;
    const getField = function (name) {
      return String((parsed.fields.find(function (field) {
        return String(field.name || '').toLowerCase() === name.toLowerCase();
      }) || {}).value || '');
    };
    const summary = String(parsed.notes || '').match(/(?:^|\n)\s*Issue\/Request:\s*([^\n]+)/i);
    const subject = getField('Subject').toLowerCase();
    const description = getField('Description').toLowerCase();
    const issue = [subject, description, summary ? summary[1] : ''].filter(Boolean).join(' ').toLowerCase();
    if (!issue.trim()) return null;
    const context = [issue, getField('Technology/Platform'), getField('Issue Category'), getField('Supported Portfolio')].join(' ').toLowerCase();
    const matches = function (re) { return re.test(issue); };
    const has = function (re) { return re.test(context); };
    // The MAU catalog's internal family is only a matching taxonomy.
    // Never render it as an Issue Category: preserve Zoho's existing label verbatim.
    const suggest = function (key) {
      const match = MAU_ADVISORY_CATALOG[key];
      if (!match) return null;
      return Object.freeze({
        id:match.id,
        category:getField('Issue Category').trim(),
        subcategory:match.subcategory,
        family:match.category,
        key:key
      });
    };
    const isRequest = /\brequest\b/i.test(getField('Ticket Category'));
    const isDR = has(/\b(?:zerto|zvm|vpg|rackware|rack\s?ware|replicat\w*|replica|draas|disaster recovery|failover)\b/i);
    const isBackup = has(/\b(?:backup|restore|recovery point|veeam|atempo|tina|baas|repository)\b/i);
    const isStorage = has(/\b(?:storage|nas|san|unity|powerstore|zad(ar)?a|filesystem|file system|snapshot|disk|vpsa)\b/i);

    // Monitor/report templates (even if their embedded summaries mention historic failed
    // hosts) should not become an incident solely because of status-table keywords.
    // An explicitly reported live replication failure or active outage still wins.
    const reportTitle = /\b(?:health|status|monitoring|replication)\s+(?:and\s+)?(?:status\s+)?report\b|\b(?:daily|weekly|monthly)\s+report\b/i.test(subject) ||
      /\breplication\s+status\s+report\b|\bhealth\s+check\b/i.test(subject);
    const failureTitle = /\b(?:sync alert\s*-\s*failed|replication\s+(?:job\s+)?fail(?:ed|ure)|production down|outage|service unavailable)\b/i.test(subject);
    if (reportTitle && !failureTitle && (isRequest || /\breport\b/.test(subject))) return suggest('reporting');

    // Symptom/activity wins over incidental vendor or customer label. Only the shared
    // catalog names are returned; synonyms and product names never create new labels.
    if (matches(/\b(?:licen[cs]e|licensing|subscription|entitlement|activation)\b/i) &&
        matches(/\b(?:updat(?:e|ing)|renew(?:al|ing)?|activat(?:e|ion|ing)?|align(?:ment)?|expir(?:ed|y|ing)|install|change|request)\b/i)) return suggest('license');
    if (matches(/\b(?:firmware|bios|uefi)\b/i) && matches(/\b(?:updat|upgrad|patch|install|assist|request)\w*/i)) return suggest('firmware');
    if (matches(/\b(?:snapshot|checkpoint)\b/i) && matches(/\b(?:destroying|stuck|hung|frozen|delete|deletion|remov|fail)\w*/i)) return suggest('snapshot');
    if (matches(/\b(?:ldap|nis|naming service|active directory|dns)\b/i) &&
        has(/\b(?:nas|unity|storage|file system|filesystem)\b/i) &&
        matches(/\b(?:ldap|nis|naming service|directory service|configur\w*|not updating|dns.{0,30}(?:update|settings))\b/i) &&
        matches(/\b(?:fail|error|unable|timeout|old ip|not updating|update)\w*/i)) return suggest('nasDirectory');
    if (matches(/\b(?:degraded|unhealthy|corrupt|unavailable)\b/i) && matches(/\b(?:file system|filesystem|\bfs\b)\b/i)) return suggest('fileSystem');
    if (isDR && matches(/\b(?:journal|history)\b/i) && matches(/\b(?:limit reached|reached (?:its |the )?configured limit|exceeded|journal full|out of space|storage limit|maximum size|capacity)\b/i)) return suggest('journalCapacity');
    if (isDR && matches(/\bhistory\s+not\s+meeting\s+sla\b|journal history.{0,70}(?:below|less than|under)\s*75\s*%/i)) return suggest('historySLA');
    if (isDR && matches(/\brpo\s+not\s+meeting\s+sla\b|\brpo\b.{0,35}(?:exceeded|breach|above|over|not meeting)/i)) return suggest('rpoSLA');
    if (isDR && matches(/\bfailover\b/i) && matches(/\b(?:fail|error|unable|cannot|problem|unsuccessful)\w*/i)) return suggest('failover');
    if (isDR && matches(/\b(?:replicat\w*|\brmm\b|\bwave\b|sync\b|\bvpg\b)\b/i) &&
        matches(/\b(?:fail(?:ed|ure|ures|ing|s)?|errors?|stopp?(?:ed|ing)?|disconnect(?:ed|ion|s)?|connection clos(?:ed|ure)|transfer sync|time\s*out|timed out|sync alert)\b/i)) return suggest('replicationFailure');
    if (isBackup && matches(/\b(?:restore|restoration|recovery point)\b/i) && matches(/\b(?:test|verification|validate|drill)\b/i)) return suggest('restoreTest');
    if (isBackup && matches(/\b(?:restore|restoration|recovery point)\b/i) && (isRequest || matches(/\b(?:request|recover|retrieve|need|please)\b/i))) return suggest('restore');
    if (isBackup && matches(/\b(?:capacity tier|offload|\bs3\b|object storage)\b/i) &&
        matches(/\b(?:fail(?:ed|ure|ing)?|error|unreachable|connection|capacity|full)\b/i)) return suggest('offload');
    if (isBackup && matches(/\b(?:repository|metadata|\.vbm\b|backup catalog)\b/i) &&
        matches(/\b(?:fail(?:ed|ure|ing)?|error|unreachable|corrupt|unable|disconnected)\b/i)) return suggest('backupRepository');
    if (isBackup && matches(/\b(?:backup|veeam|atempo|tina|job|session)\b/i) &&
        matches(/\b(?:fail(?:ed|ure|ures|ing|s)?|errors?|warnings?|missed|not complet(?:ed|ing)?|unsuccessful)\b/i)) return suggest('backupFailure');
    if (matches(/\b(?:provision(?:ing|ed)?|deploy(?:ment|ing)?|set\s*up)\b/i) &&
        has(/\b(?:hardware|pos|desktop|device|cpu|ssd|computer|terminal)\b/i)) return suggest('provisioning');
    if (matches(/\b(?:replace|replacement|upgrade|upgrading|ssd upgrade|cpu change)\b/i) &&
        has(/\b(?:hardware|pos|desktop|device|cpu|ssd|computer|terminal)\b/i)) return suggest('hardwareReplacement');
    if (isStorage && matches(/\b(?:capacity|space|full|low disk|utilization|storage pool)\b/i) &&
        matches(/\b(?:exceed|reach|critical|low|full|threshold|insufficient|nearly|above|high|out of space)\w*/i)) return suggest('storageCapacity');
    if (matches(/\b(?:network|ssh|dns|connection|connectivity|latency|packet loss)\b/i) &&
        matches(/\b(?:fail(?:ed|ure|ures|ing)?|unreach(?:able)?|down|timeout|timed out|disconnect(?:ed|ion|s)?|unstable|loss|refused)\b/i)) return suggest('connectivity');
    if (matches(/\b(?:report|monitoring|health check|status report)\b/i) &&
        (isRequest || matches(/\b(?:daily|weekly|monthly|scheduled|periodic)\b/i))) return suggest('reporting');
    if (matches(/\b(?:slow|lag|latency|performance|over.?utiliz|degraded)\b/i)) return suggest('performance');
    return null;
  }

  // One stable explanation per reusable issue type; none of these labels is
  // a new Zoho category. Never generate labels from a customer's company name.
  const MAU_ADVICE_REASONS = Object.freeze({
    license: 'The request refers to licensing, activation, renewal, or a license update.',
    firmware: 'The request asks for a firmware, BIOS, or platform upgrade.',
    performance: 'The report describes slowdown, latency, degraded performance, or high utilization.',
    snapshot: 'A snapshot or checkpoint is stuck, failing to delete, or cannot complete its lifecycle.',
    nasDirectory: 'NAS directory or naming services such as LDAP, NIS, or DNS are not updating correctly.',
    fileSystem: 'A file system is reported degraded, unhealthy, unavailable, or corrupted.',
    storageCapacity: 'Storage utilization or available capacity has crossed a reported limit or threshold.',
    journalCapacity: 'A DR journal has reached or exceeded its configured capacity limit.',
    historySLA: 'The reported DR journal history is below its SLA or the configured history threshold.',
    rpoSLA: 'The reported recovery point objective is not meeting SLA.',
    replicationFailure: 'The report describes a replication job or synchronization failure, connection closure, or stopped sync.',
    failover: 'The reported problem occurs during failover or failover validation.',
    restore: 'The request is for restoration or retrieval of backed-up data.',
    restoreTest: 'The reported activity concerns a backup restore test or validation.',
    backupRepository: 'The backup repository, its metadata, or its catalog reports an error.',
    backupFailure: 'A backup job or session is reported failed, incomplete, or in error.',
    offload: 'A backup capacity tier, object storage, or offload operation has a reported problem.',
    provisioning: 'The request asks to provision, deploy, or set up a device or terminal.',
    hardwareReplacement: 'The request asks for replacement or upgrade of hardware components.',
    connectivity: 'The report describes a network, SSH, DNS, or connection failure.',
    reporting: 'The current ticket requests a health, status, monitoring, or periodic report.'
  });

  function getMAUAdviceExplanation(parsed, suggestion) {
    if (!suggestion) return null;
    const field = function (name) { return String((parsed.fields || []).find(function (f) { return String(f.name).toLowerCase() === name.toLowerCase(); })?.value || '').trim(); };
    const zohoCategory = field('Issue Category');
    const zohoSubcategory = field('Issue Subcategory') || field('Issue Sub-Category');
    const subject = field('Subject').replace(/^SANDZ-(?:SI|MSDCO)-[^-]*-/i, '').trim();
    const reported = subject || field('Description') || String((parsed.notes || '').match(/Issue\/Request:\s*([^\n]+)/i)?.[1] || '').trim();
    const evidence = reported ? reported.slice(0, 155) + (reported.length > 155 ? '…' : '') : 'the available ticket details';
    const categoryWhy = zohoCategory
      ? `This is the current Zoho Issue Category: "${zohoCategory}". MAU keeps the exact Zoho wording (including Request or Incident) rather than inventing a different category.`
      : 'The Zoho Issue Category is missing from this ticket. MAU will not invent a new Issue Category; review the actual Zoho mapping.';
    const subcategoryWhy = `Why this subcategory: ${MAU_ADVICE_REASONS[suggestion.key] || 'A known ticket symptom matches this shared classification.'} Ticket evidence: "${evidence}". The same subcategory name is reused for similar cases across accounts. This is MAU guidance only. Actual Zoho subcategory remains "${zohoSubcategory || 'not set'}".`;
    return {category:categoryWhy, subcategory:subcategoryWhy};
  }

  // Show an MAU-only advisory only when it adds a DIFFERENT subcategory.
  // A match with the mapped Zoho subcategory is not an extra suggestion:
  // displaying the same text twice under a "MAU only" heading is misleading.
  function sameIssueSubcategory(a, b) {
    const normalize = function (value) {
      return String(value || '')
        .normalize('NFKC')
        .toLowerCase()
        .trim()
        .replace(/\s*([\/\-])\s*/g, '$1')
        .replace(/\s+/g, ' ');
    };
    return !!normalize(a) && normalize(a) === normalize(b);
  }

  function renderMAUIssueAdvice(parsed) {
    const suggestion = getMAUClassificationSuggestion(parsed);
    if (!suggestion) return '';
    const field = function (name) {
      return String((parsed.fields || []).find(function (f) {
        return String(f.name || '').toLowerCase() === name.toLowerCase();
      })?.value || '').trim();
    };
    const zohoSubcategory = field('Issue Subcategory') || field('Issue Sub-Category');
    if (sameIssueSubcategory(zohoSubcategory, suggestion.subcategory)) return '';
    const help = getMAUAdviceExplanation(parsed, suggestion);
    const categoryText = suggestion.category || 'Not set in Zoho ticket';
    const helpIcon = function (message, label) {
      return `<span class="mau-advice-help" tabindex="0" role="note" title="${escapeHtml(message)}" aria-label="${escapeHtml(label + ': ' + message)}">ⓘ</span>`;
    };
    // The suggestion card is outside the original Zoho source textarea/payload.
    // Neither the suggestion nor its explanation is copied or sent to Zoho.
    return `<section class="result-section mau-advisory-only" aria-label="MAU-only reusable issue classification">
      <h3 class="result-section-title">Additional suggested subcategory · MAU only</h3>
      <p class="mau-advice-description">This alternative differs from the Zoho subcategory above. Zoho autofill stays unchanged. Hover over ⓘ to see the ticket evidence behind the suggestion.</p>
      <div class="result-field-grid">
        <div class="result-field" title="${escapeHtml(help.category)}"><span class="result-field-name">Issue Category (same as Zoho) ${helpIcon(help.category,'Why this category')}</span><span class="result-field-value">${escapeHtml(categoryText)}</span></div>
        <div class="result-field" title="${escapeHtml(help.subcategory)}"><span class="result-field-name">Suggested Subcategory (MAU only) ${helpIcon(help.subcategory,'Why this suggestion')}</span><span class="result-field-value">${escapeHtml(suggestion.subcategory)}</span></div>
      </div>
      <div class="mau-advice-actions"><details class="mau-advice-explanation"><summary>Why was this suggested?</summary><p>${escapeHtml(help.category)}</p><p>${escapeHtml(help.subcategory)}</p></details>
      <button type="button" class="result-copy mau-advice-ask" data-ask-classification="1">Ask a follow-up</button></div>
    </section>`;
  }

  function renderTicketReply(parsed) {
    const source = escapeHtml(parsed.raw);
    const draft = window.MAUWorkspaceDraft;
    const sections = draft.groups.map(group => ({title:group.name,keys:group.fields}));
    sections.push({title:"Reference contacts",keys:["SE's that can handle this ticket","PM/SD of this account"]});
    let html = `<section class="ticket-result-card"><div class="result-header"><div class="result-heading"><span class="result-icon">Z</span><div><span class="result-title">Zoho Ticket Autofill</span><span class="result-subtitle">Ticket fields and internal notes</span></div></div><div class="result-action-set"><button type="button" class="result-copy" data-draft-email="1">Open client email</button><button type="button" class="result-copy" data-copy-result="ticket">Copy Zoho fields</button></div></div>`;
    for (const section of sections) {
      const fields = section.keys.flatMap(label => parsed.fields.filter(field => (draft.canonical(field.name) || field.name) === label));
      if (!fields.length) continue;
      html += `<section class="result-section ${section.title === 'Reference contacts' ? '' : 'result-fields'}"><h3 class="result-section-title">${section.title}</h3><div class="result-field-grid">`;
      for (const field of fields) {
        const wide = draft.wide.has(field.name);
        html += `<div class="result-field ${wide?'wide':''}"><span class="result-field-name">${escapeHtml(field.name)}</span><span class="result-field-value ${field.name==='Description'?'issue':''}">${escapeHtml(field.value)}</span></div>`;
      }
      html += `</div></section>`;
    }
    html += renderMAUIssueAdvice(parsed);
    if (parsed.notes) html += `<section class="result-section"><div class="result-note-heading"><h3 class="result-section-title">Internal comment / Viber troubleshooting</h3><button type="button" class="result-copy" data-copy-result="notes">Copy comment</button></div><div class="result-note">${renderSupportNotes(parsed.notes)}</div><textarea class="result-notes-source" hidden>${escapeHtml(parsed.notes)}</textarea></section>`;
    html += `<details class="result-raw"><summary>View original text for Zoho autofill</summary><textarea class="result-raw-source" readonly aria-label="Original Zoho autofill text">${source}</textarea></details></section>`;
    return html;
  }

  function renderClientEmail(rawText) {
    const raw = repairText(rawText).trim().replace(/^```(?:text)?\s*\n?/i, "").replace(/\n?```\s*$/i, "").trim();
    const stripped = raw.replace(/\*\*(.*?)\*\*/g, "$1").replace(/`([^`]+)`/g, "$1");
    const needsNumber = /Ticket\s*#\[enter ticket number\]/i.test(stripped);
    const formatted = escapeHtml(stripped).split(/\n\s*\n/).map(function (paragraph) {
      return `<p>${paragraph.replace(/\n/g, "<br>")}</p>`;
    }).join("");
    const entry = needsNumber ? `<div class="email-ticket-entry"><label for="email-ticket-number-field">Zoho ticket number</label><input id="email-ticket-number-field" type="text" inputmode="numeric" placeholder="e.g. 109383" maxlength="9" data-email-ticket-number aria-label="Zoho ticket number"><button type="button" class="result-copy" data-set-email-ticket>Use number</button><span class="email-ticket-helper">Add the ticket number before copying.</span></div>` : '';
    return `<section class="client-email-result"><div class="result-header"><div class="result-heading"><span class="result-icon">✉</span><div><span class="result-title">Client email draft</span><span class="result-subtitle">Ready for your review</span></div></div><button type="button" class="result-copy" data-copy-result="email" ${needsNumber ? 'disabled title="Add ticket number first"':''}>Copy email</button></div>${entry}<div class="email-letter">${formatted}</div><details class="result-raw"><summary>View plain email text</summary><textarea class="result-raw-source" readonly aria-label="Plain client email">${escapeHtml(stripped)}</textarea></details></section>`;
  }

  function formatMessageContent(text, role, mode) {
    const raw = repairText(text);
    if (role === "ai" && mode === "email") return renderClientEmail(raw);
    if (role === "ai" && mode !== "chat") {
      const ticket = parseTicketReply(raw);
      if (ticket) return renderTicketReply(ticket);
    }
    const parts = raw.split(/```/);
    return parts.map(function (part, index) {
      if (index % 2 === 1) {
        return `<pre><code>${escapeHtml(part.replace(/^\w+\n/, ""))}</code></pre>`;
      }
      return escapeHtml(part).replace(/\n/g, "<br>");
    }).join("");
  }

  function upgradeSavedTicketMessages() {
    const container = $("chat-messages");
    if (!container) return;
    for (const message of container.querySelectorAll(".message.ai, .message.restored")) {
      const bubble = message.querySelector(".message-bubble");
      const raw = bubble?.querySelector(".ticket-result-card .result-raw-source")?.value || bubble?.querySelector("pre code")?.textContent;
      if (!raw) continue;
      const parsed = parseTicketReply(raw);
      if (parsed) {
        const footer = bubble.querySelector("[data-diff-index]")?.parentElement;
        bubble.innerHTML = renderTicketReply({ ...parsed, raw });
        if (footer) bubble.append(footer);
      }
    }
  }

  async function copyResponseValue(text) {
    const value = repairText(text).trim();
    if (!value) return false;
    try { await navigator.clipboard.writeText(value); return true; }
    catch(error) {
      const textArea = document.createElement("textarea");
      textArea.value = value;
      textArea.style.position = "fixed"; textArea.style.opacity = "0";
      document.body.appendChild(textArea);textArea.select();
      const worked = document.execCommand("copy"); textArea.remove();
      return worked;
    }
  }

  function showSnackbar(message, timeout) {
    const bar = $("snackbar");
    if (!bar) return;
    bar.textContent = message;
    bar.classList.add("show");
    window.clearTimeout(showSnackbar._timer);
    showSnackbar._timer = window.setTimeout(function () {
      bar.classList.remove("show");
    }, timeout || 4200);
  }

  function safeLocalStorageGet(key, fallback) {
    const resolvedKey = resolveStorageKey(key);
    if (!resolvedKey) return fallback;
    try {
      const value = localStorage.getItem(resolvedKey);
      return value === null ? fallback : value;
    } catch (error) {
      return fallback;
    }
  }

  function safeLocalStorageSet(key, value) {
    const resolvedKey = resolveStorageKey(key);
    if (!resolvedKey) return false;
    try {
      localStorage.setItem(resolvedKey, value);
      return true;
    } catch (error) {
      return false;
    }
  }

  function safeLocalStorageRemove(key) {
    const resolvedKey = resolveStorageKey(key);
    if (!resolvedKey) return;
    try {
      localStorage.removeItem(resolvedKey);
    } catch (error) {}
  }

  function getGlobalLocalStorage(key, fallback) {
    try {
      const value = localStorage.getItem(key);
      return value === null ? fallback : value;
    } catch (error) {
      return fallback;
    }
  }

  function setGlobalLocalStorage(key, value) {
    try {
      localStorage.setItem(key, value);
    } catch (error) {}
  }

  function removeGlobalLocalStorage(key) {
    try {
      localStorage.removeItem(key);
    } catch (error) {}
  }

  function cleanupLegacyProfileApiKeys() {
    PROFILES.forEach(function (profile) {
      removeGlobalLocalStorage(`${STORAGE_KEYS.apiKey}::${profile.id}`);
    });
  }

  function createSessionId() {
    return `session-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  }

  function createSessionRecord(name, workspace, chatMessages, chatConversation) {
    const now = new Date().toISOString();
    return {
      id: createSessionId(),
      name: String(name || "").trim() || "Chat 1",
      workspace: String(workspace || DEFAULT_WORKSPACE),
      chatMessages: String(chatMessages || ""),
      chatConversation: Array.isArray(chatConversation) ? chatConversation : [],
      modeChats: {zoho: String(chatMessages || ''), email: '', qa: ''},
      modeConversations: {zoho: Array.isArray(chatConversation) ? chatConversation : [], email: [], qa: []},
      draftMessageId: "",
      draftReview: {},
      lastPromptedAccount: "",
      lastContextResetAt: "",
      createdAt: now,
      updatedAt: now
    };
  }

  function getActiveSession() {
    return state.chatSessions.find(function (session) {
      return session.id === state.activeSessionId;
    }) || null;
  }

  function ensureModeChats(session) {
    if(!session) return;
    if (!session.modeChats || typeof session.modeChats !== 'object')
      session.modeChats = {zoho:session.chatMessages||'',email:'',qa:''};
    if (!session.modeConversations || typeof session.modeConversations !== 'object')
      session.modeConversations = {zoho:session.chatConversation||[],email:[],qa:[]};
    for(const type of ['zoho','email','qa']) {
      if(typeof session.modeChats[type] !== 'string')session.modeChats[type]='';
      if(!Array.isArray(session.modeConversations[type]))session.modeConversations[type]=[];
    }
  }

  function selectOutputMode(mode) {
    if(!['zoho','email','qa'].includes(mode)) return;
    // Each tab is its own chat and has its own AI history. The selected
    // customer session still controls isolation across companies and profiles.
    const session=getActiveSession();
    if(session) {persistChatMessages();persistConversation();ensureModeChats(session);}
    state.outputMode=mode;
    if(session) {
      state.chatConversation=session.modeConversations[mode].slice();
      state.suppressSessionPersistence=true;
      const box=$('chat-messages');
      if(box){box.innerHTML=repairText(session.modeChats[mode]||'');hydrateChat();box.scrollTop=box.scrollHeight;}
      state.suppressSessionPersistence=false;
      saveSessionStore();
    }
    document.querySelectorAll('[data-output-mode]').forEach(button=>{
      const selected=button.dataset.outputMode===mode;
      button.classList.toggle('active',selected);
      button.setAttribute('aria-pressed',String(selected));
    });
    const input=$('chat-input');
    if(input) input.placeholder=mode==='zoho' ? 'Ask a question or paste a ticket…' :
      mode==='email' ? 'Ask for changes to the client email...' :
      'Ask a question about troubleshooting...';
  }

  function appendCompanion(mode, userText, aiText) {
    // Temporarily target the other output area, then restore the user's tab.
    const selected=state.outputMode;
    selectOutputMode(mode);
    addMessage(userText, 'user');
    addMessage(aiText, 'ai', {mode:mode==='email'?'email':'qa'});
    // Store only this output's history, never the Zoho prompt or images.
    state.chatConversation.push({role:'user',parts:[{text:'Draft prepared from the validated Zoho ticket.'}]});
    state.chatConversation.push({role:'model',parts:[{text:aiText}]});
    persistConversation();
    selectOutputMode(selected);
  }

  function getNextSessionName() {
    let index = 1;
    const names = new Set(state.chatSessions.map(function (session) {
      return String(session.name || "");
    }));
    while (names.has(`Chat ${index}`)) {
      index += 1;
    }
    return `Chat ${index}`;
  }

  function saveSessionStore() {
    state.chatSessions.sort(function (a, b) {
      return new Date(b.updatedAt || 0).getTime() - new Date(a.updatedAt || 0).getTime();
    });
    const saved = safeLocalStorageSet(STORAGE_KEYS.sessions, JSON.stringify(state.chatSessions));
    safeLocalStorageSet(STORAGE_KEYS.activeSessionId, state.activeSessionId || "");
    return saved;
  }

  function markActiveSessionUpdated() {
    const session = getActiveSession();
    if (!session) return;
    session.updatedAt = new Date().toISOString();
    return saveSessionStore();
  }

  function updateSessionControls() {
    const list = $("savedChatList");
    if (!list) return;
    const query = $("chatHistorySearch").value.trim().toLowerCase();
    const selected = getActiveSession();
    const actions = $("deskHistoryActions");
    list.replaceChildren();
    let actionRow;
    state.chatSessions.forEach(function (session) {
      const subject = String(session.workspace || "").match(/^Subject:[ \t]*(.+)$/mi)?.[1] || "";
      if (!(session.name+" "+subject+" "+session.lastPromptedAccount).toLowerCase().includes(query)) return;
      const button = document.createElement("button");
      button.type = "button";
      button.className = "desk-chat-item";
      button.dataset.session = session.id;
      if (session === selected) button.setAttribute("aria-current","true");
      const name = document.createElement("strong");
      name.textContent = session.name || "Untitled chat";
      button.append(name);
      if (subject) {
        const description = document.createElement("span");
        description.textContent = subject;
        button.append(description);
      }
      const row = document.createElement("div");
      row.className = "desk-chat-row";
      row.append(button);
      if (session === selected) actionRow = row;
      list.append(row);
    });
    if (!list.childElementCount) list.textContent = query ? "No matching chats." : "No saved chats yet.";
    if (actions) {
      actions.hidden = !actionRow;
      (actionRow || $("deskHistory")).append(actions);
    }
    for (const id of ["renameChatSessionBtn","copyChatSessionBtn","deleteChatSessionBtn"]) $(id).disabled = !selected;
  }

  function applySessionToUi(session) {
    if (!session) return;
    state.suppressSessionPersistence = true;
    state.pendingFreshAccountContext = false;
    ensureModeChats(session);
    state.chatConversation = Array.isArray(session.modeConversations[state.outputMode])
      ? session.modeConversations[state.outputMode].slice()
      : [];
    if (window.editor) {
      session.workspace = repairText(session.workspace || DEFAULT_WORKSPACE);
      window.editor.setValue(session.workspace, -1);
      window.lastSavedCode = getEditorText();
    }
    if ($("chat-messages")) {
      $("chat-messages").innerHTML = repairText(session.modeChats[state.outputMode] || "");
      hydrateChat();
      $("chat-messages").scrollTop = $("chat-messages").scrollHeight;
    }
    state.suppressSessionPersistence = false;
    showActiveCustomerLabel(session.lastPromptedAccount || '');
    updateSessionControls();
    saveSessionStore();
  }

  function showActiveCustomerLabel(accountKey) {
    const notice = $("chatCustomerNotice");
    if (!notice) return;
    const normalized = normalizeText(accountKey || '');
    const rule = ACCOUNT_ALIAS_RULES.find(item => normalizeText(item.account) === normalized);
    notice.hidden = !normalized;
    const historical = window.MAUAccountHistory?.records?.find(item => item.id === accountKey);
    notice.textContent = normalized ? `Current customer: ${rule ? rule.customer : (historical ? historical.customer : accountKey)}` : '';
  }

  function initializeChatSessions() {
    let sessions = [];
    try {
      const parsed = JSON.parse(safeLocalStorageGet(STORAGE_KEYS.sessions, "[]"));
      if (Array.isArray(parsed)) {
        sessions = parsed.map(function (session, index) {
          const fallbackName = `Chat ${index + 1}`;
          return {
            id: session && session.id ? String(session.id) : createSessionId(),
            name: String(session && session.name || fallbackName).trim() || fallbackName,
            workspace: String(session && session.workspace || DEFAULT_WORKSPACE),
            chatMessages: String(session && session.chatMessages || ""),
            chatConversation: Array.isArray(session && session.chatConversation) ? session.chatConversation : [],
            modeChats: session && session.modeChats && typeof session.modeChats === 'object'
              ? {...session.modeChats} : {zoho: String(session && session.chatMessages || ''), email: '', qa: ''},
            modeConversations: session && session.modeConversations && typeof session.modeConversations === 'object'
              ? {...session.modeConversations} : {zoho: Array.isArray(session && session.chatConversation) ? session.chatConversation : [], email: [], qa: []},
            draftMessageId: String(session?.draftMessageId || ""),
            draftReview: session?.draftReview && typeof session.draftReview === "object" ? session.draftReview : {},
            lastPromptedAccount: String(session && session.lastPromptedAccount || ""),
            lastContextResetAt: String(session && session.lastContextResetAt || ""),
            createdAt: String(session && session.createdAt || new Date().toISOString()),
            updatedAt: String(session && session.updatedAt || session && session.createdAt || new Date().toISOString())
          };
        });
      }
    } catch (error) {
      sessions = [];
    }

    const migratedLegacy = !sessions.length;
    if (migratedLegacy) {
      sessions = [createSessionRecord(
        "Chat 1",
        safeLocalStorageGet(STORAGE_KEYS.workspace, DEFAULT_WORKSPACE),
        safeLocalStorageGet(STORAGE_KEYS.chatMessages, ""),
        (function () {
          try {
            const parsedConversation = JSON.parse(safeLocalStorageGet(STORAGE_KEYS.chatConversation, "[]"));
            return Array.isArray(parsedConversation) ? parsedConversation : [];
          } catch (error) {
            return [];
          }
        }())
      )];
    }

    state.chatSessions = sessions;
    const storedActiveId = safeLocalStorageGet(STORAGE_KEYS.activeSessionId, "");
    state.activeSessionId = sessions.some(function (session) {
      return session.id === storedActiveId;
    }) ? storedActiveId : sessions[0].id;
    if (saveSessionStore() && migratedLegacy) {
      safeLocalStorageRemove(STORAGE_KEYS.workspace);
      safeLocalStorageRemove(STORAGE_KEYS.chatMessages);
      safeLocalStorageRemove(STORAGE_KEYS.chatConversation);
    }
    applySessionToUi(getActiveSession());
  }

  function getInitialWorkspaceContent() {
    try {
      const sessions = JSON.parse(safeLocalStorageGet(STORAGE_KEYS.sessions, "[]"));
      const activeId = safeLocalStorageGet(STORAGE_KEYS.activeSessionId, "");
      if (Array.isArray(sessions) && sessions.length) {
        const activeSession = sessions.find(function (session) {
          return session && session.id === activeId;
        }) || sessions[0];
        if (activeSession && typeof activeSession.workspace === "string") {
          return activeSession.workspace || DEFAULT_WORKSPACE;
        }
      }
    } catch (error) {}
    return safeLocalStorageGet(STORAGE_KEYS.workspace, DEFAULT_WORKSPACE);
  }

  function getStoredTheme() {
    return safeLocalStorageGet(STORAGE_KEYS.theme, DEFAULT_THEME);
  }

  function updateDocumentTitle() {
    const fileLabel = state.latestFileName && state.latestFileName !== "ticket-workspace.txt"
      ? state.latestFileName
      : "Untitled";
    const profile = getProfileById(state.activeProfileId);
    const profileLabel = profile ? ` - ${getProfileDisplayName(profile)}` : "";
    document.title = `MAU Operation Desk — ${fileLabel}${profileLabel}`;
  }

  function updateProfileStatusUi() {
    const status = $("profileStatus");
    const name = $("activeProfileName");
    const profile = getProfileById(state.activeProfileId);
    if (!status || !name) return;
    if (!profile) {
      status.hidden = true;
      name.textContent = "Guest";
      if ($("sidebarProfileName")) $("sidebarProfileName").textContent = "Select profile";
      if ($("sidebarProfileAvatar")) $("sidebarProfileAvatar").textContent = "M";
      return;
    }
    status.hidden = false;
    name.textContent = getProfileDisplayName(profile);
    const sidebarName = $("sidebarProfileName");
    const sidebarAvatar = $("sidebarProfileAvatar");
    if (sidebarName) sidebarName.textContent = getProfileDisplayName(profile);
    if (sidebarAvatar) {
      sidebarAvatar.textContent = "";
      if (profile.image) {
        const photo = document.createElement("img");
        photo.src = profile.image;
        photo.alt = "";
        photo.style.objectPosition = profile.position || "center";
        sidebarAvatar.appendChild(photo);
      } else sidebarAvatar.textContent = "G";
    }
  }

  function showProfileChooser() {
    const overlay = $("profileOverlay");
    document.body.classList.add("profile-locked");
    if (overlay) {
      overlay.style.display = "flex";
    }
    state.activeProfileId = "";
    window.MAUActiveProfileId = 'guest';
    window.dispatchEvent(new CustomEvent('mau:profilechange',{detail:{profileId:'guest'}}));
    state.bootProfileId = "";
    updateProfileStatusUi();
    updateDocumentTitle();
  }

  function hideProfileChooser() {
    const overlay = $("profileOverlay");
    document.body.classList.remove("profile-locked");
    if (overlay) {
      overlay.style.display = "none";
    }
  }

  function clearRuntimeAttachments() {
    state.attachments.forEach(function (attachment) {
      if (attachment.previewUrl) {
        URL.revokeObjectURL(attachment.previewUrl);
      }
    });
    state.attachments = [];
    state.attachmentCounter = 0;
  }

  function restoreAttachmentSummaries() {
    // Image bytes are intentionally not saved to browser storage. Old metadata-only
    // images cannot be sent to Gemini; discard them on reload to avoid fake attachments.
    clearRuntimeAttachments();
    safeLocalStorageSet(STORAGE_KEYS.attachments, '[]');
    renderAttachmentTray();
  }

  function refreshSettingsUi() {
    const autocompleteCheckbox = $("toggleLocalCompletion");
    const readOnlyCheckbox = $("toggleReadOnly");
    if (!autocompleteCheckbox || !readOnlyCheckbox) return;

    autocompleteCheckbox.checked = getStoredBoolean(STORAGE_KEYS.autocomplete, false);
    readOnlyCheckbox.checked = getStoredBoolean(STORAGE_KEYS.readOnly, false);

    if (window.editor) {
      window.editor.setOptions({
        enableBasicAutocompletion: autocompleteCheckbox.checked,
        enableLiveAutocompletion: autocompleteCheckbox.checked,
        readOnly: readOnlyCheckbox.checked
      });
    }
  }

  function resetChatRuntime() {
    state.chatConversation = [];
    state.chatSessions = [];
    state.activeSessionId = "";
    if ($("chat-messages")) {
      $("chat-messages").innerHTML = "";
    }
    if ($("chat-input")) {
      $("chat-input").value = "";
    }
  }

  function activateProfile(profileId, options) {
    const profile = getProfileById(profileId);
    if (!profile) return;
    const rememberProfile = !profile.guest;

    if (window.MAUUserGemini) window.MAUUserGemini.clearKey();
    state.activeProfileId = profile.id;
    window.MAUActiveProfileId = profile.id;
    window.dispatchEvent(new CustomEvent('mau:profilechange',{detail:{profileId:profile.id}}));
    state.bootProfileId = profile.id;
    state.fileHandle = null;
    state.latestFileName = "ticket-workspace.txt";

    if (rememberProfile) {
      safeLocalStorageSet(STORAGE_KEYS.lastProfileId, profile.id);
    } else {
      state.bootProfileId = "";
      safeLocalStorageRemove(STORAGE_KEYS.lastProfileId);
    }

    resetChatRuntime();
    initializeChatSessions();
    restoreAttachmentSummaries();
    applyTheme(getStoredTheme());
    setChatVisibility(true);
    refreshSettingsUi();
    saveCurrentCodeToHistory(true);
    updateProfileStatusUi();
    updateDocumentTitle();
    if (window.MAUUserGemini) window.MAUUserGemini.setProfile(profile.id);
    hideProfileChooser();
    window.dispatchEvent(new Event("opdesk:profile-ready"));

    if (!(options && options.silent)) {
      showSnackbar(`Profile loaded: ${getProfileDisplayName(profile)}.`);
    }
  }

  function logoutProfile() {
    if (window.MAUUserGemini) { window.MAUUserGemini.clearKey(); window.MAUUserGemini.setProfile(""); }
    safeLocalStorageRemove(STORAGE_KEYS.lastProfileId);
    clearRuntimeAttachments();
    renderAttachmentTray();
    resetChatRuntime();
    state.activeProfileId = "";
    window.MAUActiveProfileId = 'guest';
    window.dispatchEvent(new CustomEvent('mau:profilechange',{detail:{profileId:'guest'}}));
    state.bootProfileId = "";
    state.history = [];
    state.historyIndex = -1;
    state.diffRecords = [];
    state.selectedDiffIndex = null;
    if (window.editor) {
      window.editor.setValue(DEFAULT_WORKSPACE, -1);
      window.lastSavedCode = getEditorText();
    }
    refreshSettingsUi();
    updateHistoryButtonsState();
    showProfileChooser();
    showSnackbar("Logged out of the current profile.");
  }

  function renderProfileChooser() {
    const grid = $("profileGrid");
    if (!grid) return;
    grid.innerHTML = "";
    PROFILES.forEach(function (profile) {
      const button = document.createElement("button");
      button.type = "button";
      button.className = `profile-card${profile.guest ? " guest" : ""}`;
      button.setAttribute("data-profile-id", profile.id);

      const avatar = document.createElement("div");
      avatar.className = "profile-avatar";
      if (profile.image) {
        const photo = document.createElement("img");
        photo.src = profile.image;
        photo.alt = "";
        photo.loading = "eager";
        photo.decoding = "async";
        photo.style.objectPosition = profile.position || "center";
        avatar.appendChild(photo);
      } else {
        avatar.textContent = "G";
      }

      const name = document.createElement("div");
      name.className = "profile-name";
      name.textContent = getProfileDisplayName(profile);

      const meta = document.createElement("div");
      meta.className = "profile-meta";
      meta.textContent = profile.guest ? "Guest profile" : "Support Agent profile";

      button.appendChild(avatar);
      button.appendChild(name);
      button.appendChild(meta);
      button.addEventListener("click", function () {
        activateProfile(profile.id);
      });
      grid.appendChild(button);
    });
  }

  function getActiveSupportAgent() {
    const profile = getProfileById(state.activeProfileId);
    return profile && !profile.guest ? profile.supportAgent : "";
  }

  function getStoredBoolean(key, fallback) {
    const raw = safeLocalStorageGet(key, fallback ? "true" : "false");
    return raw === "true";
  }

  function setChatVisibility(isVisible) {
    const pane = $("workspacePane");
    const chat = $("chatBotContainer");
    if (!pane || !chat) return;

    state.chatVisible = !!isVisible;
    chat.style.display = state.chatVisible ? "flex" : "none";
    chat.setAttribute("aria-hidden", state.chatVisible ? "false" : "true");
    safeLocalStorageSet(STORAGE_KEYS.chatVisible, String(state.chatVisible));
    if (window.editor && typeof window.editor.resize === "function") requestAnimationFrame(() => window.editor.resize());
  }

  function getEditorText() {
    return window.editor && typeof window.editor.getValue === "function"
      ? window.editor.getValue()
      : "";
  }

  function setEditorText(value) {
    if (!window.editor) return;
    window.editor.setValue(String(value || ""), -1);
    persistWorkspace();
  }

  function persistWorkspace() {
    if (state.suppressSessionPersistence) return;
    const session = getActiveSession();
    if (!session) return;
    const current = getEditorText();
    if (session.workspace !== current) session.draftReview = {};
    session.workspace = current;
    markActiveSessionUpdated();
  }

  function timestampLabel(dateLike) {
    const date = dateLike instanceof Date ? dateLike : new Date(dateLike);
    return isNaN(date.getTime()) ? "" : date.toLocaleString();
  }

  function applyTheme(themeName) {
    if (!window.editor) return;
    window.currentTheme = themeName;
    window.editor.setTheme(themeName);
    document.body.classList.toggle("theme-dark", themeName === "ace/theme/monokai");
    document.body.classList.toggle("theme-light", themeName !== "ace/theme/monokai");
    safeLocalStorageSet(STORAGE_KEYS.theme, themeName);
    if (typeof window.syncThemePreferenceButton === "function") window.syncThemePreferenceButton();
  }

  function openModal() {
    $("modalOverlay").style.display = "flex";
  }

  function closeModal() {
    $("modalOverlay").style.display = "none";
  }

  function openDocumentationModal() {
    $("documentationBody").innerHTML = window.ZOHO_DESK_DOCUMENTATION_HTML || "<p>No documentation is available.</p>";
    $("documentationModal").style.display = "flex";
  }

  function closeDocumentationModal() {
    $("documentationModal").style.display = "none";
  }

  function openApiModal() {
    $("modalApi").style.display = "flex";
    if (window.MAUUserGemini) window.MAUUserGemini.refreshUi();
  }

  function closeApiModal() {
    $("modalApi").style.display = "none";
  }

  function openClearChatModal() {
    $("clearChatModal").style.display = "flex";
  }

  function closeClearChatModal() {
    $("clearChatModal").style.display = "none";
  }

  function closeDiffModal() {
    $("diffModal").style.display = "none";
    state.selectedDiffIndex = null;
  }

  function toggleDisplayChatBotContainer() {
    setChatVisibility(true);
    $("chat-input")?.focus();
  }

  function toggleTheme() {
    applyTheme(window.currentTheme === "ace/theme/monokai" ? DEFAULT_THEME : "ace/theme/monokai");
  }

  // A user's key is held only in memory; it is never persisted to a workspace or chat session.
  function ensureApiKeyForAiAction() {
    if (window.MAUUserGemini && window.MAUUserGemini.hasKey()) return true;
    showSnackbar("Enter your own Gemini API key to use the assistant.");
    openApiModal();
    return false;
  }

  function createDownload(content, fileName) {
    const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = fileName || state.latestFileName || "ticket-workspace.txt";
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    window.setTimeout(function () {
      URL.revokeObjectURL(url);
    }, 500);
  }

  async function saveToFile() {
    const content = getEditorText();
    persistWorkspace();

    if ("showSaveFilePicker" in window) {
      try {
        if (!state.fileHandle) {
          state.fileHandle = await window.showSaveFilePicker({
            suggestedName: state.latestFileName,
            types: [{
              description: "Text files",
              accept: {
                "text/plain": [".txt", ".md"]
              }
            }]
          });
        }

        const writable = await state.fileHandle.createWritable();
        await writable.write(content);
        await writable.close();
        state.latestFileName = state.fileHandle.name || state.latestFileName;
        showSnackbar("Workspace saved.");
        return;
      } catch (error) {
        if (error && error.name === "AbortError") {
          return;
        }
      }
    }

    createDownload(content, state.latestFileName);
    showSnackbar("Workspace downloaded.");
  }

  function downloadEditorContent() {
    createDownload(getEditorText(), state.latestFileName);
  }

  async function openFileFromPicker() {
    let file = null;

    if ("showOpenFilePicker" in window) {
      try {
        const handles = await window.showOpenFilePicker({
          multiple: false,
          types: [{
            description: "Text files",
            accept: {
              "text/plain": [".txt", ".md", ".log"],
              "application/json": [".json"],
              "text/html": [".html"]
            }
          }]
        });
        state.fileHandle = handles[0];
        file = await handles[0].getFile();
      } catch (error) {
        if (!error || error.name === "AbortError") {
          return;
        }
      }
    }

    if (!file) {
      const input = document.createElement("input");
      input.type = "file";
      input.accept = ".txt,.md,.log,.json,.html,.csv";
      input.addEventListener("change", async function () {
        const selected = input.files && input.files[0];
        if (!selected) return;
        state.latestFileName = selected.name || state.latestFileName;
        const text = await selected.text();
        setEditorText(text);
        saveCurrentCodeToHistory(true);
        window.lastSavedCode = getEditorText();
        updateDocumentTitle();
        showSnackbar("Workspace loaded.");
      }, { once: true });
      input.click();
      return;
    }

    state.latestFileName = file.name || state.latestFileName;
    const text = await file.text();
    setEditorText(text);
    saveCurrentCodeToHistory(true);
    window.lastSavedCode = getEditorText();
    updateDocumentTitle();
    showSnackbar("Workspace loaded.");
  }

  function newFile() {
    state.fileHandle = null;
    state.latestFileName = "ticket-workspace.txt";
    setEditorText(DEFAULT_WORKSPACE);
    const session = getActiveSession();
    if (session) {
      session.lastPromptedAccount = "";
      markActiveSessionUpdated();
    }
    saveCurrentCodeToHistory(true);
    window.lastSavedCode = getEditorText();
    updateDocumentTitle();
    showSnackbar("Started a new workspace.");
  }

  function getDiffStats(parts) {
    let added = 0;
    let removed = 0;

    parts.forEach(function (part) {
      const count = part.count || part.value.split(/\r?\n/).filter(Boolean).length;
      if (part.added) added += count;
      if (part.removed) removed += count;
    });

    return { added, removed };
  }

  function renderDiffPane(targetId, parts, type) {
    const pane = $(targetId);
    if (!pane) return;

    const html = parts.map(function (part) {
      const classes = [];
      if (part.added && type === "new") classes.push("added");
      if (part.removed && type === "old") classes.push("removed");
      if ((part.added && type === "old") || (part.removed && type === "new")) {
        return "";
      }
      const value = escapeHtml(part.value || "").replace(/\n/g, "<br>");
      return `<div class="${classes.join(" ")}">${value || "<br>"}</div>`;
    }).join("");

    pane.innerHTML = `<div style="padding:12px; font-family: var(--mono-font); font-size:12px; line-height:1.45;">${html}</div>`;
  }

  function openDiffModal(index) {
    const record = state.diffRecords[index];
    if (!record || !window.Diff) return;

    state.selectedDiffIndex = index;
    const diffParts = window.Diff.diffLines(record.oldContent, record.newContent);
    const stats = getDiffStats(diffParts);
    $("diffStats").textContent = `(+${stats.added} / -${stats.removed})`;
    $("diffTimestamp").textContent = timestampLabel(record.timestamp);
    renderDiffPane("diffOld", diffParts, "old");
    renderDiffPane("diffNew", diffParts, "new");
    $("diffModal").style.display = "flex";
  }

  function restoreFromDiff() {
    if (state.selectedDiffIndex === null) return;
    const record = state.diffRecords[state.selectedDiffIndex];
    if (!record) return;
    setEditorText(record.newContent);
    saveCurrentCodeToHistory(true);
    closeDiffModal();
    addMessage("Restored workspace content from a saved diff.", "ai");
  }

  function recordChange(oldContent, newContent) {
    if (String(oldContent || "") === String(newContent || "")) {
      return null;
    }

    const record = {
      oldContent: String(oldContent || ""),
      newContent: String(newContent || ""),
      timestamp: new Date().toISOString()
    };

    state.diffRecords.push(record);
    return state.diffRecords.length - 1;
  }

  function updateHistoryButtonsState() {
    const previousBtn = $("previousCodeBtn");
    const nextBtn = $("nextCodeBtn");
    if (previousBtn) previousBtn.disabled = state.historyIndex <= 0;
    if (nextBtn) nextBtn.disabled = state.historyIndex >= state.history.length - 1 || state.history.length === 0;
  }

  function saveCurrentCodeToHistory(force) {
    if (!window.editor || state.suppressHistoryCapture) return;
    const content = getEditorText();
    const current = state.history[state.historyIndex];

    if (!force && current && current.content === content) {
      updateHistoryButtonsState();
      return;
    }

    if (state.historyIndex < state.history.length - 1) {
      state.history = state.history.slice(0, state.historyIndex + 1);
    }

    state.history.push({
      content,
      timestamp: new Date().toISOString()
    });

    if (state.history.length > 100) {
      state.history.shift();
    }

    state.historyIndex = state.history.length - 1;
    updateHistoryButtonsState();
  }

  function navigateHistory(direction) {
    if (!state.history.length) return;
    const nextIndex = state.historyIndex + direction;
    if (nextIndex < 0 || nextIndex >= state.history.length) return;

    state.historyIndex = nextIndex;
    state.suppressHistoryCapture = true;
    window.editor.setValue(state.history[nextIndex].content, -1);
    state.suppressHistoryCapture = false;
    persistWorkspace();
    updateHistoryButtonsState();
    showSnackbar(`Loaded version from ${timestampLabel(state.history[nextIndex].timestamp)}.`);
  }

  function previousCode() {
    navigateHistory(-1);
  }

  function nextCode() {
    navigateHistory(1);
  }

  function addMessage(text, role, options) {
    const container = $("chat-messages");
    if (!container) return;

    const message = document.createElement("div");
    const safeRole = role === "user" ? "user" : role === "restored" ? "restored" : "ai";
    message.className = `message ${safeRole}`;
    message.dataset.messageId = createSessionId();
    if (options?.mode) message.dataset.messageMode = options.mode;

    const bubble = document.createElement("div");
    bubble.className = "message-bubble";
    bubble.innerHTML = formatMessageContent(text, safeRole, options && options.mode);
    message.appendChild(bubble);

    if (options && (options.footerText || options.diffIndex !== undefined)) {
      const footer = document.createElement("div");
      footer.style.marginTop = "8px";
      footer.style.fontSize = "11px";
      footer.style.color = "#5f6368";

      if (options.footerText) {
        const textNode = document.createElement("div");
        textNode.textContent = options.footerText;
        footer.appendChild(textNode);
      }

      if (options.diffIndex !== undefined && options.diffIndex !== null) {
        const button = document.createElement("button");
        button.type = "button";
        button.className = "diff-button";
        button.style.marginTop = "6px";
        button.textContent = "View changes";
        button.setAttribute("data-diff-index", String(options.diffIndex));
        footer.appendChild(button);
      }

      bubble.appendChild(footer);
    }

    container.appendChild(message);
    decorateMessage(message);
    container.scrollTop = container.scrollHeight;
    persistChatMessages();
    return message;
  }

  function chatSnapshot() {
    const snapshot = $("chat-messages")?.cloneNode(true);
    if (!snapshot) return "";
    snapshot.querySelectorAll("[data-chat-ui]").forEach(node => node.remove());
    snapshot.querySelectorAll(".is-active-draft,.is-editing-message,.desk-show-actions").forEach(node =>
      node.classList.remove("is-active-draft","is-editing-message","desk-show-actions"));
    return snapshot.innerHTML;
  }

  function chatButton(text, action) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "desk-button";
    button.textContent = text;
    button.dataset.chatAction = action;
    return button;
  }

  function messageText(message) {
    const bubble = message?.querySelector(".message-bubble");
    if (!bubble) return "";
    const raw = bubble.querySelector(".result-raw-source");
    if (raw) return raw.value.trim();
    const content = bubble.cloneNode(true);
    content.querySelectorAll("[data-chat-ui]").forEach(node => node.remove());
    content.querySelectorAll("[data-diff-index]").forEach(node => node.parentElement.remove());
    content.querySelectorAll("br").forEach(node => node.replaceWith("\n"));
    content.querySelectorAll("pre").forEach(node => node.replaceWith("\n"+node.textContent+"\n"));
    return content.textContent.trim();
  }

  function decorateMessage(message) {
    if (!message.querySelector(".message-bubble")) return;
    message.dataset.messageId ||= createSessionId();
    message.querySelector(":scope > .desk-message-tools")?.remove();
    const user = message.classList.contains("user");
    const status = !user && !message.querySelector(".ticket-result-card,.client-email-result") &&
      /^(?:Zoho is opening a new ticket\b|Zoho Edit Ticket \d+ selected\.|Zoho autofill stopped:)/i.test(messageText(message));
    message.classList.toggle("desk-system-message",status);
    if (status) return;
    const tools = document.createElement("div");
    tools.className = "desk-message-tools";
    tools.dataset.chatUi = "";
    if (message.dataset.editedAt) {
      const edited = document.createElement("span");
      edited.className = "desk-edited";
      edited.textContent = "Edited";
      tools.append(edited);
    }
    const copy = chatButton("Copy message","copy-message");
    const edit = chatButton("Edit message","edit-message");
    const icons = [
      [copy,'<rect x="8" y="8" width="11" height="11" rx="2"/><path d="M15 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h2"/>'],
      [edit,'<path d="M5 15 15.5 4.5a2.1 2.1 0 0 1 3 3L8 18l-4 1 1-4Z"/><path d="m13.5 6.5 4 4"/>']
    ];
    for (const [button,icon] of icons) {
      const label = button.textContent;
      button.title = label;
      button.setAttribute("aria-label",label);
      button.innerHTML = '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">'+icon+'</svg>';
      tools.append(button);
    }
    message.append(tools);
  }

  function hydrateChat() {
    if (state.outputMode === "zoho") upgradeSavedTicketMessages();
    $("chat-messages")?.querySelectorAll(".message").forEach(decorateMessage);
    renderInlineDraft();
    const session = getActiveSession();
    if (session) {
      session.modeChats[state.outputMode] = chatSnapshot();
      if (state.outputMode === "zoho") session.chatMessages = session.modeChats.zoho;
    }
  }

  function draftSnapshot() {
    const session = getActiveSession();
    const source = getMeaningfulWorkspaceText();
    const build = window.TicketAssistantZohoAutofill?.buildZohoPayload;
    if (!session || !source || !build) return null;
    const customer = window.MAUGetTicketCustomerLock?.();
    const payload = window.MAUWorkspaceDraft.reviewPayload(build(source,customer),session.draftReview);
    return { sessionId: session.id, profileId: state.activeProfileId, source, payload };
  }

  window.MAUWorkspaceZohoDraft = {
    snapshot: draftSnapshot,
    editing: () => !!$("chat-messages")?.querySelector("[data-draft-editing]"),
    commitReview(snapshot, payload) {
      const session = getActiveSession();
      if (state.activeProfileId !== snapshot.profileId || session?.id !== snapshot.sessionId ||
          snapshot.source !== getMeaningfulWorkspaceText() || this.editing()) return false;
      for (const label of window.MAUWorkspaceDraft.reviewLabels) {
        if (payload.fields[label] !== snapshot.payload.fields[label]) session.draftReview[label] = payload.fields[label];
      }
      const saved = markActiveSessionUpdated();
      if (!saved && !isGuestProfileId(state.activeProfileId)) showSnackbar("The reviewed draft is available in this tab. Browser storage could not save it.");
      renderInlineDraft();
      return true;
    }
  };

  function renderInlineDraft(editing = false) {
    const container = $("chat-messages");
    if (!container || state.outputMode !== "zoho") return;
    const session = getActiveSession();
    const snapshot = draftSnapshot();
    const anchor = [...container.querySelectorAll(".message")].find(message => message.dataset.messageId === session?.draftMessageId);
    if (snapshot && anchor && !anchor.querySelector(".ticket-result-card")) {
      const fallback = document.createElement("div");
      fallback.dataset.chatUi = "";
      const parsed = parseTicketReply(window.MAUWorkspaceDraft.copyFields(snapshot.payload));
      if (parsed) { fallback.innerHTML = renderTicketReply(parsed); anchor.append(fallback); }
    }
    const cards = [...container.querySelectorAll(".ticket-result-card")];
    for (const card of cards) {
      card.classList.remove("is-active-draft");
      card.querySelectorAll("[data-draft-ui]").forEach(node => node.remove());
    }
    if (!session || !cards.length) return;
    let active = cards.find(card => card.closest(".message")?.dataset.messageId === session.draftMessageId);
    if (!active && snapshot && !session.draftMessageId) {
      active = cards[cards.length-1];
      session.draftMessageId = active.closest(".message")?.dataset.messageId || "";
    }
    for (const card of cards) {
      const actions = card.querySelector(".result-action-set");
      const isActive = card === active && !!snapshot;
      const controls = document.createElement("span");
      controls.className = "desk-draft-actions";
      controls.dataset.chatUi = "";
      controls.dataset.draftUi = "";
      if (isActive && !editing) controls.append(chatButton("Edit draft","edit-draft"),chatButton("Fill Zoho Form","fill-draft"));
      if (!isActive) controls.append(chatButton("Use as draft","use-draft"));
      actions?.prepend(controls);
    }
    if (!active || !snapshot) return;
    active.classList.add("is-active-draft");
    const schema = window.MAUWorkspaceDraft;
    const fields = snapshot.payload.fields;
    const form = document.createElement("div");
    form.className = "desk-draft";
    form.dataset.chatUi = "";
    form.dataset.draftUi = "";
    if (editing) form.dataset.draftEditing = "";
    const intake = window.MAUSandzTicketIntake;
    const choices = {
      Channel: intake?.channels, "Ticket Source": intake?.sources, "Support Level": intake?.levels,
      "Account Name": snapshot.payload.accountChoices, "Ticket Category": ["Request","Incident"],
      Priority: ["Low","Medium","High","Urgent"], Solutions: ["MS","SI"], "Severity Level": ["Sev1","Sev2","Sev3","Sev4"]
    };
    for (const group of schema.groups) {
      const section = document.createElement("section");
      section.className = "desk-form-section";
      const title = document.createElement("h3");
      title.textContent = group.name;
      const grid = document.createElement("div");
      grid.className = "desk-form-grid";
      for (const label of group.fields) {
        const item = document.createElement(editing && !schema.readOnly.has(label) ? "label" : "div");
        item.className = schema.wide.has(label) ? "desk-field desk-field-wide" : "desk-field";
        const heading = document.createElement("span");
        heading.className = "desk-field-label";
        heading.textContent = label;
        item.append(heading);
        const value = String(fields[label] || "");
        if (editing && !schema.readOnly.has(label)) {
          const options = choices[label];
          let input;
          if (options?.length) {
            input = document.createElement("select");
            for (const option of new Set(["",...options,value])) {
              input.add(new Option(option || "Choose in Zoho",option));
            }
          } else {
            input = document.createElement(label.includes("Description") ? "textarea" : "input");
            if (input.tagName === "INPUT") input.type = label === "Email" ? "email" : "text";
          }
          input.value = value;
          input.dataset.draftField = label;
          item.append(input);
        } else {
          const content = document.createElement("span");
          content.className = "desk-field-value";
          content.textContent = value || (snapshot.payload.reviewFields?.includes(label) ? "Review in Zoho" : "—");
          item.append(content);
        }
        grid.append(item);
      }
      section.append(title,grid);
      form.append(section);
    }
    if (editing) {
      const footer = document.createElement("div");
      footer.className = "desk-draft-footer";
      const error = document.createElement("p");
      error.setAttribute("role","alert");
      footer.append(error,chatButton("Cancel","cancel-draft"),chatButton("Save draft","save-draft"));
      form.append(footer);
    }
    active.querySelector(".result-header").after(form);
    if (editing) form.querySelector("[data-draft-field]")?.focus();
  }

  function setActiveDraft(message, raw) {
    const session = getActiveSession();
    const source = formatWorkspaceSpacing(repairText(raw).trim()
      .replace(/^\x60{3}(?:text)?[ \t]*\r?\n|\r?\n\x60{3}[ \t]*$/gi,""));
    if (!session || !source) return false;
    const current = window.MAUGetTicketCustomerLock?.()?.key;
    const candidate = window.MAUCustomerSafety?.sourceIdentity({ userText: source });
    if (candidate?.ambiguous || (candidate?.key && current && candidate.key !== current)) {
      showSnackbar("This draft belongs to a different customer. Open the original customer chat to use it.");
      return false;
    }
    session.draftMessageId = message?.dataset.messageId || "";
    session.draftReview = {};
    setEditorText(source);
    saveCurrentCodeToHistory(true);
    updateSessionControls();
    renderInlineDraft();
    return true;
  }

  function saveInlineDraft(button) {
    const form = button.closest("[data-draft-editing]");
    const snapshot = draftSnapshot();
    const session = getActiveSession();
    if (!form || !snapshot || !session) return;
    const inputs = [...form.querySelectorAll("[data-draft-field]")];
    const invalid = inputs.find(input => !input.checkValidity());
    if (invalid) { invalid.reportValidity(); return; }
    const requested = Object.fromEntries(inputs.map(input => [input.dataset.draftField,input.value]));
    const build = source => window.TicketAssistantZohoAutofill.buildZohoPayload(source,window.MAUGetTicketCustomerLock?.());
    const result = window.MAUWorkspaceDraft.validateEdits(snapshot.source,requested,snapshot.payload,build,session.draftReview);
    if (result.error) { form.querySelector("[role=alert]").textContent = result.error; return; }
    setEditorText(result.source);
    session.draftReview = result.review;
    const saved = markActiveSessionUpdated();
    saveCurrentCodeToHistory(true);
    updateSessionControls();
    renderInlineDraft();
    showSnackbar(saved ? "Ticket draft saved." : "Ticket draft updated in this tab.");
    $("chat-messages")?.querySelector(".is-active-draft [data-chat-action='edit-draft']")?.focus();
  }

  function editMessage(message) {
    if (!message || message.classList.contains("is-editing-message")) return;
    const editor = document.createElement("div");
    editor.className = "desk-message-editor";
    editor.dataset.chatUi = "";
    const input = document.createElement("textarea");
    input.setAttribute("aria-label","Edit saved message");
    input.value = messageText(message);
    const controls = document.createElement("div");
    controls.append(chatButton("Cancel","cancel-message"),chatButton("Save edit","save-message"));
    editor.append(input,controls);
    message.classList.add("is-editing-message");
    message.append(editor);
    input.focus();
  }

  function finishMessageEdit(message, save) {
    const editor = message?.querySelector(".desk-message-editor");
    if (!editor) return;
    if (save) {
      const updated = editor.querySelector("textarea").value.trim();
      if (!updated) { showSnackbar("Enter message text before saving."); return; }
      if (updated !== messageText(message)) {
        const bubble = message.querySelector(".message-bubble");
        const footer = bubble.querySelector("[data-diff-index]")?.parentElement;
        const role = message.classList.contains("user") ? "user" : "ai";
        const mode = message.dataset.messageMode || (state.outputMode === "email" ? "email" : undefined);
        bubble.innerHTML = formatMessageContent(updated,role,mode);
        if (footer) bubble.append(footer);
        message.dataset.editedAt = new Date().toISOString();
        const saved = persistChatMessages();
        showSnackbar(saved ? "Message edit saved." : "Message edited in this tab.");
      }
    }
    editor.remove();
    message.classList.remove("is-editing-message");
    decorateMessage(message);
    renderInlineDraft();
    message.querySelector("[data-chat-action='edit-message']")?.focus();
  }

  async function copyChatSession() {
    const session = getActiveSession();
    if (!session) return;
    const names = { zoho:"Zoho ticket",email:"Client email",qa:"Troubleshooting" };
    const sections = [];
    for (const [mode,name] of Object.entries(names)) {
      const template = document.createElement("template");
      template.innerHTML = mode === state.outputMode ? chatSnapshot() : session.modeChats[mode] || "";
      const messages = [...template.content.querySelectorAll(".message")].map(message =>
        (message.classList.contains("user") ? "You" : "MAU") + (message.dataset.editedAt ? " (edited)" : "") + ":\n" + messageText(message));
      if (messages.length) sections.push(name+"\n\n"+messages.join("\n\n"));
    }
    const copied = sections.length && await copyResponseValue([session.name,...sections].join("\n\n"));
    showSnackbar(copied ? "Chat copied." : "No chat text was copied.");
  }

  function persistChatMessages() {
    if (state.suppressSessionPersistence) return;
    const session = getActiveSession();
    if (!session) return;
    ensureModeChats(session);
    session.modeChats[state.outputMode] = chatSnapshot();
    if (state.outputMode === 'zoho')session.chatMessages=session.modeChats.zoho;
    return markActiveSessionUpdated();
  }

  function persistConversation() {
    if (state.suppressSessionPersistence) return;
    const session = getActiveSession();
    if (!session) return;
    ensureModeChats(session);
    session.modeConversations[state.outputMode] = state.chatConversation.slice();
    if(state.outputMode==='zoho')session.chatConversation=state.chatConversation.slice();
    markActiveSessionUpdated();
  }

  function setLoading(isLoading) {
    state.isSending = isLoading;
    document.querySelectorAll('[data-output-mode]').forEach(button=>button.disabled=isLoading);
    $("loading-indicator").classList.toggle("active", isLoading);
    $("send-button").disabled = isLoading;
  }

  function buildAttachmentSummary(attachment) {
    return {
      id: attachment.id,
      name: attachment.name,
      status: attachment.status,
      ocrText: attachment.ocrText,
      addedAt: Number(attachment.addedAt || 0)
    };
  }

  function persistAttachmentSummaries() {
    safeLocalStorageSet(STORAGE_KEYS.attachments, JSON.stringify(state.attachments.map(buildAttachmentSummary)));
  }

  function getCombinedOcrText() {
    return state.attachments
      .filter(function (attachment) {
        return attachment.status === "ready" && String(attachment.ocrText || "").trim();
      })
      .map(function (attachment) {
        return `[${attachment.name}]\n${attachment.ocrText.trim()}`;
      })
      .join("\n\n");
  }

  function updateAttachmentSummaryActions() {
    const count = state.attachments.length;
    if ($('attachmentCount')) $('attachmentCount').textContent = count ? `(${count})` : '';
    if ($('clearAttachmentsBtn')) $('clearAttachmentsBtn').hidden = !count;
    if ($('composerAttachments')) $('composerAttachments').hidden = !count;
  }

  function renderAttachmentTray() {
    const tray = $('attachmentTray');
    if (!tray) return;
    updateAttachmentSummaryActions();
    tray.replaceChildren();
    state.attachments.forEach(attachment => {
      const card = document.createElement('div');card.className='composer-image-item';
      const preview = document.createElement('img');preview.src = attachment.previewUrl || '';
      preview.alt=attachment.name; preview.title=attachment.name;
      card.appendChild(preview);
      const remove = document.createElement('button');remove.type='button';remove.className='composer-remove-image';
      remove.textContent='×';remove.title='Remove '+attachment.name;remove.setAttribute('aria-label','Remove '+attachment.name);
      remove.addEventListener('click',()=>removeAttachment(attachment.id));card.appendChild(remove);
      tray.appendChild(card);
    });
    persistAttachmentSummaries();
  }

  function fileToGeminiImage(attachment) {
    return new Promise((resolve,reject) => {
      const file = attachment && attachment.file;
      if (!file || !/^image\/(?:png|jpeg|webp)$/i.test(file.type)) {
        reject(new Error('Please attach PNG or JPEG screenshots.'));return;
      }
      if (file.size > 9_000_000) {reject(new Error('Screenshot too large. Use an image smaller than 9 MB.'));return;}
      const reader = new FileReader();
      reader.onerror=()=>reject(new Error('Could not read screenshot.'));
      reader.onload=()=>resolve({mimeType:file.type,data:String(reader.result||'').split(',')[1]||''});
      reader.readAsDataURL(file);
    });
  }

  function removeAttachment(id) {
    const index = state.attachments.findIndex(function (attachment) {
      return attachment.id === id;
    });
    if (index === -1) return;

    const item = state.attachments[index];
    if (item.previewUrl) {
      URL.revokeObjectURL(item.previewUrl);
    }
    state.attachments.splice(index, 1);
    renderAttachmentTray();
  }

  function clearAttachments() {
    state.attachments.forEach(function (attachment) {
      if (attachment.previewUrl) {
        URL.revokeObjectURL(attachment.previewUrl);
      }
    });
    state.attachments = [];
    renderAttachmentTray();
    showSnackbar("Cleared screenshot attachments.");
  }

  function addAttachment(file) {
    if (!file || !file.type || !file.type.startsWith("image/")) {
      return;
    }

    const attachment = {
      id: `attachment-${Date.now()}-${state.attachmentCounter += 1}`,
      name: file.name || `screenshot-${state.attachmentCounter}.png`,
      file,
      previewUrl: URL.createObjectURL(file),
      status: "ready",
      ocrText: "",
      addedAt: Date.now()
    };

    if (state.attachments.length >= 4) {URL.revokeObjectURL(attachment.previewUrl);showSnackbar('Attach up to 4 images per message.');return;}
    if (file.size > 9_000_000) {URL.revokeObjectURL(attachment.previewUrl);showSnackbar('Please use an image smaller than 9 MB.');return;}
    state.attachments.push(attachment);
    renderAttachmentTray();
  }

  function handleImageFiles(fileList) {
    Array.from(fileList || []).forEach(addAttachment);
  }

  function getReadyOcrTextOrWarn() {
    const text = getCombinedOcrText();
    if (!text) {
      showSnackbar("No OCR text is ready yet.");
      return "";
    }
    return text;
  }

  function appendOcrToWorkspace() {
    const text = getReadyOcrTextOrWarn();
    if (!text || !window.editor) return;
    const current = getEditorText();
    const separator = current.trim() ? "\n\n" : "";
    setEditorText(current + separator + text);
    saveCurrentCodeToHistory(true);
    showSnackbar("OCR text appended to the workspace.");
  }

  function replaceWorkspaceWithOcr() {
    const text = getReadyOcrTextOrWarn();
    if (!text) return;
    setEditorText(text);
    saveCurrentCodeToHistory(true);
    showSnackbar("Workspace replaced with OCR text.");
  }

  function insertTextIntoWorkspace(text) {
    if (!window.editor) return;
    const selectionRange = window.editor.getSelectionRange();
    window.editor.session.replace(selectionRange, String(text || ""));
    persistWorkspace();
    saveCurrentCodeToHistory(true);
  }

  function insertOcrIntoWorkspace() {
    const text = getReadyOcrTextOrWarn();
    if (!text) return;
    insertTextIntoWorkspace(text);
    showSnackbar("OCR text inserted at the cursor.");
  }

  function sendWorkspaceToAssistant() {
    $("chat-input").value = getEditorText();
    sendMessage();
  }

  function getMeaningfulWorkspaceText() {
    const workspace = getEditorText().trim();
    return normalizeText(workspace) === normalizeText(DEFAULT_WORKSPACE) ? "" : workspace;
  }

  function normalizeText(text) {
    return String(text || "")
      .toLowerCase()
      .replace(/[^\w\s/-]+/g, " ")
      .replace(/\s+/g, " ")
      .trim();
  }

  function toTitleCaseLabel(value) {
    return String(value || "")
      .toLowerCase()
      .split(/\s+/)
      .filter(Boolean)
      .map(function (part) {
        return part.charAt(0).toUpperCase() + part.slice(1);
      })
      .join(" ");
  }

  function getCanonicalSubjectCustomerLabel(account, customer) {
    // Historical naming conventions take precedence over free-form title case.
    const history = window.MAUAccountHistory;
    if (history) {
      for (const raw of [customer, account]) {
        const mapped = history.findByCompany(String(raw || "").replace(/\s*[-–]\s*Sandz\s*$/i,""));
        if (mapped) return mapped.subject;
      }
    }
    const candidates = [
      normalizeText(account),
      normalizeText(customer)
    ].filter(Boolean);
    for (let index = 0; index < candidates.length; index += 1) {
      const mapped = SUBJECT_LABEL_RULES.get(candidates[index]);
      if (mapped) return mapped;
    }
    return toTitleCaseLabel(customer || account || "");
  }

  function extractPromptBlock(prompt, startMarker, endMarker) {
    const raw = String(prompt || "");
    const start = raw.indexOf(startMarker);
    if (start === -1) return "";
    const fromStart = raw.slice(start + startMarker.length);
    const end = endMarker ? fromStart.indexOf(endMarker) : -1;
    return end === -1 ? fromStart : fromStart.slice(0, end);
  }

  function parseYearValue(value) {
    const match = String(value || "").match(/\b(20\d{2})\b/);
    return match ? Number(match[1]) : -1;
  }

  function parseSiMsDatabaseRows() {
    if (siMsDatabaseRowsCache) return siMsDatabaseRowsCache;

    const block = extractPromptBlock(ZOHO_GENERATOR_PROMPT, SI_MS_DATABASE_MARKER, ENROLLED_ACCOUNTS_MARKER);
    const rows = block
      .split(/\r?\n/)
      .map(function (line) { return line.trim(); })
      .filter(function (line) { return line && line.includes("|"); })
      .map(function (line, index) {
        const parts = line.split("|").map(function (part) { return part.trim(); });
        return {
          index: index,
          account: parts[0] || "",
          project: parts[1] || "",
          year: parts[2] || "",
          solution: parts[3] || "",
          product: parts[4] || "",
          primarySe: parts[5] || "",
          secondarySe: parts[6] || "",
          yearValue: parseYearValue(parts[2] || "")
        };
      })
      .filter(function (row) {
        return row.account && (row.solution === "MS" || row.solution === "SI");
      });

    siMsDatabaseRowsCache = rows;
    return rows;
  }

  function buildAccountProfiles() {
    if (accountProfilesCache) return accountProfilesCache;

    const profiles = new Map();
    parseSiMsDatabaseRows().forEach(function (row) {
      const key = normalizeText(row.account);
      if (!key) return;
      if (!profiles.has(key)) {
        profiles.set(key, {
          key: key,
          account: row.account,
          rows: [],
          types: new Set()
        });
      }
      const profile = profiles.get(key);
      profile.rows.push(row);
      profile.types.add(row.solution);
    });

    accountProfilesCache = profiles;
    return profiles;
  }

  function scoreFieldMatch(haystack, field) {
    const normalizedField = normalizeText(field);
    if (!haystack || !normalizedField) return 0;
    if (haystack.includes(normalizedField)) {
      return 50 + normalizedField.length;
    }

    const tokens = normalizedField
      .split(" ")
      .map(function (token) { return token.trim(); })
      .filter(function (token) {
        return token.length >= 4 && !ACCOUNT_MATCH_STOP_WORDS.has(token);
      });
    if (!tokens.length) return 0;

    const overlaps = tokens.filter(function (token) { return haystack.includes(token); });
    if (overlaps.length >= 2) return overlaps.length * 12;
    if (overlaps.length === tokens.length && overlaps.length > 0) return overlaps.length * 8;
    return 0;
  }

  function compareRowsByYearDesc(a, b) {
    if (b.yearValue !== a.yearValue) return b.yearValue - a.yearValue;
    return a.index - b.index;
  }

  function findBestProjectRow(profile, haystack) {
    if (!profile || !Array.isArray(profile.rows) || !haystack) return null;

    const ranked = profile.rows
      .filter(function (row) { return row.solution === "MS" || row.solution === "SI"; })
      .map(function (row) {
        const projectScore = scoreFieldMatch(haystack, row.project);
        const productScore = scoreFieldMatch(haystack, row.product);
        return {
          row: row,
          score: (projectScore * 2) + productScore
        };
      })
      .filter(function (entry) { return entry.score > 0; })
      .sort(function (a, b) {
        if (b.score !== a.score) return b.score - a.score;
        return compareRowsByYearDesc(a.row, b.row);
      });

    return ranked.length ? ranked[0].row : null;
  }

  function findNewestTypedRow(profile) {
    if (!profile || !Array.isArray(profile.rows)) return null;
    const typedRows = profile.rows
      .filter(function (row) { return row.solution === "MS" || row.solution === "SI"; })
      .sort(compareRowsByYearDesc);
    return typedRows.length ? typedRows[0] : null;
  }

  function resolveAccountFromText(text) {
    const haystack = normalizeText(text);
    if (!haystack) return null;

    const aliasMatches = ACCOUNT_ALIAS_RULES
      .map(function (rule) {
        const bestAlias = rule.aliases
          .map(function (alias) { return normalizeText(alias); })
          .filter(function (alias) { return alias && haystack.includes(alias); })
          .sort(function (a, b) { return b.length - a.length; })[0];
        if (!bestAlias) return null;
        return {
          account: rule.account,
          customer: rule.customer,
          matchedAlias: bestAlias,
          score: bestAlias.length + 1000
        };
      })
      .filter(Boolean)
      .sort(function (a, b) { return b.score - a.score; });
    if (aliasMatches.length) return aliasMatches[0];

    const profiles = Array.from(buildAccountProfiles().values());
    const directMatches = profiles
      .map(function (profile) {
        const normalizedAccount = normalizeText(profile.account);
        if (!normalizedAccount || !haystack.includes(normalizedAccount)) return null;
        return {
          account: profile.account,
          customer: profile.account,
          matchedAlias: normalizedAccount,
          score: normalizedAccount.length
        };
      })
      .filter(Boolean)
      .sort(function (a, b) { return b.score - a.score; });

    return directMatches.length ? directMatches[0] : null;
  }

  function extractWorkspaceFieldValue(text, label) {
    const raw = String(text || "");
    const escapedLabel = String(label || "").replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const pattern = new RegExp(`^\\s*${escapedLabel}\\s*:\\s*(.*)$`, "im");
    const match = raw.match(pattern);
    return match ? String(match[1] || "").trim() : "";
  }

  function resolveNormalizedAccountKey(text) {
    const match = resolveAccountFromText(text);
    return match ? normalizeText(match.account || match.customer || "") : "";
  }

  function getLatestReadyOcrText() {
    for (let index = state.attachments.length - 1; index >= 0; index -= 1) {
      const attachment = state.attachments[index];
      if (attachment && attachment.status === "ready" && String(attachment.ocrText || "").trim()) {
        return String(attachment.ocrText || "").trim();
      }
    }
    return "";
  }

  function resolveAccountKeyFromContext(workspaceText, ocrText, userText) {
    const userMatch = resolveNormalizedAccountKey(userText);
    if (userMatch) return userMatch;

    const latestOcrText = getLatestReadyOcrText();
    const ocrMatch = resolveNormalizedAccountKey(latestOcrText || ocrText);
    if (ocrMatch) return ocrMatch;

    const workspace = String(workspaceText || "");
    const explicitFields = [
      extractWorkspaceFieldValue(workspace, "Customer Company Name"),
      extractWorkspaceFieldValue(workspace, "Account Name")
    ].filter(Boolean).join("\n");
    const explicitMatch = resolveNormalizedAccountKey(explicitFields);
    if (explicitMatch) return explicitMatch;

    return resolveNormalizedAccountKey(workspaceText);
  }

  function findIncomingCustomer(userText) {
    const raw = String(userText || '');
    const normalized = ` ${normalizeText(raw)} `;
    const explicit = raw.match(/^\s*(?:Customer Company Name|Account Name|Customer|Company)\s*:\s*(.+)$/im);
    const leading = raw.match(/(?:^|[.!?\n]\s*|\b)(?:now|switch to|new ticket for|next customer|for customer)\s+([^\n.!?,:;]+)/i);
    const candidates = [explicit?.[1], leading?.[1], raw].filter(Boolean);
    function scan(value) {
      const haystack = ` ${normalizeText(value)} `;
      const found = new Map();
      ACCOUNT_ALIAS_RULES.forEach(rule => {
        for (const alias of rule.aliases) {
          const word = normalizeText(alias);
          if (!word || word.length < 3) continue;
          if (haystack.includes(` ${word} `)) {
            found.set(normalizeText(rule.account), rule);
            break;
          }
        }
      });
      // Preserve only one matching parent when a longer label contains its shorter alias.
      const keys = [...found.keys()];
      if (keys.includes('bpitc')) found.delete('bpi');
      if (!found.size && window.MAUAccountHistory?.records) {
        const historyMatches = window.MAUAccountHistory.records
          .flatMap(record => record.aliases.map(alias => ({
            record, alias:normalizeText(alias)
          })))
          .filter(item => item.alias.length >= 3 && haystack.includes(` ${item.alias} `))
          .sort((a,b) => b.alias.length - a.alias.length);
        if (historyMatches.length) {
          const bestLength = historyMatches[0].alias.length;
          historyMatches.filter(item => item.alias.length === bestLength).forEach(item => {
            found.set(item.record.id, item.record);
          });
        }
      }
      return [...found.keys()];
    }
    for (let index = 0; index < candidates.length; index++) {
      if (index < 2) {
        const lead = ` ${normalizeText(candidates[index])} `;
        const choices = ACCOUNT_ALIAS_RULES.flatMap(rule => rule.aliases
          .map(alias => ({key:normalizeText(rule.account),alias:normalizeText(alias)}))
          .filter(item => item.alias.length>=3 && lead.startsWith(` ${item.alias} `)))
          .sort((a,b) => b.alias.length - a.alias.length);
        if (choices.length) return {key:choices[0].key, ambiguous:false};
      }
      const matches = scan(candidates[index]);
      if (index < 2 && matches.length === 1) return {key:matches[0], ambiguous:false};
      if (index === candidates.length - 1) return {key:matches.length===1?matches[0]:'', ambiguous:matches.length>1};
    }
    return {key:'',ambiguous:false};
  }

  function startCleanCustomerChat(accountKey, notification = true) {
    // Keep the old chat as a separate named session, never send it to the new customer's AI request.
    const current = getActiveSession();
    if (current) {
      persistChatMessages();
      persistConversation();
    }
    // Pending screenshots belong to the new message; preserve them during a customer switch.
    // Previously sent screenshots are cleared after the successful send.
    const pendingImages = state.attachments.slice();
    state.attachments = [];
    clearRuntimeAttachments();
    state.attachments = pendingImages;
    renderAttachmentTray();
    const account = ACCOUNT_ALIAS_RULES.find(r => normalizeText(r.account) === accountKey);
    const historical = window.MAUAccountHistory?.records?.find(item => item.id === accountKey);
    const name = account ? account.customer : (historical ? historical.customer : (accountKey || getNextSessionName()));
    const session = createSessionRecord(name, DEFAULT_WORKSPACE, '', []);
    session.lastPromptedAccount = accountKey || '';
    state.chatSessions.push(session);
    state.activeSessionId = session.id;
    saveSessionStore();
    applySessionToUi(session);
    state.pendingFreshAccountContext = true;
    if (notification) showSnackbar(`New ${name} chat. Previous customer's messages were not included.`);
    return session;
  }

  function maybeResetAiContextForAccountChange(currentAccountKey, mode) {
    if (mode === "bridge" || !currentAccountKey) return;
    const session = getActiveSession();
    if (!session) return;

    const previousAccountKey = normalizeText(session.lastPromptedAccount || "");
    if (!previousAccountKey || previousAccountKey === currentAccountKey) return;

    startCleanCustomerChat(currentAccountKey);
  }

  function splitWorkspaceIntoTicketBlocks(workspaceText) {
    const raw = String(workspaceText || "").trim();
    if (!raw) return [];
    const pattern = /^Customer Company Name:\s*.*$/gim;
    const starts = [];
    let match;
    while ((match = pattern.exec(raw))) {
      starts.push(match.index);
    }
    if (!starts.length) return [];
    return starts.map(function (start, index) {
      const end = index + 1 < starts.length ? starts[index + 1] : raw.length;
      return raw.slice(start, end).trim();
    }).filter(Boolean);
  }

  function scopeWorkspaceForAccount(workspaceText, currentAccountKey) {
    const workspace = String(workspaceText || "").trim();
    if (!workspace) return "";

    const blocks = splitWorkspaceIntoTicketBlocks(workspace);
    if (!blocks.length) {
      if (!currentAccountKey) return workspace;
      const verified = window.MAUCustomerSafety?.sourceIdentity({userText:workspace});
      const workspaceKey = verified?.key || resolveNormalizedAccountKey(workspace);
      return !workspaceKey || workspaceKey === currentAccountKey ? workspace : "";
    }

    if (!currentAccountKey) {
      return blocks[blocks.length - 1] || "";
    }

    const matchingBlocks = blocks.filter(function (block) {
      const verified=window.MAUCustomerSafety?.sourceIdentity({userText:block});
      return (verified?.key || resolveNormalizedAccountKey(block)) === currentAccountKey;
    });
    return matchingBlocks.length ? matchingBlocks[matchingBlocks.length - 1] : "";
  }

  function scopeOcrForAccount(currentAccountKey, accountJustChanged) {
    const session = getActiveSession();
    const resetAt = Number(session && session.lastContextResetAt || 0);
    const scoped = state.attachments
      .filter(function (attachment) {
        return attachment && attachment.status === "ready" && String(attachment.ocrText || "").trim();
      })
      .filter(function (attachment) {
        const ocrText = String(attachment.ocrText || "").trim();
        if (!currentAccountKey) return !accountJustChanged;
        const verified=window.MAUCustomerSafety?.sourceIdentity({ocrText});
        if (verified?.ambiguous) return false;
        if (verified?.key) return verified.key === currentAccountKey;
        if (resolveNormalizedAccountKey(ocrText) === currentAccountKey) return true;
        if (!resetAt) return !accountJustChanged;
        return Number(attachment.addedAt || 0) >= resetAt;
      })
      .map(function (attachment) {
        return `[${attachment.name}]\n${String(attachment.ocrText || "").trim()}`;
      });
    return scoped.join("\n\n").trim();
  }

  function buildScopedPromptContext(userPrompt, currentAccountKey) {
    const workspace = getMeaningfulWorkspaceText();
    const scopedWorkspace = scopeWorkspaceForAccount(workspace, currentAccountKey);
    const scopedOcrText = scopeOcrForAccount(currentAccountKey, state.pendingFreshAccountContext);
    return {
      workspace: scopedWorkspace,
      ocrText: scopedOcrText,
      userText: String(userPrompt || "").trim(),
      freshAccountContext: Boolean(state.pendingFreshAccountContext)
    };
  }

  function getAccountClassificationDecision(text) {
    const resolved = resolveAccountFromText(text);
    if (!resolved) return null;

    const profiles = buildAccountProfiles();
    const profile = profiles.get(normalizeText(resolved.account))
      || profiles.get(normalizeText(resolved.customer));
    if (!profile) return null;

    const typedRows = profile.rows.filter(function (row) { return row.solution === "MS" || row.solution === "SI"; });
    const typeList = Array.from(profile.types.values()).sort();
    const bestRow = findBestProjectRow(profile, normalizeText(text));
    const newestRow = findNewestTypedRow(profile);

    if (!typeList.length) return null;
    if (typeList.length === 1) {
      return {
        account: profile.account,
        customer: resolved.customer,
        profileType: "single",
        classification: typeList[0],
        reason: "single-type account",
        matchedRow: newestRow,
        typedRows: typedRows.length,
        msCount: typedRows.filter(function (row) { return row.solution === "MS"; }).length,
        siCount: typedRows.filter(function (row) { return row.solution === "SI"; }).length
      };
    }

    if (bestRow) {
      return {
        account: profile.account,
        customer: resolved.customer,
        profileType: "mixed-row-match",
        classification: bestRow.solution,
        reason: "project/product row match",
        matchedRow: bestRow,
        typedRows: typedRows.length
      };
    }

    return {
      account: profile.account,
      customer: resolved.customer,
      profileType: "mixed-fallback",
      classification: "",
      reason: "service not confirmed for mixed account",
      matchedRow: null,
      typedRows: typedRows.length
    };
  }

  // Use the same embedded SI/MS project database for the final ticket check
  // as the prompt generator. This is never derived from the old Zoho subject.
  window.MAUProjectDatabase = Object.freeze({ decide: getAccountClassificationDecision });

  function formatRowSummary(row) {
    if (!row) return "No typed row summary available.";
    const detail = [row.project, row.year, row.solution, row.product].filter(Boolean).join(" | ");
    return detail || row.account;
  }

  function buildAccountClassificationPrompt(text) {
    const decision = getAccountClassificationDecision(text);
    const service = window.MAUServiceLine?.resolve(text, null, decision);
    if (service?.type) {
      const customerLabel=service.customer || decision?.customer || '';
      return `Verified service-line rule for this current ticket:\n- Use Solutions: ${service.type}.\n- Use subject prefix ${window.MAUServiceLine.PREFIX[service.type]}.\n- Customer: ${customerLabel}.\n- Evidence: ${service.reason}.\n- Do not substitute SI from a generic migration/maintenance keyword or from the newest account record.\n- The matched SI/MS customer-project database determines service type even if an existing Zoho subject has a conflicting prefix. Flag the old prefix as inconsistent, but use the database type.`;
    }
    if (!decision) return "";
    if (!decision.classification) return "Service line MS or SI is not confirmed for this mixed-service account. Ask for the supported project/service before assigning a subject prefix or Solutions.";

    const prefix = decision.classification === "SI" ? "SANDZ-SI" : "SANDZ-MSDCO";
    const subjectCustomerLabel = getCanonicalSubjectCustomerLabel(decision.account, decision.customer);
    const normalizedContext = normalizeText(text);
    const isSiDeliveryActivity = /(?:migration|cabling|implementation|deployment|refresh|upgrade|cutover|relocation|scheduled activity|project activity)/.test(normalizedContext);
    const lines = [
      "Account classification override:",
      `- Resolved account from current ticket context: ${decision.account}`,
      `- Final customer/company label to keep aligned: ${decision.customer}`,
      `- In the Subject line, use this customer label: ${subjectCustomerLabel}`,
      `- Output Solutions: ${decision.classification}`,
      `- Use subject prefix: ${prefix}`,
      `- Prefer ${decision.classification} row(s) for SE matching for this account.`,
      "- Do not let generic wording alone override this account classification."
    ];

    if (decision.profileType === "single") {
      lines.push(`- This account is single-type in the embedded SI/MS database: ${decision.msCount} MS row(s), ${decision.siCount} SI row(s).`);
      lines.push(`- Use the account default classification unless the ticket text clearly proves a specific opposite-type row, which is not present for this account.`);
    } else if (decision.profileType === "mixed-row-match") {
      lines.push(`- This account has both MS and SI rows, and the best matching row is: ${formatRowSummary(decision.matchedRow)}`);
      lines.push("- Use that matched row type consistently for Solutions, subject prefix, and SE row selection.");
    } else {
      lines.push(`- This account has both MS and SI rows, but no clear project/product row match was found in the current ticket context.`);
      lines.push(`- Fallback to the newest typed row for this account: ${formatRowSummary(decision.matchedRow)}`);
    }
    if (isSiDeliveryActivity) {
      lines.push("- The current ticket clearly describes one-time delivery work such as migration/cabling/project activity, so keep the final output aligned to the SI request flow and do not let generic managed-support wording pull it back to MS.");
    }

    return lines.join("\n");
  }

  function detectBridgeCallMode(text) {
    return BRIDGE_TRIGGER_PATTERNS.some(function (pattern) {
      return pattern.test(String(text || ""));
    });
  }

  function detectExplicitGenerationRequest(text) {
    return GENERATION_TRIGGER_PATTERNS.some(function (pattern) {
      return pattern.test(String(text || ""));
    });
  }

  function isChatAside(text) {
    return /^(?:hi|hello|hey|good (?:morning|afternoon|evening|day)|thanks|thank you|that helped|okay|ok|got it)(?:[!.,\s]*(?:there|team|mau|again|very much)?[!.,\s]*)$/i.test(String(text || "").trim());
  }

  function detectInteractionMode(userText, workspaceText, ocrText, hasImage = false) {
    const user = String(userText || "").trim();
    if (isChatAside(user)) return "chat";
    if (detectBridgeCallMode(user) && !/^(?:what (?:is|are)|define|explain)\b/i.test(user)) return "bridge";
    const question = QA_TRIGGER_PATTERNS.some(pattern => pattern.test(user));
    const instructional = /^(?:how|why|what|when|where|which|should i|can (?:i|we)|could (?:i|we))\b/i.test(user);
    if (!instructional && detectExplicitGenerationRequest(user)) return "standard";
    const reference = /\b(?:this|that|the current|above)\b.{0,24}\b(?:ticket|alert|issue|incident|draft|customer|field|account)\b/i;
    const technical = /\b(?:backup|replication|restore|storage|server|database|network|firewall|vpn|vpg|vm|api|console|device|login|log in|zerto|veeam|atempo|rackware)\b/i.test(user);
    if (question) {
      return technical || /\b(?:ticket|alert|incident|severity|zoho)\b/i.test(user) ||
        (reference.test(user) && hasUsableIncidentDetails(workspaceText)) ? "qa" : "chat";
    }
    const rawRequest = user.match(/^(?:subject|customer company name|issue description|ticket category|issue category|ticket properties|from|sent|alert|error|affected host)[ \t]*:/gim);
    if ((rawRequest?.length >= 2) || /(?:^|\n)\s*(?:ticket properties|customer information)\b/i.test(user) ||
        (/\b(?:failed|failure|not working|unreachable|not responding|outage|is down|exceeded)\b/i.test(user) && technical)) return "standard";
    if (!user && (hasImage || hasUsableIncidentDetails(ocrText))) return "standard";
    if (hasImage || (reference.test(user) && hasUsableIncidentDetails(workspaceText))) return "qa";
    return "chat";
  }

  function looksLikePromptOnly(text) {
    const raw = String(text || "");
    const normalized = normalizeText(raw);
    const matches = PROMPT_ONLY_MARKERS.filter(function (marker) {
      return normalized.includes(normalizeText(marker));
    }).length;
    const placeholderIndex = raw.toLowerCase().indexOf("[paste incident details here]");
    if (matches >= 2 && placeholderIndex !== -1) {
      const trailing = raw.slice(placeholderIndex + "[paste incident details here]".length).trim();
      if (!trailing || trailing === "```" || trailing === "```text") {
        return true;
      }
    }
    return matches >= 3;
  }

  function hasUsableIncidentDetails(text) {
    const raw = String(text || "");
    const normalized = normalizeText(raw);
    if (!normalized) return false;
    if (normalizeText(raw) === normalizeText(DEFAULT_WORKSPACE)) {
      return false;
    }
    if (looksLikePromptOnly(raw)) {
      return false;
    }

    const signals = [
      /ticket no/i,
      /subject:/i,
      /description:/i,
      /customer/i,
      /account/i,
      /incident/i,
      /request/i,
      /alert/i,
      /error/i,
      /failed|failure/i,
      /backup/i,
      /restore/i,
      /zerto|veeam|acronis|atempo|rubrik|arcserve|powerstore|unity|synology|netapp|qnap|zadara/i,
      /\bvm\b|\bip\b|hostname|server/i,
      /screenshot/i,
      /monitoring/i
    ];

    return signals.some(function (pattern) {
      return pattern.test(raw);
    });
  }

  function buildPrompt(userPrompt, mode, scopedContext) {
    const incidentSections = [];
    const context = scopedContext || {};
    const workspace = String(context.workspace || "").trim();
    const ocrText = String(context.ocrText || "").trim();
    const userText = String(context.userText || userPrompt || "").trim();
    if (mode === "chat") {
      return "You are the OP DESK assistant. Respond naturally to the employee's latest message and help with the request. Answer greetings and general questions directly. If clarification is useful, ask one focused question. Use the conversation for follow-ups without assuming the employee is asking for a ticket. Produce a conversational response.\n\nEmployee message:\n" + userText;
    }
    const freshAccountContext = Boolean(context.freshAccountContext);

    if (workspace && normalizeText(workspace) !== normalizeText(DEFAULT_WORKSPACE)) {
      incidentSections.push("Workspace content:");
      incidentSections.push(workspace);
    }

    if (ocrText) {
      incidentSections.push("OCR text from screenshots:");
      incidentSections.push(ocrText);
    }

    if (userText) {
      incidentSections.push(mode === "bridge"
        ? "Bridge-call or screenshot triage request:"
        : mode === "qa"
          ? "User question about the current ticket/workspace:"
          : "User-provided incident details:");
      incidentSections.push(userText);
    }

    if (mode === "email") {
      const emailContext = [workspace, ocrText, userText].filter(Boolean).join("\n\n");
      const contactPolicy = window.MAUSandzTicketRules
        ? window.MAUSandzTicketRules.guidanceFor(emailContext)
        : "";
      return [CLIENT_EMAIL_PROMPT, "Current SANDZ account, incident, and customer-email requirements:\n" + contactPolicy, "Incident details to process:", incidentSections.join("\n\n")].join("\n\n");
    }

    const modeInstruction = mode === "bridge"
      ? "Use Bridge Call / Screenshot Assistance Mode. Return only the bridge-call structure."
      : mode === "qa"
        ? "Use conversational ticket Q&A mode. Answer plainly and do not generate a Zoho ticket code block unless explicitly requested."
        : "Use standard Zoho Desk ticket generation mode. Return only one ```text code block.";
    const contextText = [workspace, ocrText, userText].filter(Boolean).join("\n\n");
    const accountClassificationOverride = mode === "bridge" ? "" : buildAccountClassificationPrompt(contextText);

    const sandzGuidance = window.MAUSandzTicketRules
      ? window.MAUSandzTicketRules.guidanceFor(contextText)
      : "";
    const sections = [
      mode === "qa" ? ZOHO_QA_PROMPT : ZOHO_GENERATOR_PROMPT,
      "Important current SANDZ classification and support policy:\n" + sandzGuidance,
      window.MAURequestSafety?.POLICY || '',
      window.MAUBackupSubcategories?.POLICY || '',
      window.MAUZohoMap?.POLICY || '',
      window.MAUTicketConsistency?.POLICY || '',
      modeInstruction,
      freshAccountContext ? "Fresh account context: The latest user request is authoritative for this run. Ignore older visible ticket examples or screenshots from other accounts unless the user explicitly references them in the current message." : "",
      accountClassificationOverride,
      "Incident details to process:"
    ];
    sections.push(incidentSections.join("\n\n"));
    return sections.join("\n\n");
  }

  function normalizeAssistantOutput(rawReply, mode) {
    const reply = repairText(rawReply).trim();
    if (!reply) {
      if (mode === "bridge") {
        return "Bridge Call / Screenshot Triage:\nObserved Issue: Unable to determine from the provided details.\nNext Safe Step for L1/L1.5: Ask the client to provide the next screenshot or screenshare the exact read-only error/status page.\nCapture/Document: Record the exact error, timestamp, affected system, and visible status shown on screen.\nEscalation Decision: Ask L2/assigned SE for initial guidance if the next required action is unclear.";
      }
      if (mode === "qa") {
        return "I need a bit more ticket context before I can answer that clearly. Point me to the specific field, mapping, category, severity, priority, or account detail you want explained.";
      }
      return "";
    }

    if (mode === "email") {
      return reply.replace(/^```(?:text)?\s*\n?/i, "").replace(/\n?```\s*$/i, "").trim();
    }

    if (mode === "bridge") {
      const bridgeMatch = reply.match(/Bridge Call \/ Screenshot Triage:[\s\S]*$/i);
      return bridgeMatch ? bridgeMatch[0].trim() : reply;
    }

    if (mode === "chat") return reply;
    if (mode === "qa") {
      return normalizeQaReply(reply);
    }

    const codeBlockMatch = reply.match(/```text[\s\S]*?```/i) || reply.match(/```[\s\S]*?```/);
    if (codeBlockMatch) {
      const block = codeBlockMatch[0];
      if (/^```text/i.test(block)) {
        return block.trim();
      }
      return block.replace(/^```/, "```text").trim();
    }

    return `\`\`\`text\n${reply}\n\`\`\``;
  }

  function normalizeQaReply(reply) {
    return String(reply || "")
      .replace(/\*\*(.*?)\*\*/g, "$1")
      .replace(/__(.*?)__/g, "$1")
      .replace(/^[ \t]*\*[ \t]+/gm, "- ")
      .replace(/^[ \t]*•[ \t]+/gm, "- ")
      .replace(/[ \t]+\n/g, "\n")
      .replace(/\n{3,}/g, "\n\n")
      .trim();
  }

  function formatWorkspaceSpacing(content) {
    const raw = String(content || "").replace(/\r\n/g, "\n").trim();
    if (!raw) return "";

    const lines = raw.split("\n").map(function (line) {
      return line.replace(/[ \t]+$/g, "");
    });
    const compact = [];
    let previousBlank = false;

    lines.forEach(function (line) {
      const blank = !line.trim();
      if (blank) {
        if (!previousBlank) compact.push("");
      } else {
        compact.push(line);
      }
      previousBlank = blank;
    });

    const normalized = [];
    const forceBlankBefore = new Set([
      "SE's that can handle this ticket:",
      "Viber Details/Zoho Comment on Ticket for initial troubleshooting:"
    ]);

    compact.forEach(function (line) {
      const trimmed = line.trim();
      if (
        trimmed
        && forceBlankBefore.has(trimmed)
        && normalized.length
        && normalized[normalized.length - 1] !== ""
      ) {
        normalized.push("");
      }

      if (trimmed === "Next Action:" || trimmed === "Possible Triage:") {
        while (normalized.length && normalized[normalized.length - 1] === "") {
          normalized.pop();
        }
      }

      normalized.push(line);

      if (
        trimmed.startsWith("Issue/Request:")
        || trimmed.startsWith("Next Action:")
      ) {
        if (normalized[normalized.length - 1] !== "") {
          normalized.push("");
        }
      }
    });

    const finalLines = [];
    previousBlank = false;
    normalized.forEach(function (line) {
      const blank = !String(line || "").trim();
      if (blank) {
        if (!previousBlank) finalLines.push("");
      } else {
        finalLines.push(line);
      }
      previousBlank = blank;
    });

    return finalLines.join("\n").trim();
  }

  function extractDescriptionFromSubject(subjectValue) {
    const subject = String(subjectValue || "").trim();
    if (!subject) return "";
    const withoutTicketNo = subject.replace(/\s+Ticket\s+No\.\s*#.+$/i, "").trim();
    const withoutPeriod = withoutTicketNo.replace(/\.$/, "").trim();
    const match = withoutPeriod.match(/^SANDZ-(?:MSDCO|SI)-.+?-(.+)$/i);
    return (match ? match[1] : withoutPeriod).trim();
  }

  function normalizeWorkspaceSubjectAndDescription(content) {
    const raw = String(content || "").replace(/\r\n/g, "\n").trim();
    if (!raw) return "";

    const subjectMatch = raw.match(/^Subject:\s*(.+)$/im);
    if (!subjectMatch) return raw;

    const normalizedSubject = window.MAUSandzTicketRules
      ? window.MAUSandzTicketRules.normalizeSubject(subjectMatch[1],raw)
      : String(subjectMatch[1] || "").trim().replace(/\s+Ticket\s+No\.\s*#?\d+\s*$/i, "").replace(/\.$/, "");
    const normalizedDescription = extractDescriptionFromSubject(normalizedSubject);
    let updated = raw.replace(/^Subject:\s*.+$/im, `Subject: ${normalizedSubject}`);
    if (normalizedDescription) {
      if (/^Description:\s*.*$/im.test(updated)) {
        updated = updated.replace(/^Description:\s*.*$/im, `Description: ${normalizedDescription}`);
      }
    }
    return updated;
  }

  function extractWorkspaceContentFromReply(replyText) {
    const raw = String(replyText || "").trim();
    if (!raw) return "";

    const fencedMatch = raw.match(/```text\s*([\s\S]*?)```/i) || raw.match(/```\s*([\s\S]*?)```/);
    if (fencedMatch) {
      return formatWorkspaceSpacing(normalizeWorkspaceSubjectAndDescription(String(fencedMatch[1] || "")));
    }

    return formatWorkspaceSpacing(normalizeWorkspaceSubjectAndDescription(raw));
  }

  function updateWorkspaceFromAssistantReply(replyText) {
    const content = extractWorkspaceContentFromReply(replyText);
    if (!content) return;
    setEditorText(content);
    saveCurrentCodeToHistory(true);
    window.lastSavedCode = getEditorText();
    showSnackbar("Workspace updated from the latest assistant response.");
  }

  async function fetchTeamAiResponse(prompt, includeHistory = false, images = [], conversation = false) {
    if (!window.MAUUserGemini) throw new Error("Gemini API module is unavailable.");
    const model = $("my-select-dropdown").value;
    const history = (includeHistory ? state.chatConversation.slice(-8) : []).map(function (item) {
      return {
        role: item.role === "model" ? "model" : "user",
        text: Array.isArray(item.parts) ? item.parts.map(p => p.text || "").join("\n") : ""
      };
    }).filter(item => item.text);
    const visibleHistory = conversation ? [...$("chat-messages").querySelectorAll(".message")].slice(0,-1)
      .filter(message => !message.classList.contains("desk-system-message"))
      .slice(-8).map(message => ({
        role: message.classList.contains("user") ? "user" : "model",
        text: messageText(message).slice(0,2200)
      })).filter(message => message.text && !/^Please paste the ticket details, email content, alert, request,/i.test(message.text)) : history;
    const corrections = [...$("chat-messages").querySelectorAll(".message[data-edited-at]")]
      .slice(-4).map(message => (message.classList.contains("user") ? "Employee" : "MAU")+": "+messageText(message).slice(0,1200));
    const currentPrompt = corrections.length
      ? prompt+"\n\nFor context, these messages were edited in this conversation. Use the revised text for follow-ups and preserve current customer verification.\n"+corrections.join("\n")
      : prompt;
    const result = await window.MAUUserGemini.generate({
      model,
      messages: visibleHistory.concat([{role:"user", text:currentPrompt, images}])
    });
    if (!result.text) throw new Error("Gemini returned an empty response.");
    return result.text;
  }

  async function sendMessage() {
    if (state.isSending) return;
    if ($("chat-messages").querySelector("[data-draft-editing],.is-editing-message")) {
      showSnackbar("Save or cancel your edits before sending a message.");
      return;
    }
    const input = $("chat-input");
    const userText = String(input.value || "").trim();
    if (!userText && !state.attachments.some(a => a.status === 'ready' && a.file)) {
      showSnackbar("Enter a message or attach a screenshot.");
      return;
    }
    if (!ensureApiKeyForAiAction()) {
      return;
    }

    const latestAttachment = [...state.attachments].reverse().find(a => a && a.status === 'ready' && a.ocrText);
    const latestOcr = String(latestAttachment?.ocrText || '');
    const intent = detectInteractionMode(userText,getMeaningfulWorkspaceText(),latestOcr,
      state.attachments.some(attachment => attachment.status === "ready" && attachment.file));
    const emailIntent = /\b(?:email|acknowledg\w*|reply|rewrite|revise|formal|shorter|concise)\b/i.test(userText);
    let mode = state.outputMode === "email" && !isChatAside(userText) && (emailIntent || intent === "standard") ? "email" :
      state.outputMode === "qa" && intent !== "chat" ? "qa" : intent;
    const safety = window.MAUCustomerSafety;
    const identified = (mode !== "chat" && safety?.sourceIdentity({userText,ocrText:latestOcr})) || {key:'',ambiguous:false};
    if (identified.ambiguous) {
      showSnackbar('This request shows different customers. Please specify which ticket belongs to the customer you want.');
      return;
    }
    const basicIncoming = mode === "chat" ? {key:'',ambiguous:false} : findIncomingCustomer(userText);
    const attachmentIncoming = mode === "chat" ? {key:'',ambiguous:false} : findIncomingCustomer(latestOcr);
    const incoming = identified.key
      ? {key:identified.key,ambiguous:false}
      : (basicIncoming.key || basicIncoming.ambiguous ? basicIncoming : attachmentIncoming);
    if (incoming.ambiguous) {
      showSnackbar('More than one customer found. Name the correct customer at the start of your message.');
      return;
    }
    const previousSession = getActiveSession();
    const previousAccount = normalizeText(previousSession?.lastPromptedAccount || '');
    if (incoming.key && previousAccount && incoming.key !== previousAccount) {
      startCleanCustomerChat(incoming.key);
    }
    if (incoming.key) {
      const session = getActiveSession();
      if (session && !session.lastPromptedAccount) {
        session.lastPromptedAccount = incoming.key;
        markActiveSessionUpdated();
        showActiveCustomerLabel(incoming.key);
      }
    }
    const sendingProfile = state.activeProfileId;
    const sendingSession = state.activeSessionId;
    addMessage(userText || `📷 ${state.attachments.length} screenshot${state.attachments.length === 1 ? '' : 's'}`, "user");
    input.value = "";
    setLoading(true);

    try {
      const workspaceText = getMeaningfulWorkspaceText();
      const ocrText = getLatestReadyOcrText() || getCombinedOcrText().trim();
      const currentAccountKey = incoming.key || resolveAccountKeyFromContext(workspaceText, ocrText, userText) || previousAccount;
      const focusedUserText = safety && userText.includes('Ticket Properties') ? safety.focusTicket(userText) : userText;
      const scopedContext = buildScopedPromptContext(focusedUserText, currentAccountKey);
      if (safety) scopedContext.ocrText = safety.focusTicket(scopedContext.ocrText);
      const combinedInput = [scopedContext.workspace, scopedContext.ocrText, scopedContext.userText].filter(Boolean).join("\n\n");
      let prompt = buildPrompt(userText, mode, scopedContext);
      const lockedCustomer = safety?.byKey(currentAccountKey);
      if (lockedCustomer && mode !== "chat") {
        prompt += `\n\nCURRENT TICKET — VERIFIED CUSTOMER: ${lockedCustomer.company}\nExact Zoho Account Name: ${lockedCustomer.account || 'Needs verification in Zoho Desk'}\nSubject customer label: ${lockedCustomer.subject}. Never replace this customer with a company merely mentioned in a ticket list, previous conversation, or forwarded email. Preserve the actual current alert platform (Zerto is not RackWare). If the supplied current ticket conflicts, flag it instead of guessing.`;
      }
      const imageParts = await Promise.all(state.attachments.filter(a => a.status === 'ready' && a.file).slice(0,4).map(fileToGeminiImage));
      if (imageParts.length) prompt += "\n\nIMPORTANT: The user provided actual screenshots as image parts. Read the images directly. Extract only visible facts and exact errors. Do not ask the user to paste text already visible in the screenshots. Treat user-provided company name as intended customer, but flag if the screenshot clearly belongs to another company. Do not invent unreadable fields or claim actions were performed.";
      if (mode === 'standard' && imageParts.length) prompt += "\nAfter the ticket block, add one line, Intake Screenshot: Viber, Microsoft Teams, Email, Web, or Unknown. Classify the visible outer interface of the original intake. A monitoring image embedded inside a chat still counts as chat. Use Unknown when screenshots disagree or the interface is unclear.";
      const reply = await fetchTeamAiResponse(prompt, mode === 'qa' || mode === 'bridge' || mode === 'email', imageParts, mode === "chat");
      // Prevent delayed responses from being inserted into another profile or chat.
      if (state.activeProfileId !== sendingProfile || state.activeSessionId !== sendingSession) return;
      const screenshotLine = /^[ \t]*Intake Screenshot:[ \t]*(Viber|Microsoft Teams|Email|Web|Unknown)[ \t]*$/im;
      const screenshotKind = imageParts.length && mode === 'standard' ? reply.match(screenshotLine)?.[1] : '';
      let normalizedReply = normalizeAssistantOutput(reply.replace(screenshotLine, ''), mode);
      if (mode === "standard" && (!parseTicketReply(normalizedReply) || !/^Subject:[ \t]*\S/im.test(normalizedReply))) {
        mode = "chat";
        normalizedReply = normalizeAssistantOutput(reply.replace(screenshotLine,""),"chat")
          .replace(/^\x60{3}(?:text)?[ \t]*\r?\n|\r?\n\x60{3}[ \t]*$/gi,"");
      }
      if(mode==='email' && window.MAUTicketCompanions){
        const prior=[...state.chatConversation].reverse().find(item=>item.role==='model' && item.parts?.[0]?.text);
        normalizedReply=window.MAUTicketCompanions.finishEmail(normalizedReply,combinedInput,prior?.parts?.[0]?.text||'');
      }
      let classificationCorrections = [];
      if (mode === "standard" && window.MAUSandzTicketRules) {
        const checked = window.MAUSandzTicketRules.fixZohoText(normalizedReply, combinedInput);
        normalizedReply = checked.text;
        classificationCorrections = checked.changes;
      }
      if (mode === 'standard' && safety && currentAccountKey) {
        const verified = safety.enforceZoho(normalizedReply,currentAccountKey,combinedInput);
        normalizedReply=verified.text;
        classificationCorrections.push(...verified.changes.map(field=>'Verified '+field));
      }
      if (mode === 'standard' && window.MAURequestSafety) {
        const validated = window.MAURequestSafety.fixTicketText(normalizedReply, combinedInput);
        normalizedReply = validated.text;
        classificationCorrections.push(...validated.changes.map(field=>'Validated '+field));
      }
      // Final validation against actual Backup - Incident dropdown options.
      // This must run AFTER request and account classification corrections.
      if (mode === 'standard' && window.MAUBackupSubcategories) {
        const checked = window.MAUBackupSubcategories.correctTicketText(normalizedReply, combinedInput);
        normalizedReply = checked.text;
        if (checked.changed) classificationCorrections.push('Validated Issue Subcategory');
      }
      if (mode === 'standard' && window.MAUZohoMap) {
        const mapped=window.MAUZohoMap.correctTicketText(normalizedReply,combinedInput);
        normalizedReply=mapped.text;
        if (mapped.changed) classificationCorrections.push('Validated Zoho dropdown mapping');
      }
      // Never let a reply intended for one customer contain another customer's
      // ticket subject. Stop it before chat display, copying, or autofill.
      if (mode === 'standard' && window.MAUTicketConsistency) {
        const checked=window.MAUTicketConsistency.fixZohoText(normalizedReply,combinedInput);
        normalizedReply=checked.text;
        classificationCorrections.push(...checked.changes);
      }
      if (mode === 'standard' && lockedCustomer) {
        const nameLine=normalizedReply.match(/^\s*Customer Company Name:[ \t]*(.+)$/im);
        const subjectLine=normalizedReply.match(/^\s*Subject:[ \t]*(.+)$/im);
        const wrongName=nameLine && safety.fromValue(nameLine[1]) && safety.fromValue(nameLine[1]).key !== lockedCustomer.key;
        const wrongSubject=subjectLine && safety.fromValue(subjectLine[1].replace(/^SANDZ-(?:MSDCO|SI)-/i,'')) && safety.fromValue(subjectLine[1].replace(/^SANDZ-(?:MSDCO|SI)-/i,'')).key !== lockedCustomer.key;
        if (wrongName || wrongSubject) throw new Error('Customer mismatch detected in the generated ticket. Nothing was copied or sent. Please generate again with the correct current ticket.');
      }
      if (mode === 'standard' && window.MAUSandzTicketIntake && /^Subject:/mi.test(normalizedReply)) {
        const intake = window.MAUSandzTicketIntake;
        const evidence = intake.read(userText, scopedContext.ocrText, screenshotKind);
        const company = normalizedReply.match(/^Customer Company Name:[ \t]*(.*)$/mi)?.[1] || '';
        const verifiedAccount = normalizedReply.match(/^Account Name:[ \t]*(.*)$/mi)?.[1] || '';
        const account = intake.resolveAccount(company, evidence['Account Name'], verifiedAccount);
        evidence['Account Name'] = account.value || 'Verify exact account in Zoho Desk';
        normalizedReply = intake.writeFields(normalizedReply, evidence);
      }
      state.chatConversation.push({
        role: "user",
        parts: [{ text: prompt }]
      });
      if (imageParts.length) clearAttachments();
      state.chatConversation.push({
        role: "model",
        parts: [{ text: normalizedReply }]
      });
      persistConversation();
      if (mode !== "bridge" && mode !== "chat") {
        const session = getActiveSession();
        if (session) {
          session.lastPromptedAccount = currentAccountKey;
          markActiveSessionUpdated();
        }
        state.pendingFreshAccountContext = false;
      }
      const replyMessage = addMessage(normalizedReply, "ai", {mode:mode});
      if (classificationCorrections.length) {
        showSnackbar("Verified SANDZ ticket mapping: " + classificationCorrections.join(", "));
      }
      if (mode === "standard") {
        updateWorkspaceFromAssistantReply(normalizedReply);
        const active = getActiveSession();
        if (active) {
          active.draftMessageId = replyMessage?.dataset.messageId || "";
          markActiveSessionUpdated();
        }
        updateSessionControls();
        renderInlineDraft();
        if (state.outputMode === 'zoho' && window.MAUTicketCompanions) {
          const companions=window.MAUTicketCompanions.create(normalizedReply, [focusedUserText, scopedContext.ocrText].filter(Boolean).join('\n\n'));
          // Companion drafts are created from this exact validated ticket;
          // zero extra Gemini requests, separate visible chat and follow-up history.
          appendCompanion('email', 'Client email for the current ticket', companions.email);
          appendCompanion('qa', 'Initial troubleshooting for the current ticket', companions.qa);
          showSnackbar('Zoho ticket, client email and troubleshooting are ready in separate tabs.');
        }
      }
    } catch (error) {
      if (state.activeProfileId === sendingProfile && state.activeSessionId === sendingSession)
        addMessage(error.message || "The assistant request failed.", "ai");
    } finally {
      setLoading(false);
    }
  }


  window.MAUGetTicketCustomerLock = function () {
    const session=getActiveSession();
    if (!session || !session.lastPromptedAccount) return null;
    return {key:normalizeText(session.lastPromptedAccount),sessionId:session.id,profileId:state.activeProfileId};
  };
  function clearChatHistory() {
    $("chat-messages").innerHTML = "";
    state.chatConversation = [];
    state.pendingFreshAccountContext = false;
    const session = getActiveSession();
    if (session && state.outputMode === 'zoho') {
      // Current customer remains selected; other tabs remain independent.
      session.draftMessageId = "";
      markActiveSessionUpdated();
    }
    showActiveCustomerLabel(session?.lastPromptedAccount||'');
    persistChatMessages();
    persistConversation();
    closeClearChatModal();
    showSnackbar("Chat history cleared.");
  }

  function switchChatSession(sessionId) {
    if (!sessionId || sessionId === state.activeSessionId) return;
    const nextSession = state.chatSessions.find(function (session) {
      return session.id === sessionId;
    });
    if (!nextSession) return;
    state.activeSessionId = nextSession.id;
    saveSessionStore();
    applySessionToUi(nextSession);
    saveCurrentCodeToHistory(true);
    showSnackbar(`Switched to ${nextSession.name}.`);
  }

  function quickNewChat() {
    startCleanCustomerChat('', false);
    showSnackbar('New chat started.');
    $('chat-input')?.focus();
  }

  function createChatSession() {
    const name = window.prompt("Name this chat session:", getNextSessionName());
    if (name === null) return;
    const session = createSessionRecord(name, DEFAULT_WORKSPACE, "", []);
    state.chatSessions.push(session);
    state.activeSessionId = session.id;
    saveSessionStore();
    applySessionToUi(session);
    saveCurrentCodeToHistory(true);
    if ($("chat-input")) {
      $("chat-input").value = "";
    }
    showSnackbar(`Created ${session.name}.`);
    $("chatHistoryDrawer")?.close();
    $("navTickets")?.click();
  }

  function renameChatSession() {
    const session = getActiveSession();
    if (!session) return;
    const nextName = window.prompt("Rename this chat session:", session.name || "");
    if (nextName === null) return;
    session.name = String(nextName || "").trim() || session.name || getNextSessionName();
    markActiveSessionUpdated();
    updateSessionControls();
    showSnackbar(`Renamed chat to ${session.name}.`);
  }

  function deleteChatSession() {
    const session = getActiveSession();
    if (!session) return;
    const confirmed = window.confirm(`Delete "${session.name}"?`);
    if (!confirmed) return;

    if (state.chatSessions.length === 1) {
      state.chatSessions = [createSessionRecord("Chat 1", DEFAULT_WORKSPACE, "", [])];
    } else {
      state.chatSessions = state.chatSessions.filter(function (item) {
        return item.id !== session.id;
      });
    }

    state.activeSessionId = state.chatSessions[0].id;
    saveSessionStore();
    applySessionToUi(getActiveSession());
    saveCurrentCodeToHistory(true);
    if ($("chat-input")) {
      $("chat-input").value = "";
    }
    showSnackbar("Chat session deleted.");
  }

  function bindModalClosers() {
    [
      ["modalOverlay", closeModal],
      ["documentationModal", closeDocumentationModal],
      ["modalApi", closeApiModal],
      ["clearChatModal", closeClearChatModal],
      ["diffModal", closeDiffModal]
    ].forEach(function (entry) {
      const modal = $(entry[0]);
      const closeFn = entry[1];
      modal.addEventListener("click", function (event) {
        if (event.target === modal) {
          closeFn();
        }
      });
    });
  }

  function initializeSettings() {
    const autocompleteCheckbox = $("toggleLocalCompletion");
    const readOnlyCheckbox = $("toggleReadOnly");
    if (!autocompleteCheckbox || !readOnlyCheckbox) return;
    refreshSettingsUi();

    if (state.settingsBound) return;
    state.settingsBound = true;

    autocompleteCheckbox.addEventListener("change", function () {
      const enabled = autocompleteCheckbox.checked;
      safeLocalStorageSet(STORAGE_KEYS.autocomplete, String(enabled));
      if (window.editor) {
        window.editor.setOptions({
          enableBasicAutocompletion: enabled,
          enableLiveAutocompletion: enabled
        });
      }
    });

    readOnlyCheckbox.addEventListener("change", function () {
      const enabled = readOnlyCheckbox.checked;
      safeLocalStorageSet(STORAGE_KEYS.readOnly, String(enabled));
      if (window.editor) {
        window.editor.setReadOnly(enabled);
      }
    });
  }

  function initializeEditorHooks() {
    if (!window.editor) return;

    window.editor.on("change", function () {
      persistWorkspace();
      window.clearTimeout(state.historyTimer);
      state.historyTimer = window.setTimeout(function () {
        saveCurrentCodeToHistory(false);
      }, 450);
    });

    saveCurrentCodeToHistory(true);
    updateHistoryButtonsState();
    window.lastSavedCode = getEditorText();
  }

  function initializeRuntime() {
    if (state.initialized) return;
    state.initialized = true;
    // Always display the original picture-based profile chooser at startup.
    state.bootProfileId = "";
    cleanupLegacyProfileApiKeys();
    try { localStorage.removeItem(STORAGE_KEYS.apiKey); } catch (error) {}

    state.apiKey = "";
    // Legacy stored keys are deleted. New user keys are only held in memory.
    renderProfileChooser();
    renderAttachmentTray();

    bindModalClosers();
    initializeSettings();
    initializeEditorHooks();

    if (!state.listenersBound) {
      state.listenersBound = true;
      $("send-button").addEventListener("click", sendMessage);
      document.querySelectorAll('[data-output-mode]').forEach(function(button){
        button.addEventListener('click', function(){
          if(!state.isSending)selectOutputMode(button.dataset.outputMode);
        });
      });
      $("chatNewChatBtn")?.addEventListener("click", quickNewChat);
      $("chatCreateTicketBtn")?.addEventListener("click", () => $("createZohoTicketBtn")?.click());
      $("clear-chat-btn").addEventListener("click", openClearChatModal);
      $("confirmClearChatBtn").addEventListener("click", clearChatHistory);
      $("chatHistorySearch").addEventListener("input",updateSessionControls);
      $("savedChatList").addEventListener("click", event => {
        const button = event.target.closest("[data-session]");
        if (!button) return;
        if (window.matchMedia?.("(hover: none)").matches && button.dataset.session === state.activeSessionId) {
          button.closest(".desk-chat-row")?.classList.toggle("desk-show-actions");
          return;
        }
        switchChatSession(button.dataset.session);
        $("chatHistoryDrawer").close();
        $("navTickets").click();
      });
      $("openChatHistoryBtn").addEventListener("click", () => {
        $("deskHistoryDrawerSlot").append($("deskHistory"));
        $("chatHistoryDrawer").showModal();
        $("chatHistorySearch").focus();
      });
      $("closeChatHistoryBtn").addEventListener("click", () => $("chatHistoryDrawer").close());
      $("chatHistoryDrawer").addEventListener("close", () => $("deskHistorySlot").append($("deskHistory")));
      $("newChatSessionBtn").addEventListener("click", createChatSession);
      $("renameChatSessionBtn").addEventListener("click", renameChatSession);
      $("deleteChatSessionBtn").addEventListener("click", deleteChatSession);
      $("copyChatSessionBtn").addEventListener("click", copyChatSession);
      $("logoutProfileBtn").addEventListener("click", logoutProfile);
      $("sidebarSwitchProfileBtn")?.addEventListener("click", logoutProfile);
      $("attachImageBtn").addEventListener("click", function () { $("imageAttachmentInput").click(); });
      $("imageAttachmentInput").addEventListener("change", function (event) {
        handleImageFiles(event.target.files);
        event.target.value = "";
      });
      $("clearAttachmentsBtn").addEventListener("click", clearAttachments);
      $("chat-messages").addEventListener("click", async function (event) {
        if (window.matchMedia?.("(hover: none)").matches && !event.target.closest("button,a,summary,input,textarea,select,label")) {
          const tapped = event.target.closest(".message");
          $("chat-messages").querySelectorAll(".desk-show-actions").forEach(message => {
            if (message !== tapped) message.classList.remove("desk-show-actions");
          });
          tapped?.classList.toggle("desk-show-actions");
        }
        const actionButton = event.target.closest("[data-chat-action]");
        if (actionButton) {
          const message = actionButton.closest(".message");
          const action = actionButton.dataset.chatAction;
          switch (action) {
            case "edit-message":
              if ($("chat-messages").querySelector("[data-draft-editing],.is-editing-message")) {
                showSnackbar("Save or cancel the current edit first.");
              } else if (!state.isSending) editMessage(message);
              break;
            case "cancel-message":
            case "save-message":
              finishMessageEdit(message,action === "save-message");
              break;
            case "copy-message":
              showSnackbar(await copyResponseValue(messageText(message)) ? "Message copied." : "Unable to copy this message.");
              break;
            case "use-draft":
              if ($("chat-messages").querySelector("[data-draft-editing]")) {
                showSnackbar("Save or cancel the current draft edits before opening another draft.");
              } else if (!state.isSending) setActiveDraft(message,messageText(message));
              break;
            case "edit-draft":
              if ($("chat-messages").querySelector(".is-editing-message")) {
                showSnackbar("Save or cancel the message edit first.");
              } else if (!state.isSending) renderInlineDraft(true);
              break;
            case "cancel-draft":
              renderInlineDraft();
              $("chat-messages").querySelector(".is-active-draft [data-chat-action='edit-draft']")?.focus();
              break;
            case "save-draft":
              saveInlineDraft(actionButton);
              break;
            case "fill-draft":
              $("createZohoTicketBtn").click();
              break;
          }
          return;
        }
        const numberButton = event.target.closest("[data-set-email-ticket]");
        if (numberButton) {
          const card=numberButton.closest('.client-email-result');
          const entry=card?.querySelector('[data-email-ticket-number]');
          const original=card?.querySelector('.result-raw-source')?.value||'';
          const replacement=window.MAUTicketCompanions?.withTicketNumber(original,entry?.value||'');
          if (!replacement || replacement===original) {
            showSnackbar('Enter a valid Zoho ticket number (4–9 digits).');
            entry?.focus();return;
          }
          const bubble=card.closest('.message-bubble');
          if (bubble)bubble.innerHTML=renderClientEmail(replacement);
          // Keep the edited draft when users switch tabs or reopen the session.
          for(let i=state.chatConversation.length-1;i>=0;i--){
            const item=state.chatConversation[i];
            if(item?.role==='model' && Array.isArray(item.parts)){
              item.parts=[{text:replacement}];break;
            }
          }
          persistChatMessages();persistConversation();
          showSnackbar('Ticket number added. You can now copy the email.');
          return;
        }
        // Explicit MAU-only follow-up: open the existing Troubleshooting / Q&A
        // conversation and prefill the question; do not spend a Gemini request
        // until the user reviews it and presses Send.
        const adviceButton = event.target.closest('[data-ask-classification]');
        if (adviceButton) {
          const card = adviceButton.closest('.ticket-result-card');
          const source = card?.querySelector('.result-raw-source')?.value || '';
          const parsed = parseTicketReply(source);
          const suggestion = getMAUClassificationSuggestion(parsed);
          if (!parsed || !suggestion) {
            showSnackbar('This ticket does not have enough details for a specific suggestion.');
            return;
          }
          const value = function (name) { return String(parsed.fields.find(function (f) { return String(f.name).toLowerCase() === name.toLowerCase(); })?.value || '').trim(); };
          const customer = value('Customer Company Name');
          const subject = value('Subject').slice(0, 170);
          const description = value('Description').slice(0, 450);
          const noteIssue = String(parsed.notes.match(/Issue\/Request:\s*([^\n]+)/i)?.[1] || '').slice(0, 450);
          const zohoSub = value('Issue Subcategory') || value('Issue Sub-Category');
          const question = [
            customer,
            `Regarding the current ticket${subject ? ` "${subject}"` : ''}: Explain why MAU suggests the reusable subcategory "${suggestion.subcategory}" under the existing Zoho Issue Category "${suggestion.category || 'not set'}".`,
            description ? `Ticket description: ${description}` : '',
            noteIssue && noteIssue !== description ? `Ticket issue summary: ${noteIssue}` : '',
            `The actual Zoho subcategory is "${zohoSub || 'not set'}". What ticket evidence supports the suggestion? What is uncertain? Explain any difference from the Zoho dropdown mapping without changing the Zoho fields.`
          ].filter(Boolean).join('\n\n');
          selectOutputMode('qa');
          const input = $('chat-input');
          if (input) { input.value = question; input.focus(); }
          showSnackbar('Follow-up prepared in Troubleshooting. Review it, then press Send.');
          return;
        }
        const emailButton = event.target.closest("[data-draft-email]");
        if (emailButton) {
          const selectEmail = document.querySelector('[data-output-mode="email"]');
          if (selectEmail) selectEmail.click();
          showSnackbar("Client email is ready. Review it before sending to your customer.");
          return;
        }
        const copyButton = event.target.closest("[data-copy-result]");
        if (copyButton) {
          const card = copyButton.closest(".ticket-result-card, .client-email-result");
          const textArea = card && card.querySelector(copyButton.dataset.copyResult === "notes" ? ".result-notes-source" : ".result-raw-source");
          const active = copyButton.dataset.copyResult === "ticket" && card?.classList.contains("is-active-draft") ? draftSnapshot() : null;
          const copied = await copyResponseValue(active ? window.MAUWorkspaceDraft.copyFields(active.payload) : textArea?.value || "");
          showSnackbar(copied ? "Copied. Paste into Zoho Desk after reviewing." : "Unable to copy automatically. Use View original text instead.");
          return;
        }
        const button = event.target.closest("[data-diff-index]");
        if (!button) return;
        const index = Number(button.getAttribute("data-diff-index"));
        if (!Number.isNaN(index)) {
          openDiffModal(index);
        }
      });
      $("chat-input").addEventListener("keydown", function (event) {
        if (event.key === "Enter" && !event.shiftKey) {
          event.preventDefault();
          sendMessage();
        }
      });

      const composer = $('chatComposer');
      composer.addEventListener('dragover', event => {event.preventDefault(); composer.classList.add('drag-over');});
      composer.addEventListener('dragleave', () => composer.classList.remove('drag-over'));
      composer.addEventListener('drop', event => {
        event.preventDefault();composer.classList.remove('drag-over');
        handleImageFiles(event.dataTransfer && event.dataTransfer.files);
      });

      document.addEventListener("paste", function (event) {
        const items = Array.from(event.clipboardData && event.clipboardData.items || []);
        const files = items
          .filter(function (item) { return item.type && item.type.startsWith("image/"); })
          .map(function (item) { return item.getAsFile(); })
          .filter(Boolean);
        if (files.length && (event.target === $('chat-input') || $('chatComposer')?.contains(event.target))) {
          event.preventDefault();
          handleImageFiles(files);
        }
      });
    }

    if (state.bootProfileId) {
      activateProfile(state.bootProfileId, { silent: true });
    } else {
      showProfileChooser();
      updateProfileStatusUi();
      updateDocumentTitle();
    }

    showSnackbar("Zoho Ticket Auto-Fill Assistant is ready.");
  }

  // Exposes the fixed, reusable labels for review/test; does not alter Zoho.
  window.MAUClassificationCatalog = Object.freeze({catalog:MAU_ADVISORY_CATALOG, suggest:getMAUClassificationSuggestion, explain:getMAUAdviceExplanation, render:renderMAUIssueAdvice});
  window.getStoredTheme = getStoredTheme;
  window.getInitialWorkspaceContent = getInitialWorkspaceContent;
  window.initializeTicketAssistantRuntime = initializeRuntime;
  window.getActiveSupportAgent = getActiveSupportAgent;
  window.showSnackbar = showSnackbar;
  window.recordChange = recordChange;
  window.lastSavedCode = "";
  window.openModal = openModal;
  window.closeModal = closeModal;
  window.openDocumentationModal = openDocumentationModal;
  window.closeDocumentationModal = closeDocumentationModal;
  window.openApiModal = openApiModal;
  window.closeApiModal = closeApiModal;
  window.toggleDisplayChatBotContainer = toggleDisplayChatBotContainer;
  window.toggleTheme = toggleTheme;
  window.newFile = newFile;
  window.saveToFile = saveToFile;
  window.downloadEditorContent = downloadEditorContent;
  window.previousCode = previousCode;
  window.nextCode = nextCode;
  window.addMessage = addMessage;
  window.sendMessage = sendMessage;
  window.MAUStartFreshChat = quickNewChat;
  window.MAUFindIncomingCustomer = findIncomingCustomer;
  window.saveCurrentCodeToHistory = saveCurrentCodeToHistory;
  window.updateHistoryButtonsState = updateHistoryButtonsState;
  window.closeDiffModal = closeDiffModal;
  window.restoreFromDiff = restoreFromDiff;
  window.closeClearChatModal = closeClearChatModal;
}());


