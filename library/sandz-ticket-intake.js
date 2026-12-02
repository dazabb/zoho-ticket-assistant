(function (root) {
  'use strict';
  const clean = value => String(value || '').replace(/\r/g, '').trim();
  const key = value => clean(value).normalize('NFKC').replace(/\s+/g, ' ').toLowerCase();
  const channels = ['Email', 'Chat', 'Web', 'Phone'];
  const sources = ['SANDZ', 'AMTI', 'CLIENT'];
  const levels = ['Level 1', 'Level 1.5', 'Level 2'];
  const fieldLabel = /^(?:Account Name|Customer Company Name|Contact Name|Contact Email|Email|Phone(?: Number)?|Mobile Number|Subject|Description|Issue Description|Issue Category|Ticket Category|Support Level|Ticket Source|Channel|Priority|Status|Layout|Department)(?:[ \t]*\*)?[ \t]*(?::|$)/i;
  const choice = (value, list) => list.find(option => key(option) === key(value)) || '';
  const supportLevel = value => choice(clean(value).replace(/^(?:l(?:evel|vl)?\s*)?([12](?:\.5)?)$/i, 'Level $1'), levels);
  const emailPattern = /[A-Z0-9.!#$%&'*+/=?^_{|}~-]+@[A-Z0-9](?:[A-Z0-9.-]*[A-Z0-9])?\.[A-Z]{2,}/gi;
  const quote = /^[> \t]*(?:[- \t]*(?:(?:original|forwarded) message|begin forwarded message)[-: \t]*|on .+ wrote:)[ \t]*$/gim;

  function labels(text, name) {
    const label = name.replace(/[.*+?^$(){}|[\]\\]/g, '\\$&');
    const pattern = new RegExp('^[ \\t]*' + label + '[ \\t]*\\*?[ \\t]*(?::[ \\t]*(.*)|$)', 'i');
    const lines = clean(text).split('\n');
    const values = [];
    for (let i = 0; i < lines.length; i += 1) {
      const found = lines[i].match(pattern);
      if (!found) continue;
      const value = clean(found[1] || lines[i + 1]);
      if (value && !/^(?:[-–—]+|none|-none-|verify\b.*|n\/a|unassigned)$/i.test(value) &&
          (found[1] || !fieldLabel.test(value) || (name === 'Channel' && choice(value, channels)))) values.push(value);
    }
    return [...new Map(values.map(value => [key(value), value])).values()];
  }

  function originalSender(text) {
    const raw = clean(text);
    const markers = [...raw.matchAll(quote)];
    const last = markers[markers.length - 1];
    // Outlook forwards sometimes have a complete inline header and no separator.
    const inline = !last && /^Subject:[ \t]*(?:fw|fwd):/im.test(raw)
      ? [...raw.matchAll(/^From:[^\n]+\n(?=(?:Sent|Date):[^\n]+\nTo:)/gim)].at(-1) : null;
    const start = last || inline;
    const current = start ? raw.slice(start.index) : raw;
    const addresses = [];
    for (const line of current.split('\n')) {
      if (/^[> \t]*From\s*:/i.test(line) || /^on .+ wrote:/i.test(line.replace(/^[> \t]+/, ''))) {
        addresses.push(...(line.match(emailPattern) || []).map(key));
      }
    }
    const unique = [...new Set(addresses)];
    return unique.length === 1 ? unique[0] : '';
  }

  function sourceForSender(sender) {
    const domain = key(sender).split('@')[1];
    if (!domain) return '';
    if (domain === 'sandz.com' || domain.endsWith('.sandz.com')) return 'SANDZ';
    if (domain === 'amti.com.ph' || domain.endsWith('.amti.com.ph')) return 'AMTI';
    return 'CLIENT';
  }

  function screenshotChannel(kind, ocr) {
    if (key(kind) === 'unknown') return '';
    const recognized = choice(kind, ['Viber', 'Microsoft Teams', 'Web', 'Email']);
    if (recognized) return recognized === 'Web' || recognized === 'Email' ? recognized : 'Chat';
    const visible = clean(ocr);
    const chat = /\b(?:Microsoft Teams|Viber)\b/i.test(visible) && /\b(?:chats?|messages?|calls?|type a message)\b/i.test(visible);
    const web = /\b(?:Zerto Analytics|Veeam(?: Backup & Replication| ONE)|Atempo(?: Tina)?|RackWare)\b/i.test(visible) &&
      /\b(?:dashboard|alarms?|alerts?|analytics|reports?|console|overview|VPGs?)\b/i.test(visible);
    if (chat === web) return '';
    return chat ? 'Chat' : 'Web';
  }

  function currentProperties(text) {
    const current = clean(text).split(quote, 1)[0];
    const marker = current.lastIndexOf('Ticket Properties');
    return marker >= 0 ? current.slice(marker) : current;
  }

  function read(text, ocr = '', screenshot = '') {
    const raw = clean(text);
    const current = raw.split(quote, 1)[0];
    const properties = currentProperties(current);
    const confirmed = label => {
      const values = labels(properties, label);
      if (values.length) return values.length === 1 ? values[0] : '';
      const imageValues = labels(ocr, label);
      return imageValues.length === 1 ? imageValues[0] : '';
    };
    const emailIntake = /^[> \t]*From\s*:/im.test(current) || (/\bReply All\b/i.test(current) && /\b(?:From|To|Sent)\s*:/i.test(current));
    const channelValues = labels(properties, 'Channel');
    const channel = channelValues.length > 1 ? '' : choice(confirmed('Channel'), channels) ||
      (emailIntake ? 'Email' : screenshotChannel(screenshot, ocr));
    const sender = originalSender(raw) || (channel === 'Email' && !emailIntake ? originalSender(ocr) : '');
    const sourceValues = labels(properties, 'Ticket Source');
    const contactEmail = (confirmed('Email') || confirmed('Contact Email')).match(emailPattern) || [];
    return {
      'Account Name': confirmed('Account Name'),
      'Issue Description': confirmed('Issue Description'),
      'Contact Name': confirmed('Contact Name'),
      'Email': contactEmail.length === 1 ? contactEmail[0] : sender,
      'Phone': confirmed('Phone') || confirmed('Phone Number'),
      'Mobile Number': confirmed('Mobile Number'),
      'Channel': channel,
      'Ticket Source': sourceValues.length > 1 ? '' : choice(confirmed('Ticket Source'), sources) || sourceForSender(sender)
    };
  }

  function resolveAccount(company, explicit, verified, reference = root.MAUSandzAccountReference || {}) {
    const record = root.MAUAccountHistory?.findByCompany(company);
    const canonical = record?.customer || company;
    const candidates = Object.entries(reference).filter(([name]) => key(name) === key(canonical)).flatMap(([, names]) => names);
    const belongsElsewhere = account => {
      if (!canonical || !account) return false;
      const linked = root.MAUAccountHistory?.findByCompany(account.replace(/\s+-\s+Sandz$/i, ''));
      return (linked && key(linked.customer) !== key(canonical)) ||
        Object.entries(reference).some(([name, names]) =>
          key(name) !== key(canonical) && names.some(candidate => key(candidate) === key(account)));
    };
    const proposed = labels('Account Name: '+clean(verified || (record?.accountVerified ? record.account : '')), 'Account Name')[0];
    const trusted = belongsElsewhere(proposed) && !candidates.some(name => key(name) === key(proposed)) ? '' : proposed;
    const selected = labels('Account Name: '+clean(explicit), 'Account Name')[0];
    const all = [...new Map([...candidates, trusted].filter(Boolean).map(name => [key(name), name])).values()];
    const explicitlyMatched = all.find(name => key(name) === key(selected));
    if (explicitlyMatched) return { value: explicitlyMatched, candidates: [] };
    if (selected) {
      if (!belongsElsewhere(selected)) return { value: selected, candidates: [] };
      return { value: '', candidates: all, warning: 'Account Name conflicts with the current customer.' };
    }
    return all.length === 1 ? { value: all[0], candidates: [] } : { value: '', candidates: all };
  }

  function writeFields(reply, evidence) {
    return Object.entries(evidence).reduce((text, [label, value]) => {
      const pattern = new RegExp('^'+label+':[ \\t]*[^\\n]*\\n?', 'mi');
      if (label === 'Account Name') return value ? text.replace(pattern, 'Account Name: '+value+'\n') : text;
      const without = text.replace(pattern, '');
      if (!value) return without;
      const field = label+': '+value+'\n';
      const bodyStart = /^\x60{3}/.test(without) ? without.indexOf('\n')+1 : 0;
      const ending = without.slice(bodyStart).search(/^Viber Details\/Zoho Comment|^\x60{3}[ \t]*$/mi);
      if (ending < 0) return without.trimEnd()+'\n'+field;
      const boundary = bodyStart+ending;
      return without.slice(0,boundary)+field+without.slice(boundary);
    }, reply);
  }

  const readProperty = (text, label) => {
    const values = labels(currentProperties(text), label);
    return values.length === 1 ? values[0] : '';
  };
  const api = { read, readProperty, resolveAccount, writeFields, supportLevel, channels, sources, levels };
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.MAUSandzTicketIntake = api;
})(typeof window === 'undefined' ? globalThis : window);
