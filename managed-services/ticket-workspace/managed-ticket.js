/* Managed Shared Service ticket preparation. Source evidence outranks unrelated replies. */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  if (root) root.MAUManagedTicket = api;
})(typeof window !== 'undefined' ? window : null, function () {
  'use strict';
  const clean = v => String(v == null ? '' : v).replace(/\r/g, '').trim();
  const empty = v => !v || /^(?:-none-|none|n\/a|na|[-–—]|0|verify in zoho desk)$/i.test(clean(v));
  const squeeze = v => clean(v).replace(/[ \t]+/g, ' ').replace(/\s*\n\s*/g, ' ');
  const escapeRe = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const unique = xs => [...new Set(xs.map(squeeze).filter(Boolean))];
  const FIELD_NAMES = [
    'Ticket Owner', 'Status', 'Due Date', 'Customer Company Name', 'Custom Company Name', 'Account Name', 'Customer Location Address',
    'Support Agent', 'Assigned Engineer', 'Issue Description', 'Issue Sub-Category', 'Issue Category',
    'Ticket Category', 'Serial Number', 'Severity Level', 'Support Level', 'Priority', 'Channel', 'Layout',
    'Contact Info', 'Mobile Number', 'Phone', 'Ticket Source', 'Solutions', 'Resolution', 'Ticket Closed By',
    'Technical Resolution', 'Supported Portfolio', 'Technology/Platform', 'Subject', 'Ticket Subject', 'Description',
    'Contact Name', 'Email', 'Store Name', 'Branch Name', 'Site Name', 'Outlet Name', 'Address', 'Ticket Id', 'Ticket Number'
  ];
  const fieldBoundary = new RegExp('^(?:'+FIELD_NAMES.map(escapeRe).join('|')+')[ \\t]*(?:\\*|[:：]|$)', 'i');
  const sectionBoundary = /^(?:Reply All|Ticket Properties|Ticket Information|Customer Information|Save\s*Cancel|Conversations?|Threads?|Comments?|Timeline|Current State|Work Required|Scope of Work)(?:\s*[:：].*)?$/i;
  const requestStart = /^(?:(?:Please|Kindly)\s+(?:do|perform|complete|carry out)\s+the following\s+(?:for|at)\b|Hi\b|Hello\b|Dear\b|Good day\b|As advised\b)/i;
  function fromZohoField(raw, label, multiline=false) {
    const pattern=new RegExp('^'+escapeRe(label)+'[ \\t]*\\*?[ \\t]*(?:[:：][ \\t]*(.*))?$', 'i');
    const lines=clean(raw).split('\n');
    const i=lines.findIndex(line=>pattern.test(clean(line)));
    if(i<0) return '';
    const inline=clean(lines[i]).match(pattern)[1];
    const start=inline?i:i+1;
    const first=inline||clean(lines[start]);
    const boundary=line=>!line || fieldBoundary.test(line) || sectionBoundary.test(line) || requestStart.test(line) ||
        /^(?:#\s*\d+\b|(?:From|Sent|To):|On .+wrote:|----|Thanks\b|Thank you\b|Best regards\b)/i.test(line);
    if(empty(first)||boundary(first)) return '';
    if(!multiline) return first;
    const value=[first];
    for(let j=start+1;j<lines.length&&!boundary(clean(lines[j]));j++) value.push(lines[j]);
    return value.join('\n').trimEnd();
  }
  function fromLabeledText(raw, labels) {
    for (const name of labels) {
      const re=new RegExp('(?:^|\\n)\\s*'+escapeRe(name)+'\\s*(?:[:：]|-\\s)([^\\n]+)','im');
      const m=String(raw).match(re);
      if(m && !empty(m[1])) return squeeze(m[1]).replace(/^\s*#\s*(?=[A-Za-z0-9])/,'');
    }
    return '';
  }
  function serialClean(v) {
    let s=squeeze(v).replace(/^(?:S\/?N|Serial\s*(?:No\.?|Number|#))(?:\s*[:#-]+\s*|\s+)|^#\s*/i,'');
    s=s.replace(/[),.;]+$/,'').replace(/\s.*$/,'');
    return /^[a-z0-9][a-z0-9-]{4,35}$/i.test(s) && /\d/.test(s) ? s.toUpperCase() : '';
  }
  function selectedSubject(raw) {
    const lines=clean(raw).split('\n').map(clean);
    const action=lines.findIndex(line=>/^Reply All$/i.test(line));
    if(action>0){
      const title=lines.slice(0,action).filter(Boolean).pop();
      if(title&&!sectionBoundary.test(title)&&!fieldBoundary.test(title)&&!/^#\s*\d+$/.test(title)) return squeeze(title);
    }
    const header=(action<0?lines:lines.slice(0,action)).join('\n');
    const labeled=fromZohoField(header,'Subject')||fromZohoField(header,'Ticket Subject');
    if(labeled) return labeled;
    const first=lines[0];
    return /^(?:GABC\b|GABC_|F[MK]C\b|Hemmersbach\b|Certara\b|GADC\b|SCCP\b|WRKPOD\b|Request for\b)/i.test(first) ||
      /^[^|:]{2,90}\|\s*\S/.test(first) ? squeeze(first) : '';
  }
  function sourceRequest(raw, serial='') {
    const t=clean(raw);
    // Prefer the original customer's explicitly named site and serial; later engineer reports
    // may concern another device, customer or location and must never overwrite them.
    const stopAt=/\n[ \t]*(?:CURRENT STATE\b|On [^\n]+ wrote:|On \d{4}-\d\d-\d\d|---- on|Thank you and|Ticket Properties|Ticket Information|SS[ \t]*\n)/i;
    const requests=[...t.matchAll(/^(?:[> \t]*)(?:(?:Please|Kindly)[ \t]+(?:do|perform|complete|carry out)[ \t]+the following[ \t]+(?:for|at)\b)/gim)];
    if(requests.length){
      const chunks=requests.map((match,i)=>t.slice(match.index,Math.min(match.index+3000,requests[i+1]?.index??t.length)).split(stopAt,1)[0]);
      return chunks.find(chunk=>subjectHasSerial(chunk,serial))||chunks[chunks.length-1];
    }
    // Otherwise use the first original request paragraph with a site/serial pair.
    const stores=[...t.matchAll(/(?:^|\n)\s*(?:Store Name|Branch Name|Site Name|Installation Site|Outlet)\s*:\s*[^\n]+/gim)];
    if(stores.length>1){
      const matching=stores.find(({index})=>subjectHasSerial(t.slice(index,index+500).split(stopAt,1)[0],serial));
      const index=(matching||stores[stores.length-1]).index;
      return t.slice(Math.max(0,index-900),Math.min(t.length,index+950));
    }
    return t.slice(0,7000).split(stopAt,1)[0];
  }
  function customerSite(original) {
    const labels=['Store Name','Branch Name','Outlet Name','Site Name','Store / Site','Installation Site','Site','Branch','Outlet','Store'];
    return labels.map(label=>fromZohoField(original,label)).find(Boolean) ||
      fromLabeledText(original,labels) ||
      clean(original.match(/(?:Please|Kindly)\s+(?:do|perform|complete|carry out)\s+the following\s+(?:for|at)[ \t]+([^\n]+)/i)?.[1]).replace(/[:：]$/, '') ||
      fromLabeledText(original,['Location']);
  }
  function extractActivities(original, raw) {
    const scope=original || raw;
    let start=scope.search(/(?:Please do the following for|Work Required|Scope of Work|Requested Activities|Action Required|Planned Activities|Activities to Perform|Please (?:perform|complete|carry out))/i);
    if(start<0) start=0;
    const selected=scope.slice(start);
    const lines=selected.split('\n').map(line=>clean(line).replace(/^\s*(?:\d+[.)]|[-•*])\s*/,''));
    let inTasks=false;
    const result=[];
    const stopAt=/^(?:Store Name|Branch Name|Outlet Name|Site Name|Address|Serial(?: Number| No\.?| #)?|Ticket\s*:|Please contact|Contact|CURRENT STATE|Best Regards|Regards|Thank you|Kindly provide the list|Please inform the assigned|Tools for|Tools to bring|Action Taken|Status\s*:|FE\s*:|OIC\s*:|From\s*:|On \d{4}-|\s*----\s*on)/i;
    const taskRe=/^(?:set\s*up|install|stage|provision|upgrade|replace|repair|fix|check|inspect|clean|wipe|perform|preventive|troubleshoot|reformat|configure|transfer|migrate|test|validate|investigate|restore|retrigger|setup|cable management|ssd|ram|cpu|hdd|pos\s+(?:setup|installation))/i;
    const nonTasks=/^(?:screwdriver|screw for|empty external|hdd\/ssd enclosure|sata cable|usb flash drive|crimper|rj45|twist tie|thermal paste|cable tie|\d{1,2}\/\d{1,2}\/\d{4}|ref\. number|client\s*:|travel time|time onsite|time start|time stop)/i;
    for(let i=0;i<lines.length;i++) {
      const line=lines[i];
      if(!line) continue;
      if(stopAt.test(line) && (inTasks||result.length)) break;
      if(/^(?:Please do the following for|Work Required|Scope of Work|Requested Activities|Action Required|Planned Activities|Activities to Perform)/i.test(line)) {inTasks=true;continue;}
      if(nonTasks.test(line)||/^(?:[A-Z ]{2,} :|Ticket Properties|Customer Information|Ticket Information)$/i.test(line)) continue;
      if(line.length>220) continue;
      if(taskRe.test(line)) {result.push(line);inTasks=true;}
      else if(inTasks && result.length && /^\(?\d\)?\.?\s+/.test(line)) result.push(line);
      if(result.length>=18) break;
    }
    return unique(result).slice(0,14);
  }
  function detectIntent(text, issue, existing) {
    const direct=clean(existing);
    if(/^(?:Request|Incident)$/i.test(direct)) return direct[0].toUpperCase()+direct.slice(1).toLowerCase();
    // The selected ticket's title states the service type. A tool list or an old
    // conversation must not change a provisioning REQUEST into an INCIDENT just
    // because it mentions replacement of a damaged cable or an old mail failure.
    const title=clean(text).split('\n')[0];
    if(/^(?:request\s+for\b|service\s+request\b|\w[^\n]{0,90}(?:\||\s-\s|_)\s*request\s+for\b)/i.test(title)) return 'Request';
    if(/^(?:incident\b|\w[^\n]{0,90}\s*\|\s*incident\b)/i.test(title)) return 'Incident';
    if(/^hardware provisioning$/i.test(issue)) return 'Request';
    const s=(issue+' '+text).toLowerCase();
    // Classify a service failure from the actual incident, not from ordinary
    // planned repair tasks such as 'replace damaged cables'.
    if(/(?:failed|failure|bugdown|black\s*screen|unresponsive|no power|not\s+(?:booting|working|powering|charging|responding)|unable to|slow\s+pos|pos\b.{0,16}\bslow|lagg(?:y|ing)|broken|crashed|error|outage|\bdown\b)/i.test(s)) return 'Incident';
    return 'Request';
  }
  function detectCategory(issue, text, explicit) {
    if(explicit) return explicit;
    const lower=(issue+' '+text).toLowerCase();
    if(/(?:lan|switch|cable|network|internet|connectivity)/.test(lower) && !/(?:ram|ssd|hdd|desktop|pos|cpu)/.test(lower)) return 'Network';
    if(/(?:application|octopos|software|app support|login)/.test(lower) && !/(?:ram|ssd|hdd|desktop|pos|cpu|hardware|physical)/.test(lower)) return 'Software';
    return 'Hardware';
  }
  const RETAIL_BRANDS = {
    PENSHOPPE:'P-BTQ', OXYGEN:'O2-BTQ', REGATTA:'R-BTQ', FORME:'F-BTQ', MEMO:'M-BTQ', ACCESSORIES:'P-BTQ'
  };
  function retailBrand(value) {
    const match=clean(value).match(/^(?:GABC[_ -]+)?(Penshoppe|Oxygen|OXGN|Regatta|Forme|Memo|Accessories)\b|^(?:[A-Z]\d+[ -]+)?(P|O2|R|F|M)[ -]+BTQ\b/i);
    if(!match) return '';
    if(match[1]) return match[1].toUpperCase().replace(/^OXGN$/, 'OXYGEN');
    return Object.keys(RETAIL_BRANDS).find(brand=>RETAIL_BRANDS[brand]===match[2].toUpperCase()+'-BTQ')||'';
  }
  function subjectHasSerial(subject, serial) {
    return !!serial && new RegExp('(?:^|[^A-Za-z0-9-])'+escapeRe(serial)+'(?=$|[^A-Za-z0-9-])','i').test(subject);
  }
  function subjectSerial(subject) {
    const labeled=subject.match(/\b(?:S\/?N|serial\s*(?:no\.?|number|#))(?:[ \t]*[:#-]+[ \t]*|[ \t]+)([a-z0-9-]+)/i);
    if(labeled) return serialClean(labeled[1]);
    const codes=[...subject.matchAll(/\(([A-Z0-9-]{6,35})\)/gi)];
    return codes.map(m=>m[1]).reverse().find(code=>/[A-Z]/i.test(code)&&!/^(?:INC|ITSD|SCTASK|RFS)-?\d+$/i.test(code)&&serialClean(code))?.toUpperCase()||'';
  }
  function withoutSubjectSerial(subject, serial) {
    if(!serial) return subject;
    const value=escapeRe(serial);
    return squeeze(subject.replace(new RegExp('\\s*\\((?:(?:S\\/?N|serial number)[ \\t:#-]*)?'+value+'\\)|\\b(?:S\\/?N|serial number)[ \\t:#-]+'+value+'(?=$|[^A-Za-z0-9-])|[ \\t]+'+value+'$','gi'),' '));
  }
  function subjectParts(subject) {
    subject=subject.replace(/^(?:(?:re|fw|fwd):\s*)+/i,'');
    const parts=subject.match(/^(.+?)\s*\|\s*(.+)$/) ||
      subject.match(/^(.+?)(?:\s*[-_]\s*)(Request for\b.+)$/i);
    if(parts) return {prefix:clean(parts[1]), detail:clean(parts[2])};
    const prefix=subject.match(/^(?:GABC[_ -]+(?:Penshoppe|Oxygen|OXGN|Regatta|Forme|Memo|Accessories)|F[MK]C|GADC|SCCP|WRKPOD|Certara)\b/i)?.[0]||'';
    return {prefix, detail:clean(subject.slice(prefix.length)).replace(/^[-–—:]+\s*/, '')};
  }
  function makeSubject(draft, originalSubject, previousSerial='') {
    const serial=serialClean(draft.serialNumber);
    let subject=squeeze(originalSubject);
    if(previousSerial&&previousSerial!==serial) subject=withoutSubjectSerial(subject,previousSerial);
    if(!subject){
      const head=squeeze(draft.company||draft.accountName);
      const site=squeeze(draft.storeName);
      const detail=squeeze(clean(draft.issueDescription).split('\n')[0]);
      if(!detail) return '';
      const brand=retailBrand(head)||retailBrand(site);
      let topic=detail;
      if(draft.ticketCategory==='Request'&&brand&&site) {
        const store=site.replace(/^(?:GABC[_ -]+)?(?:Penshoppe|Oxygen|OXGN|Regatta|Forme|Memo|Accessories)\s+/i,'');
        const outlet=/^(?:[A-Z]\d+[ -]+)?(?:P|O2|R|F|M)[ -]+BTQ\b/i.test(store)?store:RETAIL_BRANDS[brand]+' '+store;
        topic='Request for '+outlet+' : '+detail.replace(/^Request for\s+/i,'');
      } else if(site&&!head.toLowerCase().includes(site.toLowerCase())) {
        topic=site+' : '+detail;
      }
      subject=head?head+' | '+topic:topic;
    }
    if(!serial||subjectHasSerial(subject.slice(0,230),serial)) return subject.slice(0,230).trimEnd();
    subject=withoutSubjectSerial(subject,subjectSerial(subject));
    const suffix=' ('+serial+')';
    return subject.slice(0,230-suffix.length).trimEnd()+suffix;
  }
  function issueSummary(original, title, serial, tasks) {
    const detail=withoutSubjectSerial(title,serial)
      .replace(/\s*\((?:cancell?ed|January|February|March|April|May|June|July|August|September|October|November|December)\)\s*$/i,'')
      .replace(/^Request for\s+.+?\s*:\s*(?=\S)/i,'');
    if(detail&&!/^(?:(?:service )?request (?:for )?(?:support|assistance)|onsite support|support)$/i.test(detail)) return detail;
    if(/\b(?:hardware provisioning|set\s*up\s+(?:one|1)\s+set\s+of\s+pos|(?:pos\s+)?(?:install(?:ation)?|deploy(?:ment)?)\s+(?:a\s+|(?:one|1)\s+)?(?:new\s+)?pos)\b/i.test(original)) {
      return 'Hardware Provisioning';
    }
    const lines=original.split('\n').map(squeeze).filter(line=>line.length<230 &&
      !fieldBoundary.test(line)&&!sectionBoundary.test(line)&&!requestStart.test(line));
    const symptom=lines.find(line=>/\b(?:bugdown|lagging|no power|not (?:booting|charging|working|responding|powering)|slow|outage|unreachable|failed|down)\b/i.test(line));
    const request=lines.find(line=>/^(?:please|kindly|we (?:need|would like)|can you)\b/i.test(line) &&
      /\b(?:check|inspect|install|replace|upgrade|repair|configure|troubleshoot|deliver|schedule|inventory|reimage|backfill|set up|health check)\b/i.test(line));
    return symptom||tasks.slice(0,2).join('\n')||request||detail;
  }
  function extract(source, profile={}) {
    const raw=clean(source);
    const subject=selectedSubject(raw);
    const titleSerial=subjectSerial(subject);
    const fieldSerial=serialClean(fromZohoField(raw,'Serial Number'));
    const original=sourceRequest(raw,fieldSerial||titleSerial);
    const formalCompany=fromZohoField(raw,'Customer Company Name') || fromZohoField(raw,'Custom Company Name') ||
        fromZohoField(raw,'Company Name') ||
        fromLabeledText(original,['Customer Company','Client Name','Company','Customer','Client']);
    const title=subjectParts(subject);
    const requestSite=title.detail.match(/^Request for\s+(.+?)\s*:\s*\S/i)?.[1]||'';
    const statedSite=customerSite(original);
    const site=statedSite||requestSite||customerSite(raw);
    const brand=retailBrand(title.prefix)||retailBrand(requestSite)||retailBrand(formalCompany)||retailBrand(site);
    const brandCompany=brand?'GABC_'+brand:'';
    const account=fromZohoField(raw,'Account Name') || (brandCompany||/\b(?:GABC|Golden ABC)\b/i.test(formalCompany)?'Golden ABC, Incorporated':'');
    const namedRetailCompany=/^GABC[_ -]+(?:Penshoppe|Oxygen|OXGN|Regatta|Forme|Memo|Accessories)$/i.test(title.prefix);
    const company=formalCompany || (namedRetailCompany?brandCompany:'') ||
      (!brand && title.prefix ? title.prefix : '') ||
      (subject && statedSite ? statedSite : brandCompany) || site || title.prefix || account;
    const serial=fieldSerial ||
       serialClean(fromLabeledText(original,['Serial #','Serial Number','Serial No.','Serial No','SN','S/N','Service Tag'])) ||
       titleSerial;
    const tasks=extractActivities(original,raw);
    const explicitIssue=fromZohoField(raw,'Issue Description',true) ||
      fromLabeledText(original,['Problem Description','Reported Problem','Concern','Problem','Issue/Request','Issue','Activity']);
    const issue=explicitIssue || issueSummary(original,title.detail,titleSerial||serial,tasks);
    const explicitKind=fromZohoField(raw,'Ticket Category');
    const ticketCategory=detectIntent(subject+'\n'+original,issue,explicitKind);
    const category=detectCategory(issue,subject+' '+original,fromZohoField(raw,'Issue Category'));
    const subcat=fromZohoField(raw,'Issue Sub-Category') ||
       (category==='Hardware' && ticketCategory==='Request' && /(pos|desktop|hardware provision)/i.test(issue+' '+original)?'Desktop':'') ||
       (category==='Hardware' && ticketCategory==='Incident' && /(pos|desktop|hardware)/i.test(issue+' '+original)?'Computer':'');
    const assigned=fromZohoField(raw,'Assigned Engineer');
    const inputAgent=fromZohoField(raw,'Support Agent');
    const name=profile.name||'';
    const agent=name || inputAgent;
    const address=fromLabeledText(original,['Address','Site Address','Store Address','Installation Address','Work Location','Service Address']) ||
        fromZohoField(raw,'Customer Location Address') || fromLabeledText(raw,['Address','Site Address','Store Address']);
    const out={
      ticketNumber:(raw.match(/\bReply All\s*\n\s*#\s*(\d{4,})/i)?.[1]||
        (fromZohoField(raw,'Ticket Number')||fromZohoField(raw,'Ticket Id')).match(/^#?\s*(\d{4,})$/)?.[1]||''),
      company, accountName:account,storeName:site,customerLocationAddress:address,
      contactName:fromLabeledText(original,['Primary Contact Person','Contact Person','Contact Name']) ||
        (raw.match(/Contact Info\s*\n\s*([^\n]+)/i)?.[1]||''),
      phoneNumber:fromZohoField(raw,'Phone') || fromLabeledText(original,['Phone Number','Telephone Number','Primary Contact Number','Contact Number']) || '0',
      mobileNumber:fromZohoField(raw,'Mobile Number')||fromLabeledText(original,['Mobile Number','Cellphone Number','Secondary Contact Number'])||'0',
      subject:'',subjectAuto:!subject,issueDescription:issue,description:'',ticketCategory,issueCategory:category,issueSubCategory:subcat,
      severityLevel:fromZohoField(raw,'Severity Level') || (ticketCategory==='Incident'?'Sev3':'Sev4'),
      priority:fromZohoField(raw,'Priority') || 'Medium',
      supportLevel:fromZohoField(raw,'Support Level') || (assigned?'Level 2':''),
      supportAgent:agent,assignedEngineer:assigned,serialNumber:serial,
      channel:fromZohoField(raw,'Channel') || 'Email',layout:'Managed Shared Service',
      engineerTasks:tasks,
      notes:'',
      originalText:original.slice(0,5000),
      evidence: { company:!!formalCompany, serial:!!serial, category:!!explicitKind,
        assignment:!!assigned, tasks:!!tasks.length }
    };
    out.subject=makeSubject(out,subject);
    return out;
  }
  function sanitize(draft) {
    const r={...draft};
    r.serialNumber=serialClean(r.serialNumber);
    for(const key of ['company','accountName','storeName','customerLocationAddress','contactName','phoneNumber','mobileNumber','issueDescription','description','ticketCategory','issueCategory','issueSubCategory','severityLevel','priority','supportLevel','supportAgent','assignedEngineer','channel','layout','subject']){
      r[key]=clean(r[key]);
    }
    r.phoneNumber=r.phoneNumber||'0';r.mobileNumber=r.mobileNumber||'0';
    r.engineerTasks=Array.isArray(r.engineerTasks)?unique(r.engineerTasks).slice(0,20):[];
    r.subjectAuto=r.subjectAuto ?? !r.subject;
    r.subject=makeSubject(r,r.subjectAuto?'':r.subject);
    return r;
  }
  function payload(draft, profile={}) {
    const d=sanitize(draft);
    if(profile.supportAgent)d.supportAgent=clean(profile.supportAgent);
    const fields={
      'Customer Company Name':d.company,'Account Name':d.accountName,'Contact Name':d.contactName,
      'Phone':d.phoneNumber,'Mobile Number':d.mobileNumber,'Customer Location Address':d.customerLocationAddress,
      'Subject':d.subject,'Description':d.description,'Ticket Category':d.ticketCategory,
      'Issue Category':d.issueCategory,'Issue Sub-Category':d.issueSubCategory,
      'Issue Description':d.issueDescription,'Serial Number':d.serialNumber,
      'Severity Level':d.severityLevel,'Support Level':d.supportLevel,
      'Support Agent':d.supportAgent,'Assigned Engineer':d.assignedEngineer,
      'Priority':d.priority,'Channel':d.channel,'Layout':'Managed Shared Service'
    };
    Object.keys(fields).forEach(key=>{
      // Zero is the required default for missing Managed Services phone numbers.
      if((key==='Phone'||key==='Mobile Number') && String(fields[key])==='0')return;
      if(empty(fields[key]))delete fields[key];
    });
    return {version:1,source:'Managed Services Ticket Workspace',createdAt:new Date().toISOString(),ticketNumber:clean(d.ticketNumber),fields};
  }
  function email(d){
    const name=d.accountName&&/Golden ABC/i.test(d.accountName)?'GABC Service Desk':'Team';
    const number=d.ticketNumber?`Please be informed that we have created Ticket #${d.ticketNumber} for your reference.`:
      'We will provide the ticket number once it has been created in Zoho Desk.';
    return `Hi ${name},\n\nGood day!\n\nThank you for reaching out regarding ${d.issueDescription||'your service request'}${d.storeName?' at '+d.storeName:''}${d.serialNumber?' (Serial Number: '+d.serialNumber+')':''}.\n\n${number}\n\nWe will coordinate with the assigned service engineer for the next steps.\n\nFor any further questions or concerns, please reply to this email.\n\nThank you.\n\nAMTI Support Team`;
  }
  function notes(d){
    return [`${d.ticketNumber?'Existing':'New'} ${d.ticketCategory} Ticket`,
      `Customer: ${d.company||'To confirm'}${d.storeName?' | Store: '+d.storeName:''}`,
      `Issue/Request: ${d.issueDescription||'Review requested'}${d.serialNumber?' (Serial: '+d.serialNumber+')':''}`,
      `Next Action: ${d.assignedEngineer?'Coordinate with '+d.assignedEngineer+' for onsite service.':'Confirm the assigned engineer and coordinate the service schedule.'}`,
      d.engineerTasks.length?`Engineer Task / Activity:\n${d.engineerTasks.map(x=>'• '+x).join('\n')}`:'Engineer Task / Activity: Confirm the work scope from the original customer request.',
      'Status: Await engineer assessment and completion report. Do not claim work is completed without evidence.'
    ].join('\n\n');
  }
  return {extract,sanitize,payload,email,notes,serialClean,extractActivities,sourceRequest,makeSubject};
});
