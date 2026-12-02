(function () {
  "use strict";

  const DEFAULT_ZOHO_NEW_TICKET_URL = "https://helpcenter.amti.com.ph/agent/amtiphilippines/sandz/tickets/new";
  const STORAGE_KEY_URL = "ztaZohoNewTicketUrl";
  const HASH_KEY = "zta";
  const BRIDGE_REQUEST_TYPE = "zta:bridge-request";
  const BRIDGE_RESPONSE_TYPE = "zta:bridge-response";
  const ACTION_PREPARE_OR_FOCUS = "prepareOrFocusZohoTab";
  const ACTION_LIST_EDIT = "listOpenZohoEditTickets";

  const LABEL_PATTERNS = [
    ["customerCompanyName", /^\s*Customer\s+Company\s+Name\s*:\s*(.*)$/i],
    ["accountName", /^\s*Account\s+Name\s*:\s*(.*)$/i],
    ["contactName", /^\s*Contact\s+Name\s*:\s*(.*)$/i],
    ["email", /^\s*(?:Email|E-mail)\s*:\s*(.*)$/i],
    ["phone", /^\s*Phone\s*:\s*(.*)$/i],
    ["mobileNumber", /^\s*(?:Mobile\s+Number|Mobile)\s*:\s*(.*)$/i],
    ["subject", /^\s*Subject\s*:\s*(.*)$/i],
    ["description", /^\s*Description\s*:\s*(.*)$/i],
    ["status", /^\s*Status\s*:\s*(.*)$/i],
    ["ticketOwner", /^\s*Ticket\s+Owner\s*:\s*(.*)$/i],
    ["supportedPortfolio", /^\s*Supported\s+Portfolio\s*:\s*(.*)$/i],
    ["solutions", /^\s*Solutions\s*:\s*(.*)$/i],
    ["serialNumber", /^\s*(?:Serial\s*(?:Number|No\.?|#)|S\/N)\s*:\s*(.*)$/i],
    ["ticketCategory", /^\s*Ticket\s+Category\s*:\s*(.*)$/i],
    ["issueCategory", /^\s*Issue\s+Category\s*:\s*(.*)$/i],
    ["issueSubCategory", /^\s*Issue\s+Sub-Category\s*:\s*(.*)$/i],
    ["issueSubCategory", /^\s*Issue\s+Subcategory\s*:\s*(.*)$/i],
    ["technologyPlatform", /^\s*Technology\s*\/\s*Platform\s*:\s*(.*)$/i],
    ["severityLevel", /^\s*(?:Severity\s+Level|Severity)\s*:\s*(.*)$/i],
    ["supportLevel", /^\s*Support\s+Level\s*:\s*(.*)$/i],
    ["supportAgent", /^\s*Support\s+Agent\s*:\s*(.*)$/i],
    ["priority", /^\s*Priority\s*:\s*(.*)$/i],
    ["channel", /^\s*Channel\s*:\s*(.*)$/i],
    ["ticketSource", /^\s*Ticket\s+Source\s*:\s*(.*)$/i],
    ["layout", /^\s*Layout\s*:\s*(.*)$/i],
    ["seHandles", /^\s*SE(?:'|’)?s\s+that\s+can\s+handle\s+this\s+ticket\s*:\s*(.*)$/i],
    ["pmSd", /^\s*PM\s*\/\s*SD\s+of\s+this\s+account\s*:\s*(.*)$/i],
    ["viberComment", /^\s*Viber\s+Details\s*\/\s*Zoho\s+Comment\s+on\s+Ticket\s+for\s+initial\s+troubleshooting\s*:\s*(.*)$/i],
    ["issueDescription", /^\s*Issue\s+Description\s*:\s*(.*)$/i],
  ];
  const INFRASTRUCTURE_REQUEST_LABEL = "Infrastructure ( Zadara Storage / Zadara Infrastructure / OS / Dell Server and Storage )";
  const ISSUE_RULES = {
    incident: {
      "archive": {
        category: "Archive - Incident",
        keywords: ["archive"],
        subcategories: ["Access Issue", "Additional Compute", "Capacity Issue", "Configuration Issue", "Device Issue", "Firmware Upgrade", "Migration", "Reliability Issue"]
      },
      "backup": {
        category: "Backup - Incident",
        keywords: ["backup"],
        subcategories: ["Access Issue", "Additional Compute (Expansion)", "Capacity Issue", "Check Backup Policy", "Check Backup Retention and Performance", "Configuration Issue", "Device Issue", "Hardisk Change", "Migration", "Reliability Issue", "Restart backup policy", "Restart Backup Server", "Restart Catalog", "Restoration", "Retrigger failed backup", "Run Guide", "Tape Request"]
      },
      "cloud": {
        category: "Cloud - Incident",
        keywords: ["cloud"],
        subcategories: ["Access Issue", "Capacity Issue", "Configuration", "Device Issue", "Hardisk Change", "Network Issue", "Performance Issue", "Reliability Issue"]
      },
      "dr": {
        category: "Disaster Recovery - Incident",
        keywords: ["disaster recovery", "dr"],
        subcategories: ["Device Issue", "FailOver Issue", "Network Issue", "Performance Issue"]
      },
      "hardware": {
        category: "Hardware - Incident",
        keywords: ["hardware"],
        subcategories: ["Hardisk Change", "Over-utilized", "Restart Device"]
      },
      "network": {
        category: "Network - Incident",
        keywords: ["network"],
        subcategories: ["Network Bandwidth Change", "Network Connection", "Network Device Change", "Network Device Configuration", "Network Logical Address Change", "Network Telco Self Recovery", "Restart Device"]
      },
      "server_operation_alerts": {
        category: "Server Operation Alerts",
        keywords: ["server operation alerts"],
        subcategories: ["Network Unstable"]
      },
      "server": {
        category: "Server - Incident",
        keywords: ["server", "compute"],
        subcategories: ["Access Issue", "Application Issue", "Compatibility Issue", "Computer Resource", "Device Issue", "License Issue/Renewal", "Network Issue", "OS Compatibility Issue", "OS Configuration Issue", "Performance Issue", "Restart Services", "Settings Change"]
      },
      "software": {
        category: "Software - Incident",
        keywords: ["software"],
        subcategories: ["Vulnerability issue", "Compatibility Issue", "Computer Resource Change", "Configuration Change", "License Issue", "Restart Services", "Settings Change"]
      },
      "storage": {
        category: "Storage - Incident",
        keywords: ["storage", "nas", "vpsa", "capacity"],
        subcategories: ["Access Issue", "Capacity Issue", "Device Issue", "Performance Issue"]
      },
      "vm": {
        category: "VM - Incident",
        keywords: [" vm ", "vmware", "virtual machine", "hyper-v"],
        subcategories: ["Access Issue", "Application Issue", "Database Issue", "Network Issue", "Performance Issue"]
      }
    },
    request: {
      "archive": {
        category: "Archive - Request",
        keywords: ["archive"],
        subcategories: ["Additional Compute", "Archiving Report", "Firmware Upgrade", "Logs", "Migration", "Status / Health Report", "Utilization Report"]
      },
      "backup_monitoring": {
        category: "Backup Monitoring Request",
        keywords: ["backup monitoring"],
        subcategories: []
      },
      "backup": {
        category: "Backup - Request",
        keywords: ["backup"],
        subcategories: ["Additional Compute", "Check backup policies and status", "Check Backup Retention and Performance", "Config Settings", "Extract Job Manager Report", "Extract Logs", "File Level/DB Level/BareMetal Level", "Full Backup", "Logs", "Migration", "Restart backup policy", "Restart Backup Server", "Restart Catalog", "Restoration", "Retrigger failed backup", "Run Guide", "Status / Health Report", "Tape Request", "Utilization Report"]
      },
      "cloud": {
        category: "Cloud - Request",
        keywords: ["cloud"],
        subcategories: ["Additional Compute", "Logs", "Migration", "Status / Health Report", "Utilization Report"]
      },
      "dr": {
        category: "Disaster Recovery - Request",
        keywords: ["disaster recovery", "dr"],
        subcategories: ["Additional DR", "Logs", "Migration", "Outage/FailOver Test", "Status / Health Report"]
      },
      "draas_monitoring": {
        category: "DRaaS Monitoring Request",
        keywords: ["draas"],
        subcategories: []
      },
      "ewb_mk2": {
        category: "EWB MK2 and TIM Daily Report",
        keywords: ["ewb mk2"],
        subcategories: []
      },
      "hardware": {
        category: "Hardware - Request",
        keywords: ["hardware"],
        subcategories: []
      },
      "iaas_monitoring": {
        category: "IaaS Monitoring Request",
        keywords: ["iaas monitoring"],
        subcategories: []
      },
      "infrastructure": {
        category: INFRASTRUCTURE_REQUEST_LABEL,
        keywords: ["infrastructure", "iaas", "zadara", "os", "dell server", "dell storage", "equinix"],
        subcategories: ["Check IAAS Health and Metrics"]
      },
      "network": {
        category: "Network - Request",
        keywords: ["network"],
        subcategories: ["Network bandwidth report", "Network Device inventory report", "Network settings report", "Submit status Reports"]
      },
      "server": {
        category: "Server - Request",
        keywords: ["server", "compute"],
        subcategories: ["Additional Compute", "Firmware Upgrade", "Logs", "Migration", "Monitoring", "Status / Health Report", "Utilization Report"]
      },
      "software": {
        category: "Software - Request",
        keywords: ["software"],
        subcategories: ["Agent Installer / Installation", "Submit status Reports", "Update License"]
      },
      "storage": {
        category: "Storage - Request",
        keywords: ["storage", "nas", "vpsa", "capacity"],
        subcategories: ["Agent Installer / Installation", "Additional Compute", "Firmware Upgrade", "Logs", "Migration", "Monitoring", "Status / Health Report", "Provisioning", "Cloning"]
      },
      "vm": {
        category: "VM - Request",
        keywords: [" vm ", "vmware", "virtual machine", "hyper-v"],
        subcategories: ["Additional Compute", "Change Compute", "Firmware Upgrade", "Logs", "Migration", "Monitoring", "Snapshot", "Status / Health Report", "Utilization Report"]
      }
    }
  };

  function $(id) {
    return document.getElementById(id);
  }

  function getWorkspaceText() {
    if (window.editor && typeof window.editor.getValue === "function") {
      return window.editor.getValue();
    }
    const textarea = $("chat-input");
    return textarea ? textarea.value : "";
  }

  function isLabelLine(line) {
    return LABEL_PATTERNS.some(([, regex]) => regex.test(line));
  }

  function appendValue(fields, key, value) {
    if (!key) return;
    const clean = String(value || "").trimEnd();
    if (!fields[key]) fields[key] = clean;
    else if (clean) fields[key] += "\n" + clean;
  }

  function parseWorkspace(text) {
    const fields = {};
    let currentKey = "";
    const lines = String(text || "").replace(/\u00a0/g, " ").split(/\r?\n/);

    for (const rawLine of lines) {
      const line = rawLine.replace(/\s+$/g, "");
      if (currentKey === "viberComment") {
        appendValue(fields,currentKey,line);
        continue;
      }
      let matched = false;

      for (const [key, regex] of LABEL_PATTERNS) {
        const match = line.match(regex);
        if (match) {
          currentKey = key;
          appendValue(fields, key, match[1] || "");
          matched = true;
          break;
        }
      }

      if (!matched && currentKey) {
        if (line.trim() === "" && currentKey !== "description" && currentKey !== "viberComment" && currentKey !== "issueDescription") {
          continue;
        }
        appendValue(fields, currentKey, line);
      }
    }

    return fields;
  }

  function firstNonEmpty() {
    for (const item of arguments) {
      if (String(item || "").trim()) return String(item).trim();
    }
    return "";
  }

  function normalizeWhitespace(value) {
    return String(value || "").replace(/\u00a0/g, " ").replace(/[\s\t\r\n]+/g, " ").trim();
  }

  function normalizeForMatch(value) {
    return normalizeWhitespace(value)
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase();
  }

  function includesAny(text, patterns) {
    const haystack = normalizeForMatch(text);
    return patterns.some((pattern) => haystack.includes(normalizeForMatch(pattern)));
  }

  function buildIssueContext(fields, description, workspaceText) {
    return normalizeForMatch([
      workspaceText,
      fields.subject,
      description,
      fields.issueDescription,
      fields.ticketCategory,
      fields.issueCategory,
      fields.issueSubCategory,
      fields.supportedPortfolio,
      fields.technologyPlatform
    ].join(" "));
  }

  function getTicketMode(ticketCategory) {
    return String(ticketCategory || "").trim().toLowerCase() === "request" ? "request" : "incident";
  }

  function getRuleSet(ticketCategory) {
    const mode=getTicketMode(ticketCategory);
    const old=ISSUE_RULES[mode];
    const mapping=window.MAUZohoMap?.CATEGORIES?.[mode==='request'?'Request':'Incident'];
    if(!mapping) return old;
    const fixed={};
    for(const [family,rule] of Object.entries(old)) {
      const category=window.MAUZohoMap.issueCategory(mode,rule.category);
      if(category) fixed[family]={...rule,category,subcategories:mapping[category]};
    }
    // Categories not in older AI mapping (DR - Incident, DR - Request, etc.) stay addressable.
    for(const [category,subcategories] of Object.entries(mapping)){
      if(Object.values(fixed).some(rule=>rule.category===category))continue;
      const key=category.startsWith('DR -')?'dr-special':category.toLowerCase().replace(/[^a-z]+/g,'-');
      fixed[key]={category,keywords:[],subcategories};
    }
    return fixed;
  }

  function getAllValidCategories() {
    return Object.keys(ISSUE_RULES).reduce(function (acc, mode) {
      Object.keys(ISSUE_RULES[mode]).forEach(function (family) {
        acc.add(ISSUE_RULES[mode][family].category);
      });
      return acc;
    }, new Set());
  }

  function findFamilyByCategory(issueCategory, ticketCategory) {
    const normalizedCategory = normalizeForMatch(issueCategory);
    if (!normalizedCategory) return "";
    const rules = getRuleSet(ticketCategory);
    const directFamily = Object.keys(rules).find(function (family) {
      return normalizeForMatch(rules[family].category) === normalizedCategory;
    });
    if (directFamily) return directFamily;
    if (normalizedCategory === normalizeForMatch("Infrastructure")) return "infrastructure";
    if (normalizedCategory === normalizeForMatch("IT Support - Request")) return "";
    return "";
  }

  function inferFamilyFromContext(context, ticketCategory) {
    const rules = getRuleSet(ticketCategory);
    const orderedFamilies = getTicketMode(ticketCategory) === "request"
      ? ["backup_monitoring", "draas_monitoring", "ewb_mk2", "infrastructure", "backup", "storage", "dr", "network", "vm", "server", "software", "cloud", "archive", "hardware", "iaas_monitoring"]
      : ["server_operation_alerts", "storage", "backup", "dr", "network", "vm", "server", "software", "cloud", "archive", "hardware"];
    return orderedFamilies.find(function (family) {
      const rule = rules[family];
      return rule && includesAny(context, rule.keywords);
    }) || "";
  }

  function resolveValidIssueCategory(fields, description, ticketCategory, workspaceText, options) {
    // Confirmed exact Zoho choice beats keyword heuristics from the same field.
    const explicitlyValid=window.MAUZohoMap?.issueCategory(ticketCategory,fields.issueCategory);
    if(explicitlyValid)return explicitlyValid;
    if (options && options.iaasHealthCheck) return INFRASTRUCTURE_REQUEST_LABEL;
    if (options && options.backupConnectivityIncident) return "Network - Incident";
    if (options && options.restoreRequest) return "Backup - Request";
    if (options && options.siMigrationFamily) {
      const requestRules = getRuleSet("Request");
      const migrationRule = requestRules[options.siMigrationFamily];
      if (migrationRule && migrationRule.category) return migrationRule.category;
      return "Server - Request";
    }
    if (options && options.siStorageHealthCheck) return "Storage - Request";
    if (options && options.scheduledMaintenance) return "Server - Request";
    if (options && options.storageCapacityBackupIncident) return "Storage - Incident";

    const rawIssueCategory = normalizeWhitespace(fields.issueCategory);
    const rules = getRuleSet(ticketCategory);
    const validCategories = new Set(Object.values(rules).map(r=>r.category));
    if (validCategories.has(rawIssueCategory)) return rawIssueCategory;
    if (window.MAUZohoMap) {
      const valid=window.MAUZohoMap.issueCategory(ticketCategory,rawIssueCategory);
      if(valid)return valid;
      // A category valid for the OPPOSITE ticket type is a mismatch, not a cue to invent another family.
      if(rawIssueCategory && window.MAUZohoMap.issueCategory(getTicketMode(ticketCategory)==='request'?'Incident':'Request',rawIssueCategory))return '';
    }
    if (normalizeForMatch(rawIssueCategory) === normalizeForMatch("Infrastructure")) return INFRASTRUCTURE_REQUEST_LABEL;

    const context = buildIssueContext(fields, description, workspaceText);
    const family = findFamilyByCategory(rawIssueCategory, ticketCategory) || inferFamilyFromContext(context, ticketCategory);
    if (family && rules[family]) return rules[family].category;

    return ""; // Never guess a Server family when current ticket evidence does not establish one.
  }

  function chooseDefaultSubcategory(rule, context, ticketCategory) {
    const subcategories = rule && Array.isArray(rule.subcategories) ? rule.subcategories : [];
    if (!subcategories.length) return "";

    if (getTicketMode(ticketCategory) === "request") {
      if (subcategories.includes("Check IAAS Health and Metrics")) return "Check IAAS Health and Metrics";
      if (includesAny(context, ["restore", "restoration", "test-restore", "test restore"]) && subcategories.includes("Restoration")) {
        return "Restoration";
      }
      if (includesAny(context, ["health check", "health and metrics", "status", "report"]) && subcategories.includes("Status / Health Report")) {
        return "Status / Health Report";
      }
      if (includesAny(context, ["logs", "log"]) && subcategories.includes("Logs")) return "Logs";
      if (includesAny(context, ["migration"]) && subcategories.includes("Migration")) return "Migration";
      if (includesAny(context, ["monitoring"]) && subcategories.includes("Monitoring")) return "Monitoring";
      if (includesAny(context, ["utilization"]) && subcategories.includes("Utilization Report")) return "Utilization Report";
      if (includesAny(context, ["backup policy", "policies", "policy"]) && subcategories.includes("Check backup policies and status")) {
        return "Check backup policies and status";
      }
      return ""; // Valid dropdown entry does not make it a valid diagnosis.
    }

    if (includesAny(context, ["capacity", "nearly full"]) && subcategories.includes("Capacity Issue")) return "Capacity Issue";
    if (includesAny(context, ["access"]) && subcategories.includes("Access Issue")) return "Access Issue";
    if (includesAny(context, ["network"]) && subcategories.includes("Network Issue")) return "Network Issue";
    if (includesAny(context, ["configuration", "settings"]) && subcategories.includes("Configuration Change")) return "Configuration Change";
    if (includesAny(context, ["restart"]) && subcategories.includes("Restart Services")) return "Restart Services";
    if (includesAny(context, ["failover"]) && subcategories.includes("FailOver Issue")) return "FailOver Issue";
    if (includesAny(context, ["device"]) && subcategories.includes("Device Issue")) return "Device Issue";
    if (includesAny(context, ["failure", "fail", "error"]) && subcategories.includes("Reliability Issue")) return "Reliability Issue";
    if (includesAny(context, ["performance", "slow"]) && subcategories.includes("Performance Issue")) return "Performance Issue";
    return ""; // No evidence; leave subcategory for review.
  }

  function resolveValidIssueSubCategory(fields, description, ticketCategory, workspaceText, resolvedIssueCategory, options) {
    if (window.MAUBackupSubcategories && window.MAUBackupSubcategories.isBackupIncident(resolvedIssueCategory, ticketCategory)) {
      const focusedEvidence = [fields.subject, description, fields.issueDescription].filter(Boolean).join(' ');
      return window.MAUBackupSubcategories.choose({
        value: fields.issueSubCategory,
        issueCategory: resolvedIssueCategory,
        ticketCategory,
        evidence: focusedEvidence || workspaceText
      }).value;
    }
    // A valid explicit subcategory must not be silently rewritten based on the label itself.
    const explicitlyValid=window.MAUZohoMap?.subcategory(ticketCategory,resolvedIssueCategory,fields.issueSubCategory);
    if(explicitlyValid)return explicitlyValid;
    if (options && options.iaasHealthCheck) return "Check IAAS Health and Metrics";
    if (options && options.backupConnectivityIncident) return "Network Connection";
    if (options && options.restoreRequest) return "Restoration";
    if (options && options.siMigrationFamily) return "Migration";
    if (options && options.siStorageHealthCheck) return "Status / Health Report";
    if (options && options.scheduledMaintenance) return "Status / Health Report";
    if (options && options.storageCapacityBackupIncident) return "Capacity Issue";

    const rawIssueSubCategory = normalizeWhitespace(fields.issueSubCategory);
    const rules = getRuleSet(ticketCategory);
    const family = findFamilyByCategory(resolvedIssueCategory, ticketCategory) || inferFamilyFromContext(buildIssueContext(fields, description, workspaceText), ticketCategory);
    const rule = family && rules[family] ? rules[family] : null;
    const allowed = rule && Array.isArray(rule.subcategories) ? rule.subcategories : [];
    if (allowed.includes(rawIssueSubCategory)) {
      return normalizeForbiddenIssueSubCategory(rawIssueSubCategory, fields, description, ticketCategory, workspaceText);
    }

    const context = buildIssueContext(fields, description, workspaceText);
    const preferred = chooseDefaultSubcategory(rule, context, ticketCategory);
    if (preferred) return preferred;

    return "";
  }

  function isScheduledMaintenance(fields, workspaceText, description) {
    const subject = firstNonEmpty(fields.subject, "");
    const context = [
      workspaceText,
      subject,
      description,
      fields.issueDescription,
      fields.ticketCategory,
      fields.issueCategory,
      fields.issueSubCategory
    ].join(" ");

    if (!includesAny(context, [
      "power drain activity",
      "maintenance activity",
      "scheduled activity"
    ])) {
      return false;
    }

    if (includesAny(context, [
      "backup failure",
      "production down",
      "service interruption",
      "outage",
      "alert",
      "incident"
    ])) {
      return false;
    }

    return true;
  }

  function isIaasHealthCheck(fields, workspaceText, description) {
    const context = [
      workspaceText,
      fields.subject,
      description,
      fields.issueDescription,
      fields.ticketCategory,
      fields.issueCategory,
      fields.issueSubCategory,
      fields.supportedPortfolio,
      fields.technologyPlatform
    ].join(" ");

    const isHealthCheckLike = includesAny(context, [
      "health check",
      "health and metrics",
      "check iaas health and metrics",
      "infrastructure health",
      "health verification",
      "health status"
    ]);
    if (!isHealthCheckLike) return false;

    const isIaasLike = includesAny(context, [
      "iaas",
      "infrastructure",
      "zadara",
      "os",
      "dell server",
      "dell storage",
      "equinix",
      "workspace one"
    ]);
    if (!isIaasLike) return false;

    if (includesAny(context, [
      "backup failure",
      "production down",
      "service interruption",
      "outage",
      "alert",
      "incident",
      "capacity tier",
      "offload",
      "repository"
    ])) {
      return false;
    }

    return true;
  }

  function isSiDeliveryActivity(fields, workspaceText, description) {
    const context = [
      workspaceText,
      fields.subject,
      description,
      fields.issueDescription,
      fields.ticketCategory,
      fields.issueCategory,
      fields.issueSubCategory,
      fields.supportedPortfolio,
      fields.technologyPlatform
    ].join(" ");

    if (!includesAny(context, [
      "migration",
      "cabling",
      "implementation",
      "deployment",
      "refresh",
      "upgrade",
      "cutover",
      "relocation",
      "project activity",
      "scheduled project",
      "scheduled activity"
    ])) {
      return false;
    }

    if (
      includesAny(context, [
        "health check",
        "health and metrics",
        "check iaas health and metrics",
        "health verification",
        "status / health report"
      ])
      && !includesAny(context, ["migration", "cabling", "cutover", "relocation"])
    ) {
      return false;
    }

    if (includesAny(context, [
      "backup failure",
      "production down",
      "service interruption",
      "outage",
      "alert",
      "reliability issue",
      "capacity tier",
      "offload",
      "repository"
    ])) {
      return false;
    }

    return true;
  }

  function isRestoreRequest(fields, workspaceText, description) {
    const context = [
      workspaceText,
      fields.subject,
      description,
      fields.issueDescription,
      fields.ticketCategory,
      fields.issueCategory,
      fields.issueSubCategory,
      fields.supportedPortfolio,
      fields.technologyPlatform
    ].join(" ");

    const isRestoreLike = includesAny(context, [
      "restore",
      "restoration",
      "test-restore",
      "test restore",
      "file level restore",
      "bare metal restore",
      "database restore",
      "cristie"
    ]);
    if (!isRestoreLike) return false;

    if (includesAny(context, [
      "backup failure",
      "production down",
      "service interruption",
      "outage",
      "alert",
      "incident"
    ])) {
      return false;
    }

    return true;
  }

  function isBackupConnectivityIncident(fields, workspaceText, description, ticketCategory) {
    if (String(ticketCategory || "").trim().toLowerCase() !== "incident") return false;

    const context = [
      workspaceText,
      fields.subject,
      description,
      fields.issueDescription,
      fields.ticketCategory,
      fields.issueCategory,
      fields.issueSubCategory,
      fields.supportedPortfolio,
      fields.technologyPlatform
    ].join(" ");

    const isBackupLike = includesAny(context, [
      "backup",
      "veeam",
      "catalog",
      "job detail",
      "restore point",
      "repository",
      "agent"
    ]);
    if (!isBackupLike) return false;

    const hasConnectivityProof = includesAny(context, [
      "connection refused",
      "telnet",
      "port inaccessible",
      "port closed",
      "cannot connect",
      "unable to connect",
      "unreachable",
      "network path",
      "firewall",
      "timed out",
      "timeout",
      "connection timeout",
      "failed to connect"
    ]);
    if (!hasConnectivityProof) return false;

    if (includesAny(context, [
      "capacity tier",
      "capacity-tier",
      "offload",
      "repository nearly full",
      "nearly full",
      "local repository pressure",
      "s3 compatible"
    ])) {
      return false;
    }

    return true;
  }

  function getSiMigrationRequestFamily(fields, workspaceText, description, resolvedSolutions) {
    if (String(resolvedSolutions || "").trim().toUpperCase() !== "SI") return "";
    if (!isSiDeliveryActivity(fields, workspaceText, description)) return "";

    const context = [
      workspaceText,
      fields.subject,
      description,
      fields.issueDescription,
      fields.issueCategory,
      fields.issueSubCategory,
      fields.supportedPortfolio,
      fields.technologyPlatform
    ].join(" ");

    if (!includesAny(context, ["migration", "cabling", "implementation", "deployment", "refresh", "upgrade", "cutover", "relocation"])) {
      return "";
    }
    if (includesAny(context, ["netapp", "storage", "nas", "san", "powerstore", "unity", "synology"])) {
      return "storage";
    }
    if (includesAny(context, ["virtual machine", "vmware", "hyper-v", " vm "])) {
      return "vm";
    }
    if (includesAny(context, ["disaster recovery", " draas ", " dr "])) {
      return "dr";
    }
    if (includesAny(context, ["server", "compute", "host", "esxi"])) {
      return "server";
    }
    return "server";
  }

  function isSiStorageHealthCheck(fields, workspaceText, description, resolvedSolutions) {
    if (String(resolvedSolutions || "").trim().toUpperCase() !== "SI") return false;

    const context = [
      workspaceText,
      fields.subject,
      description,
      fields.issueDescription,
      fields.ticketCategory,
      fields.issueCategory,
      fields.issueSubCategory,
      fields.supportedPortfolio,
      fields.technologyPlatform
    ].join(" ");

    const isHealthCheckLike = includesAny(context, [
      "health check",
      "scheduled health check",
      "maintenance check",
      "health verification",
      "status / health report",
      "status report"
    ]);
    if (!isHealthCheckLike) return false;

    const isStorageLike = includesAny(context, [
      "netapp",
      "storage",
      "nas",
      "san",
      "powerstore",
      "unity",
      "synology"
    ]);
    if (!isStorageLike) return false;

    if (includesAny(context, [
      "backup failure",
      "production down",
      "service interruption",
      "outage",
      "alert",
      "incident",
      "capacity tier",
      "offload",
      "repository"
    ])) {
      return false;
    }

    return true;
  }

  function normalizeSupportLevel(value) {
    const raw = normalizeWhitespace(value);
    if (!raw) return "Level 1.5";
    const comparable = normalizeForMatch(raw).replace(/\s+/g, "");
    if (comparable === "level1.5" || comparable === "l11.5" || comparable === "lvl1.5") {
      return "Level 1.5";
    }
    return raw;
  }

  function normalizeSupportAgent(value) {
    return normalizeWhitespace(value);
  }

  function formatIssueCategory(issueCategory, ticketCategory) {
    const issue = String(issueCategory || "").trim();
    const ticket = String(ticketCategory || "").trim();
    if (!issue) return "";
    const exact=window.MAUZohoMap?.issueCategory(ticket,issue);
    if(exact)return exact;
    if (getAllValidCategories().has(issue)) return issue;
    if (!ticket) return issue;
    if (issue.toLowerCase().includes(ticket.toLowerCase())) return issue;
    return `${issue} - ${ticket}`;
  }

  function normalizeForbiddenIssueSubCategory(issueSubCategory, fields, description, ticketCategory, workspaceText) {
    const raw = normalizeWhitespace(issueSubCategory);
    if (!raw) return "";


    return raw;
  }

  function normalizeIssueSubCategory(fields, description, ticketCategory, workspaceText) {
    const rawIssueCategory = firstNonEmpty(fields.issueCategory, "");
    const rawIssueSubCategory = firstNonEmpty(fields.issueSubCategory, "");
    if (isIaasHealthCheck(fields, workspaceText, description)) {
      return "Check IAAS Health and Metrics";
    }
    if (isBackupConnectivityIncident(fields, workspaceText, description, ticketCategory)) {
      return "Network Connection";
    }
    if (isRestoreRequest(fields, workspaceText, description)) {
      return "Restoration";
    }
    if (
      isSiDeliveryActivity(fields, workspaceText, description)
      && includesAny([rawIssueCategory, rawIssueSubCategory, fields.subject, description].join(" "), ["migration", "cabling", "implementation", "deployment", "refresh", "upgrade", "cutover", "relocation"])
    ) {
      return "Migration";
    }
    if (isScheduledMaintenance(fields, workspaceText, description)) {
      return "Status / Health Report";
    }
    const context = [
      rawIssueCategory,
      rawIssueSubCategory,
      fields.subject,
      description
    ].join(" ").toLowerCase();

    if (
      String(ticketCategory || "").trim().toLowerCase() === "incident"
      && (
        context.includes("backup")
        || context.includes("repository")
        || context.includes("capacity tier")
        || context.includes("offload")
        || context.includes("s3 compatible")
      )
      && (
        context.includes("offload")
        || context.includes("capacity tier")
        || context.includes("capacity-tier")
        || context.includes("capacity issue")
        || context.includes("repository")
        || context.includes("nearly full")
      )
    ) {
      return "Capacity Issue";
    }

    return normalizeForbiddenIssueSubCategory(
      firstNonEmpty(rawIssueSubCategory, ticketCategory.toLowerCase() === "incident" ? "Performance Issue" : ""),
      fields,
      description,
      ticketCategory,
      workspaceText
    );
  }

  function isStorageCapacityBackupIncident(fields, description, ticketCategory, issueSubCategory) {
    const context = [
      fields.issueCategory,
      fields.issueSubCategory,
      fields.subject,
      description
    ].join(" ").toLowerCase();

    return String(ticketCategory || "").trim().toLowerCase() === "incident"
      && issueSubCategory === "Capacity Issue"
      && (
        context.includes("backup")
        || context.includes("repository")
        || context.includes("capacity tier")
        || context.includes("offload")
        || context.includes("s3 compatible")
      );
  }

  function normalizePriority(severityLevel, priority) {
    const severity = String(severityLevel || "").trim().toLowerCase();
    const currentPriority = String(priority || "").trim();
    if (severity === "sev1") return "High";
    if (severity === "sev2") return "Medium";
    if (severity === "sev3") return currentPriority || "Medium";
    if (severity === "sev4") return currentPriority || "Low";
    return currentPriority;
  }

  function inferSubject(text, fields) {
    const selected = fields.subject || String(text).match(/^([^\r\n]{8,250})\r?\n(?:[ \t]*\r?\n)*[ \t]*Reply All[ \t]*$/im)?.[1];
    if (selected) return window.MAUSandzTicketRules
      ? window.MAUSandzTicketRules.normalizeSubject(selected, text)
      : selected.trim().replace(/\s+Ticket\s+No\.\s*#?\d+\s*$/i, "").replace(/\.$/, "");
    const lines = String(text || "")
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter(Boolean)
      .filter((line) => !/^[-*•]/.test(line))
      .filter((line) => !/^Ticket Workspace$/i.test(line));
    return (lines.find((line) => line.length > 8) || "New ticket from Ticket Assistant").slice(0, 180).replace(/\.$/, "");
  }

  function extractDescriptionFromSubject(subject) {
    const raw = String(subject || "").trim();
    if (!raw) return "";
    const withoutTicketNo = raw.replace(/\s+Ticket\s+No\.\s*#.+$/i, "").trim();
    const withoutPeriod = withoutTicketNo.replace(/\.$/, "").trim();
    const match = withoutPeriod.match(/^SANDZ-(?:MSDCO|SI)-.+?-(.+)$/i);
    return (match ? match[1] : withoutPeriod).trim();
  }

  function buildZohoPayload(workspaceText, customerLock) {
    const fields = parseWorkspace(workspaceText);
    const intake = window.MAUSandzTicketIntake;
    if (intake && /\bTicket Properties\b/i.test(workspaceText)) {
      const properties = {
        customerCompanyName: "Customer Company Name", ticketCategory: "Ticket Category", issueCategory: "Issue Category",
        issueSubCategory: "Issue Sub-Category", severityLevel: "Severity Level", priority: "Priority", supportLevel: "Support Level"
      };
      for (const [key, label] of Object.entries(properties)) fields[key] ||= intake.readProperty(workspaceText, label);
    }
    const sandzDecision = window.MAUSandzTicketRules ? window.MAUSandzTicketRules.getDecision(workspaceText) : null;
    const isRackwareDrIncident = Boolean(sandzDecision && sandzDecision.drIncident);
    const profileSupportAgent = typeof window.getActiveSupportAgent === "function"
      ? normalizeSupportAgent(window.getActiveSupportAgent() || "")
      : "";
    const subject = inferSubject(workspaceText, fields);
    const description = firstNonEmpty(
      fields.description,
      extractDescriptionFromSubject(subject),
      fields.issueDescription
    );
    const iaasHealthCheck = isIaasHealthCheck(fields, workspaceText, description);
    const restoreRequest = isRestoreRequest(fields, workspaceText, description);
    const scheduledMaintenance = isScheduledMaintenance(fields, workspaceText, description);
    const siDeliveryActivity = isSiDeliveryActivity(fields, workspaceText, description);
    const resolvedSolutions = firstNonEmpty(
      window.MAUZohoMap?.solution(fields.solutions) || "",
      iaasHealthCheck ? "MS" : "",
      isBackupConnectivityIncident(fields, workspaceText, description, normalizeWhitespace(fields.ticketCategory) || "Incident") ? "MS" : "",
      siDeliveryActivity ? "SI" : "",
      scheduledMaintenance ? "SI" : "",
      fields.solutions
    );
    const siMigrationFamily = getSiMigrationRequestFamily(fields, workspaceText, description, resolvedSolutions);
    const siStorageHealthCheck = isSiStorageHealthCheck(fields, workspaceText, description, resolvedSolutions);
    const ticketCategory = firstNonEmpty(
      window.MAUZohoMap?.mode(fields.ticketCategory) || "",
      iaasHealthCheck ? "Request" : "",
      restoreRequest ? "Request" : "",
      siMigrationFamily ? "Request" : "",
      siStorageHealthCheck ? "Request" : "",
      scheduledMaintenance ? "Request" : "",
      normalizeWhitespace(fields.ticketCategory),
      "Incident"
    );
    const backupConnectivityIncident = isBackupConnectivityIncident(fields, workspaceText, description, ticketCategory);
    const preliminaryIssueSubCategory = normalizeIssueSubCategory(fields, description, ticketCategory, workspaceText);
    const storageCapacityBackupIncident = isStorageCapacityBackupIncident(fields, description, ticketCategory, preliminaryIssueSubCategory);
    const normalizedIssueCategory = isRackwareDrIncident ? "Disaster Recovery - Incident" : resolveValidIssueCategory(fields, description, ticketCategory, workspaceText, {
      iaasHealthCheck,
      backupConnectivityIncident,
      restoreRequest,
      siMigrationFamily,
      siStorageHealthCheck,
      scheduledMaintenance,
      storageCapacityBackupIncident
    });
    const issueSubCategory = isRackwareDrIncident
      ? (sandzDecision.subcategory || (["Device Issue", "FailOver Issue", "Network Issue", "Performance Issue"].includes(fields.issueSubCategory) ? fields.issueSubCategory : ""))
      : resolveValidIssueSubCategory(fields, description, ticketCategory, workspaceText, normalizedIssueCategory, {
      iaasHealthCheck,
      backupConnectivityIncident,
      restoreRequest,
      siMigrationFamily,
      siStorageHealthCheck,
      scheduledMaintenance,
      storageCapacityBackupIncident
    });
    const supportedPortfolio = firstNonEmpty(
      isRackwareDrIncident ? "(DRaaS) Disaster Recovery as a Service" : "",
      backupConnectivityIncident ? "(BaaS) Backup as a Service" : "",
      String(resolvedSolutions || "").trim().toUpperCase() === "SI" ? "(SI) System Integration" : "",
      iaasHealthCheck ? "(IaaS) Infrastructure as a Service" : "",
      fields.supportedPortfolio,
      storageCapacityBackupIncident ? "(BaaS) Backup as a Service" : ""
    );
    const severityLevel = fields.severityLevel || "";
    const priority = normalizePriority(severityLevel, fields.priority || "");

    const result = {
      version: 1,
      source: "Ticket Assistant",
      createdAt: new Date().toISOString(),
      rawWorkspace: workspaceText,
      fields: {
        "Customer Company Name": fields.customerCompanyName || "",
        "Subject": subject,
        "Description": description,
        "Status": firstNonEmpty(fields.status, "Open"),
        "Ticket Owner": fields.ticketOwner || "",
        "Supported Portfolio": supportedPortfolio,
        "Solutions": resolvedSolutions,
        "Ticket Category": ticketCategory,
        "Issue Category": formatIssueCategory(normalizedIssueCategory, ticketCategory),
        "Issue Sub-Category": issueSubCategory,
        "Technology/Platform": fields.technologyPlatform || "",
        // Standard SANDZ Ticket Workspace does not populate Zoho Serial Number.
        // MS/SI are Solutions choices, never serial numbers.
        "Serial Number": "",
        "Severity Level": severityLevel,
        "Support Level": normalizeSupportLevel(fields.supportLevel),
        "Support Agent": firstNonEmpty(profileSupportAgent, normalizeSupportAgent(fields.supportAgent)),
        "Priority": priority,
        "Channel": fields.channel || "",
        "Ticket Source": fields.ticketSource || "",
        "Issue Description": description,
      }
    };
    if (window.MAUSandzTicketRules) {
      window.MAUSandzTicketRules.correctZohoPayload(result, workspaceText);
    }
    if (customerLock?.key && window.MAUCustomerSafety) {
      window.MAUCustomerSafety.enforcePayload(result, customerLock.key, workspaceText);
    }
    if (window.MAURequestSafety) window.MAURequestSafety.fixPayload(result, workspaceText);
    if (window.MAUBackupSubcategories) window.MAUBackupSubcategories.correctPayload(result, workspaceText);
    if (window.MAUZohoMap) window.MAUZohoMap.correctPayload(result, workspaceText);
    if (window.MAUTicketConsistency) window.MAUTicketConsistency.fixPayload(result, workspaceText);
    // Re-apply after all account/category correctors so no step can invent a serial.
    result.fields["Serial Number"] = "";
    // The pictured MAU profile is the Support Agent, not a guessed AI field or previous ticket agent.
    if (profileSupportAgent) result.fields["Support Agent"] = profileSupportAgent;
    if (intake) {
      const evidence = intake.read(workspaceText);
      const account = result.accountMappingWarning ? { value: '', candidates: [] } :
        intake.resolveAccount(result.fields["Customer Company Name"], evidence["Account Name"], result.fields["Account Name"]);
      Object.assign(result.fields, {
        "Account Name": account.value,
        "Contact Name": evidence["Contact Name"],
        "Email": evidence.Email,
        "Phone": evidence.Phone,
        "Mobile Number": evidence["Mobile Number"],
        "Status": "Open",
        "Channel": evidence.Channel,
        "Ticket Source": evidence["Ticket Source"],
        "Support Level": intake.supportLevel(fields.supportLevel) || "Level 1.5",
        "Issue Description": firstNonEmpty(fields.issueDescription, evidence["Issue Description"], description),
        "Layout": fields.layout || ""
      });
      result.accountChoices = account.candidates;
      result.accountMappingWarning ||= account.warning;
      result.reviewFields = ["Account Name", "Channel", "Ticket Source"].filter(label => !result.fields[label]);
    }
    return result;
  }

  function base64UrlEncodeUnicode(text) {
    const bytes = new TextEncoder().encode(text);
    let binary = "";
    bytes.forEach((byte) => { binary += String.fromCharCode(byte); });
    return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
  }

  function copyFallbackPayload(payload) {
    const text = JSON.stringify(payload, null, 2);
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).catch(function () {});
    }
  }

  function appendStatus(message) {
    if (typeof window.showSnackbar === "function") {
      window.showSnackbar(message);
      return;
    }
    if (typeof window.addMessage === "function") {
      window.addMessage(message, "ai");
      return;
    }
    const snackbar = $("snackbar");
    if (snackbar) {
      snackbar.textContent = message;
      snackbar.classList.add("show");
      setTimeout(() => snackbar.classList.remove("show"), 4500);
    } else {
      alert(message);
    }
  }

  function buildHashFallbackUrl(payload, targetUrl) {
    const encoded = base64UrlEncodeUnicode(JSON.stringify(payload));
    const separator = targetUrl.includes("#") ? "&" : "#";
    return `${targetUrl}${separator}${HASH_KEY}=${encoded}`;
  }

  async function sendExtensionBridgeRequest(action, data) {
    const guide = window.MAUZohoExtensionGuide;
    if (!guide) throw new Error("Refresh MAU Operation Desk to check your extension.");
    await guide.requireReady();

    return new Promise((resolve, reject) => {
      const requestId = `zta-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
      const timeoutId = window.setTimeout(() => {
        window.removeEventListener("message", onMessage);
        reject(new Error("Extension bridge timeout"));
      }, 5000);

      function onMessage(event) {
        const message = event && event.data;
        if (event.source !== window || !message || message.type !== BRIDGE_RESPONSE_TYPE || message.requestId !== requestId) {
          return;
        }

        window.clearTimeout(timeoutId);
        window.removeEventListener("message", onMessage);
        if (message.ok) {
          resolve(message.response || {});
          return;
        }
        reject(new Error(message.error || "Extension bridge error"));
      }

      window.addEventListener("message", onMessage);
      window.postMessage({
        type: BRIDGE_REQUEST_TYPE,
        requestId,
        action,
        data: data || {}
      }, location.protocol === "file:" || location.origin === "null" ? "*" : location.origin);
    });
  }

  // Edit tabs are never selected automatically: a different customer's ticket may be open.
  function chooseTicketDestination(openEditTabs, payload) {
    const accountChoices = payload.accountChoices || [];
    if (!openEditTabs.length && !accountChoices.length && !payload.reviewFields?.length && !payload.accountMappingWarning) {
      return Promise.resolve({ mode: "new" });
    }
    return new Promise(resolve => {
      const dialog = document.createElement("dialog");
      dialog.className = "desk-zoho-review";
      dialog.setAttribute("aria-labelledby","zohoFillReviewTitle");
      const node = (tag, text = "", className = "") => {
        const element = document.createElement(tag);
        element.textContent = text;
        if (className) element.className = className;
        return element;
      };
      const header = node("header","","desk-review-header");
      const heading = node("h2","Review Zoho fill");
      heading.id = "zohoFillReviewTitle";
      const subject = node("strong",payload.fields.Subject || "Untitled ticket","desk-review-subject");
      const customer = node("p",payload.fields["Customer Company Name"] || payload.fields["Account Name"] || "Customer not identified");
      header.append(heading,subject,customer);
      const content = node("div","","desk-review-content");
      const destinations = node("fieldset","","desk-review-destinations");
      destinations.append(node("legend","Destination"));
      const radioName = "mau-zoho-destination";
      function addDestination(value, title, subtitle = "") {
        const label = node("label","","desk-review-choice");
        const input = node("input");
        input.type = "radio";
        input.name = radioName;
        input.value = value;
        input.checked = value === "new";
        const details = node("span");
        details.append(node("strong",title));
        if (subtitle) details.append(node("small",subtitle));
        label.append(input,details);
        destinations.append(label);
      }
      addDestination("new","New ticket form");
      openEditTabs.forEach((tab,index) => addDestination("edit:"+index,"Edit ticket "+tab.ticketId,tab.title || ""));
      content.append(destinations);

      const review = node("fieldset","","desk-review-fields");
      review.append(node("legend","Fields to review"));
      function selectField(parent, name, options, initial, placeholder) {
        const label = node("label","","desk-review-field");
        const control = node("select");
        for (const value of new Set(["",...options,initial || ""])) {
          const option = node("option",value || placeholder);
          option.value = value;
          control.append(option);
        }
        control.value = initial || "";
        label.append(node("span",name),control);
        parent.append(label);
        return control;
      }
      const intake = window.MAUSandzTicketIntake;
      const account = accountChoices.length ? selectField(review,"Account Name",accountChoices,"","Choose in Zoho") : null;
      if (!account && payload.reviewFields?.includes("Account Name")) {
        review.append(node("p","Select an account in Zoho.","desk-review-inline-note"));
      }
      const channel = intake && (openEditTabs.length || !payload.fields.Channel)
        ? selectField(review,"Channel",intake.channels,payload.fields.Channel,"Choose in Zoho") : null;
      const source = intake && (openEditTabs.length || !payload.fields["Ticket Source"])
        ? selectField(review,"Ticket Source",intake.sources,payload.fields["Ticket Source"],"Choose in Zoho") : null;
      if (payload.accountMappingWarning) {
        const warning = node("p",payload.accountMappingWarning,"desk-review-warning");
        warning.setAttribute("role","status");
        review.append(warning);
      }
      if (review.childElementCount > 1) content.append(review);

      function checkbox(parent, text) {
        const label = node("label","","desk-review-check");
        const input = node("input");
        input.type = "checkbox";
        label.append(input,node("span",text));
        parent.append(label);
        return input;
      }
      const confirmation = node("div","","desk-review-confirm");
      const verify = checkbox(confirmation,"I verified the selected ticket ID and customer.");
      const options = node("details","","desk-review-options");
      options.append(node("summary","Edit options"));
      const replace = checkbox(options,"Replace the existing subject, descriptions, and customer company name.");
      const overwrite = checkbox(options,"Replace populated Channel and Ticket Source.");
      const level = intake ? selectField(options,"Support Level",intake.levels,"","Keep existing") : null;
      content.append(confirmation,options);
      const footer = node("footer","","desk-review-footer");
      const cancel = node("button","Cancel","desk-button");
      const confirm = node("button","Fill new form","desk-button desk-primary");
      cancel.type = confirm.type = "button";
      footer.append(cancel,confirm);
      dialog.append(header,content,footer);

      const previousFocus = document.activeElement;
      const selectedTarget = () => destinations.querySelector('input[name="'+radioName+'"]:checked')?.value || "new";
      function update() {
        const editing = selectedTarget() !== "new";
        confirmation.hidden = options.hidden = !editing;
        confirm.disabled = editing && !verify.checked;
        confirm.textContent = editing ? "Fill edit form" : "Fill new form";
      }
      let destination = null;
      dialog.addEventListener("close", () => {
        dialog.remove();
        if (previousFocus?.isConnected) previousFocus.focus();
        resolve(destination);
      },{once:true});
      destinations.addEventListener("change", () => {
        verify.checked = replace.checked = overwrite.checked = false;
        options.open = false;
        if (level) level.value = "";
        update();
      });
      verify.addEventListener("change",update);
      cancel.addEventListener("click",() => dialog.close());
      confirm.addEventListener("click", () => {
        const selected = selectedTarget();
        const editing = selected !== "new";
        const tab = editing ? openEditTabs[Number(selected.split(":")[1])] : null;
        if (editing && (!verify.checked || !tab)) return;
        if (account) payload.fields["Account Name"] = account.value;
        if (channel) payload.fields.Channel = channel.value;
        if (source) payload.fields["Ticket Source"] = source.value;
        payload.reviewFields = (payload.reviewFields || []).filter(label => !payload.fields[label]);
        destination = editing
          ? { mode:"edit",editTabId:tab.tabId,editTicketId:tab.ticketId,confirmedEdit:true,
              replaceIdentity:replace.checked,updateSupportAgent:true,overwriteIntake:overwrite.checked,supportLevelOverride:level?.value || "" }
          : { mode:"new" };
        dialog.close();
      });
      document.body.append(dialog);
      update();
      dialog.showModal();
      destinations.querySelector(":checked")?.focus();
    });
  }

  let openingTicket = false;
  async function openZohoTicket() {
    if (openingTicket) return;
    const draft = window.MAUWorkspaceZohoDraft;
    if (draft?.editing()) {
      appendStatus("Save or cancel the draft edits before filling Zoho.");
      return;
    }
    const snapshot = draft?.snapshot();
    const workspaceText = draft ? snapshot?.source || "" : getWorkspaceText();
    if (!workspaceText || !workspaceText.trim()) {
      appendStatus("Prepare a ticket draft before filling Zoho.");
      return;
    }

    const payload = snapshot ? { ...snapshot.payload, fields:{...snapshot.payload.fields} } :
      buildZohoPayload(workspaceText, window.MAUGetTicketCustomerLock?.());
    const targetUrl = localStorage.getItem(STORAGE_KEY_URL) || DEFAULT_ZOHO_NEW_TICKET_URL;
    openingTicket = true;
    try {
      const listing = await sendExtensionBridgeRequest(ACTION_LIST_EDIT, {});
      if (!listing || listing.ok === false) throw new Error(listing?.error || "Could not check open Zoho tabs");
      const sandzEdits = (listing.tabs || []).filter(tab => /\/sandz\/tickets\/edit\/\d+\/?$/i.test(tab.url || ''));
      const destination = await chooseTicketDestination(sandzEdits, payload);
      if (!destination) return;
      if (snapshot && !draft.commitReview(snapshot,payload)) {
        appendStatus("The active draft changed. Review it and fill Zoho again.");
        return;
      }
      const response = await sendExtensionBridgeRequest(ACTION_PREPARE_OR_FOCUS, {
        payload,
        targetUrl,
        ...destination
      });
      if (!response || response.ok === false) throw new Error(response?.error || "Zoho extension did not accept the ticket");
      appendStatus(destination.mode === "edit"
        ? `Zoho Edit Ticket ${destination.editTicketId} selected. Review the filled fields.`
        : "Zoho is opening a new ticket form. Review the filled fields.");
    } catch (error) {
      appendStatus("Zoho autofill stopped: " + (error?.message || "Extension connection error"));
    } finally {
      openingTicket = false;
    }
  }

  // Managed Shared Service has a different Zoho layout and classification system.
  // Do not run the SANDZ classification correction chain on these explicitly reviewed fields.
  async function openManagedServicesPayload(payload, newTicketUrl) {
    if (!payload || payload.source !== "Managed Services Ticket Workspace" || !payload.fields ||
        !String(payload.fields.Subject || "").trim()) {
      throw new Error("Prepare and review the Managed Services ticket first.");
    }
    const MANAGED_URL="https://helpcenter.amti.com.ph/agent/amtiphilippines/managed-shared-service/tickets/new";
    const targetUrl=MANAGED_URL;
    const validNewUrl=true;
    const listing=await sendExtensionBridgeRequest(ACTION_LIST_EDIT,{});
    if (!listing || listing.ok === false) throw new Error("Could not inspect open Zoho tabs.");
    const editTabs=(listing.tabs||[]).filter(tab =>
      String(tab.url||"").includes('/amtiphilippines/managed-shared-service/tickets/edit/'));
    // Managed Services: reuse the open edit page without a dialog. Prefer a visible
    // ticket-number match, otherwise the active department tab. Preserve ticket URL ID.
    const ticketNumber=String(payload.ticketNumber||'').replace(/[^0-9]/g,'');
    const matching=editTabs.find(tab=>ticketNumber && new RegExp('(?:^|\\D)'+ticketNumber+'(?:\\D|$)').test(String(tab.title||'')));
    const selected=matching || editTabs.find(tab=>tab.active) || (editTabs.length===1 ? editTabs[0] : null);
    // A visible, different Zoho ticket number is strong evidence of a wrong tab.
    // No dialog: ask employees to open the correct edit page before retrying.
    const titleNumber=String(selected?.title||'').match(/(?:Ticket\s*#|#)(\d{5,8})\b/i)?.[1]||'';
    if(ticketNumber && titleNumber && titleNumber!==ticketNumber)
      throw new Error('The open Managed Services edit tab is for a different ticket. Open Ticket #'+ticketNumber+' in Zoho and try again.');
    const destination=selected ? {mode:'edit',editTabId:selected.tabId,
      editTicketId:selected.ticketId,autoManagedEdit:true,replaceIdentity:true,updateSupportAgent:true} : {mode:'new'};
    // If several edit tabs are open and none is clearly active, avoid a wrong-ticket update.
    if(editTabs.length>1 && !selected) throw new Error('Open the Managed Services ticket you want to edit, then try Create Ticket again.');
    if (destination.mode === "new" && !validNewUrl) {
      throw new Error("Enter the correct Zoho New Ticket page address.");
    }
    const fields={...payload.fields};
    // Keep the existing ticket conversation body when filling Managed Services issue details.
    if(destination.mode==='edit') delete fields.Description;
    const response=await sendExtensionBridgeRequest(ACTION_PREPARE_OR_FOCUS,{
      payload:{...payload,fields},targetUrl,...destination
    });
    if (!response || response.ok===false) throw new Error(response?.error||"Zoho extension did not accept the ticket.");
    return {mode:destination.mode,editTicketId:destination.editTicketId||null};
  }

  function installButton() {
    const btn = $("createZohoTicketBtn");
    if (!btn) return;
    btn.textContent = "Fill Zoho Form";
    btn.title = "Open a new Zoho ticket or select an existing Edit Ticket tab";
    btn.addEventListener("click", openZohoTicket);
  }

  window.TicketAssistantZohoAutofill = {
    parseWorkspace,
    buildZohoPayload,
    openZohoTicket,
    openManagedServicesPayload,
    setZohoNewTicketUrl(url) {
      localStorage.setItem(STORAGE_KEY_URL, url || DEFAULT_ZOHO_NEW_TICKET_URL);
    }
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", installButton);
  } else {
    installButton();
  }
}());
