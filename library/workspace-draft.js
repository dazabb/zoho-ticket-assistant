(function (root) {
  "use strict";

  const groups = [
    { name: "Customer information", fields: ["Customer Company Name", "Account Name", "Contact Name", "Email", "Phone", "Mobile Number"] },
    { name: "Ticket information", fields: ["Subject", "Description", "Ticket Category", "Issue Category", "Issue Sub-Category", "Issue Description", "Severity Level", "Priority", "Status"] },
    { name: "Intake", fields: ["Channel", "Ticket Source"] },
    { name: "Support and assignment", fields: ["Ticket Owner", "Support Agent", "Support Level", "Supported Portfolio", "Solutions", "Technology/Platform", "Layout"] }
  ];
  const labels = groups.flatMap(group => group.fields);
  const wide = new Set(["Subject", "Description", "Issue Description"]);
  const readOnly = new Set(["Status", "Support Agent"]);
  const reviewLabels = ["Account Name", "Channel", "Ticket Source"];
  const aliases = new Map([["issue subcategory","Issue Sub-Category"],["severity","Severity Level"],["e-mail","Email"],["mobile","Mobile Number"]]);
  const text = value => String(value ?? "").trim();
  const comparable = value => text(value).replace(/\s+/g, " ").toLowerCase();
  function canonical(label) {
    const key = comparable(label);
    return aliases.get(key) || labels.find(name => comparable(name) === key);
  }

  function replaceFields(source, changes) {
    const original = String(source || "").trim().replace(/^\x60{3}(?:text)?[ \t]*\r?\n|\r?\n\x60{3}[ \t]*$/gi, "");
    const notes = original.search(/^Viber Details\/Zoho Comment/im);
    const head = notes >= 0 ? original.slice(0,notes) : original;
    const output = [];
    const pending = new Map(Object.entries(changes).filter(([label]) => labels.includes(label)));
    let replacing = false;
    for (const line of head.split(/\r?\n/)) {
      const heading = line.match(/^\s*([^:\n]{2,100}):/);
      const label = heading && canonical(heading[1]);
      if (label && Object.hasOwn(changes,label)) {
        if (pending.has(label)) {
          output.push(label+": "+text(pending.get(label)));
          pending.delete(label);
        }
        replacing = true;
      } else if (label || (heading && /^(?:SE's that can handle this ticket|PM\/SD of this account|Serial Number)$/i.test(heading[1])) || !replacing) {
        replacing = false;
        output.push(line);
      }
    }
    output.push(...Array.from(pending, ([label,value]) => label+": "+text(value)));
    if (notes >= 0) output.push(original.slice(notes));
    return output.join("\n").trim();
  }

  function reviewPayload(payload, review = {}) {
    const resolved = { ...payload, fields: { ...payload.fields } };
    for (const label of reviewLabels) {
      if (Object.hasOwn(review,label)) resolved.fields[label] = text(review[label]);
    }
    if (resolved.fields["Account Name"] && !resolved.accountMappingWarning) resolved.accountChoices = [];
    resolved.reviewFields = reviewLabels.filter(label => !resolved.fields[label]);
    return resolved;
  }

  function validateEdits(source, requested, before, build, review = {}) {
    const changes = {};
    const nextReview = { ...review };
    for (const [label,value] of Object.entries(requested)) {
      if (!labels.includes(label) || readOnly.has(label) || text(value) === text(before.fields[label])) continue;
      changes[label] = text(value);
      if (reviewLabels.includes(label)) delete nextReview[label];
    }
    if (changes.Subject === "") return { error: "Enter a subject for the ticket." };
    const nextSource = Object.keys(changes).length ? replaceFields(source,changes) : source;
    const generated = build(nextSource);
    if (generated.accountMappingWarning && Object.hasOwn(changes,"Account Name")) {
      return { error: generated.accountMappingWarning };
    }
    for (const label of reviewLabels) {
      if (changes[label] === "") nextReview[label] = "";
    }
    const payload = reviewPayload(generated,nextReview);
    for (const [label,value] of Object.entries(changes)) {
      if (comparable(payload.fields[label]) !== comparable(value)) {
        const accepted = text(payload.fields[label]);
        return { error: accepted ? label+" resolves to "+accepted+" under the current ticket rules." : label+" could not be validated for this ticket." };
      }
    }
    return { source: nextSource, review: nextReview, payload };
  }

  function copyFields(payload) {
    return labels.filter(label => text(payload.fields[label]))
      .map(label => label+": "+text(payload.fields[label])).join("\n");
  }

  const api = { groups, labels, wide, readOnly, reviewLabels, canonical, replaceFields, reviewPayload, validateEdits, copyFields };
  if (typeof module === "object" && module.exports) module.exports = api;
  else root.MAUWorkspaceDraft = api;
})(typeof window === "undefined" ? globalThis : window);
