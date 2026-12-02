/* Optional local CSV comparison and the live extension download status. */
(function (root) {
  'use strict';
  const norm = value => String(value ?? '').replace(/\s+/g, ' ').trim().toLowerCase();
  const entryKey = entry => [entry.name, entry.source, entry.site].map(norm).join('\0');

  function csv(text) {
    const rows = [];
    let row = [];
    let value = '';
    let quoted = false;
    for (let i = 0; i < text.length; i++) {
      const character = text[i];
      if (character === '"') {
        if (quoted && text[i + 1] === '"') {
          value += '"';
          i++;
        } else quoted = !quoted;
      } else if (character === ',' && !quoted) {
        row.push(value);
        value = '';
      } else if ((character === '\n' || character === '\r') && !quoted) {
        if (character === '\r' && text[i + 1] === '\n') i++;
        row.push(value);
        if (row.some(cell => cell.trim())) rows.push(row);
        row = [];
        value = '';
      } else value += character;
    }
    if (quoted) throw Error('CSV has an unclosed quote.');
    row.push(value);
    if (row.some(cell => cell.trim())) rows.push(row);
    return rows;
  }

  function inventory(text) {
    const rows = csv(text.replace(/^\ufeff/, ''));
    const headings = rows.shift()?.map(norm) || [];
    const columns = ['vpg name', 'protected site', 'recovery site'].map(heading => headings.indexOf(heading));
    if (columns.includes(-1)) throw Error('Use the VPG Export CSV with VPG Name, Protected Site and Recovery Site.');
    const entries = new Map();
    for (const row of rows) {
      const [name, source, site] = columns.map(index => row[index]?.trim() || '');
      if (name && [source, site].every(value => /^monde(?:[-_\s]|$)/i.test(value))) {
        const entry = { name, source, site };
        entries.set(entryKey(entry), entry);
      }
    }
    if (!entries.size) throw Error('No Monde site pairs found in this CSV.');
    return [...entries.values()].sort((a, b) => a.site.localeCompare(b.site) || a.name.localeCompare(b.name));
  }

  root.MauMonthly = { norm, csv, inventory };
  if (typeof document === 'undefined') return;
  const element = id => document.getElementById(id);
  let expected = [];
  let job = null;

  function requestStatus() {
    return new Promise((resolve, reject) => {
      const id = crypto.randomUUID();
      function cleanup() {
        clearTimeout(timer);
        window.removeEventListener('message', receive);
      }
      function receive(event) {
        if (event.source !== window || event.origin !== location.origin ||
            event.data?.type !== 'mau:rpo-response' || event.data.id !== id) return;
        cleanup();
        const response = event.data.response;
        if (response?.ok) resolve(response.job);
        else reject(Error(response?.error || 'Extension error.'));
      }
      window.addEventListener('message', receive);
      const timer = setTimeout(() => {
        cleanup();
        reject(Error('Install or reload the OP DESK extension, then refresh.'));
      }, 5000);
      window.postMessage({ type: 'mau:rpo-request', action: 'status', id }, location.origin === 'null' ? '*' : location.origin);
    });
  }

  function message(text, bad = false) {
    element('message').textContent = text;
    element('message').className = bad ? 'bad' : 'good';
  }

  function render(current) {
    job = current;
    const entries = job?.entries || [];
    const done = entries.filter(entry => entry.state === 'done').length;
    const issues = entries.filter(entry => entry.state === 'error').concat(job?.unresolved || []);
    const complete = entries.length > 0 && done === entries.length && !issues.length;
    const status = job?.running ? 'Downloading…' : complete ? 'Complete' : 'Incomplete';
    const progress = element('progress');
    progress.max = Math.max(1, entries.length);
    progress.value = done;
    element('month').value = job?.month || '';
    element('progressText').textContent = job
      ? job.month + ' · ' + done + ' / ' + entries.length + ' downloaded · ' + status
      : 'No download queue yet.';
    const sites = element('sites');
    sites.replaceChildren();
    for (const site of [...new Set(entries.map(entry => entry.site).filter(Boolean))].sort()) {
      const matches = entries.filter(entry => entry.site === site);
      const row = sites.insertRow();
      row.insertCell().textContent = site;
      row.insertCell().textContent = matches.filter(entry => entry.state === 'done').length + ' / ' + matches.length;
    }
    element('problems').hidden = !issues.length;
    element('problemText').textContent = issues.map(entry => entry.name + ' — ' + entry.error).join('\n');
    element('checklist').disabled = !job;
    element('prepare').disabled = !job || !expected.length;
  }

  element('vpg').addEventListener('change', async () => {
    try {
      const file = element('vpg').files[0];
      expected = file ? inventory(await file.text()) : [];
      element('inventory').textContent = expected.length ? expected.length + ' VPGs from Monde site pairs in the CSV.' : '';
      message('');
    } catch (error) {
      expected = [];
      message(error.message, true);
    }
    render(job);
  });

  element('prepare').onclick = () => {
    if (!job || !expected.length) return;
    const live = new Set(job.entries.map(entryKey));
    const listed = new Set(expected.map(entryKey));
    const missing = expected.filter(entry => !live.has(entryKey(entry)));
    const added = job.entries.filter(entry => !listed.has(entryKey(entry)));
    const differences = [...missing.map(entry => 'Only in CSV — ' + entry.name),
      ...added.map(entry => 'Only in live inventory — ' + entry.name)];
    message(differences.join('\n') || 'The CSV and live inventory match.', Boolean(differences.length));
  };

  async function refresh(show = false) {
    try {
      render(await requestStatus());
      if (show && !job) message('Start a download from Zerto Reporting.');
    } catch (error) {
      if (show) message(error.message, true);
    }
  }
  element('refresh').onclick = () => refresh(true);
  element('checklist').onclick = () => {
    if (!job) return;
    const contents = { month: job.month, entries: job.entries, unresolved: job.unresolved || [] };
    const url = URL.createObjectURL(new Blob([JSON.stringify(contents, null, 2)], { type: 'application/json' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = 'Monde-' + job.month + '-checklist.json';
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1500);
  };
  window.addEventListener('message', event => {
    if (event.source === window.parent && event.data?.type === 'MAU_APPEARANCE') {
      document.body.classList.toggle('dark', Boolean(event.data.dark || event.data.theme === 'dark'));
    }
  });
  refresh();
  setInterval(() => { if (!document.hidden) refresh(); }, 3000);
})(typeof window !== 'undefined' ? window : globalThis);
