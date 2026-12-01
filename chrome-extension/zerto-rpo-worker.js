/* Coordinates the live Zerto RPO queue and tracks native Edge downloads. */
(() => {
  'use strict';
  const JOB_KEY = 'mauRpoLiveJob';
  const LEDGER_PREFIX = 'mauRpoCompleted:';
  const REPORT_TIMEOUT = 'The verified RPO report did not load within 45 seconds.';
  const origin = 'https://analytics.zerto.com';
  const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));
  const normalize = value => String(value ?? '').replace(/\s+/g, ' ').trim().toLowerCase();
  const errorText = error => String(error?.message || error).slice(0, 350);
  const folder = month => 'MAU/Monde-' + month + '-RPO';
  const storage = chrome.storage.local;
  let active;
  let starting = false;
  let writes = Promise.resolve();

  function serial(work) {
    const result = writes.then(work);
    writes = result.catch(() => {});
    return result;
  }

  function isRpo(url) {
    try {
      const parsed = new URL(url);
      return parsed.origin === origin && /^\/reports\/rpo\/?$/i.test(parsed.pathname);
    } catch {
      return false;
    }
  }

  function isMonthly(url) {
    try {
      const parsed = new URL(url);
      const path = '/reporting/monde-monthly.html';
      return (parsed.origin === 'https://dazabb.github.io' && parsed.pathname === '/zoho-ticket-assistant' + path) ||
        (['http://localhost:3000', 'http://127.0.0.1:3000'].includes(parsed.origin) && parsed.pathname === path) ||
        (parsed.protocol === 'file:' && parsed.pathname.endsWith(path));
    } catch {
      return false;
    }
  }

  const hasMonde = value => /\bmonde\b/i.test(value);
  const mondeSite = value => /^monde(?:[-_\s]|$)/i.test(value);
  const mondeOrganization = value => /^monde(?:\s+nissin(?:\s+(?:corporation|corp\.?))?)?$/i.test(value);
  function classify(rows) {
    const entries = new Map();
    const unresolved = new Map();
    const seen = new Set();
    for (const entry of rows) {
      if (seen.has(entry.id)) {
        entries.delete(entry.id);
        unresolved.set(entry.id, { name: entry.name, error: 'Zerto returned a duplicate VPG ID.' });
        continue;
      }
      seen.add(entry.id);
      const { name, source, site } = entry;
      const organization = entry.organization.trim();
      const sourceMonde = mondeSite(source);
      const recoveryMonde = mondeSite(site);
      const owned = mondeOrganization(organization) || (!organization && sourceMonde && recoveryMonde);
      if (owned && source && site) entries.set(entry.id, { ...entry, state: 'queued' });
      else if (owned || sourceMonde || recoveryMonde || (!organization && hasMonde(name))) {
        unresolved.set(entry.id, { name, error: 'Could not confirm Monde ownership and both replication sites.' });
      }
    }
    return {
      entries: [...entries.values()].sort((a, b) => a.site.localeCompare(b.site) || a.name.localeCompare(b.name)),
      unresolved: [...unresolved.values()]
    };
  }

  const safeName = value => value.replace(/[<>:"/\\|?*\u0000-\u001f]/g, '_').trim()
    .replace(/[. ]+$/, '').slice(0, 95) || 'VPG';
  function targetFile(job, entry) {
    return folder(job.month) + '/' + safeName(entry.name) + ' - ' + safeName(entry.id).slice(0, 45) + '.pdf';
  }

  function sameFolder(filename, month) {
    const parts = filename?.replace(/\\/g, '/').split('/');
    return parts?.slice(-3, -1).join('/').toLowerCase() === folder(month).toLowerCase();
  }

  const lookup = async id => id == null ? null : (await chrome.downloads.search({ id }))[0];
  function complete(download, month) {
    return download?.state === 'complete' && download.exists && download.fileSize > 0 &&
      download.mime === 'application/pdf' && sameFolder(download.filename, month);
  }

  async function save(job) { await storage.set({ [JOB_KEY]: job }); }
  async function setBadge(text) { await chrome.action.setBadgeText({ text }).catch(() => {}); }
  async function notify(run, state) {
    await chrome.tabs.sendMessage(run.tabId, { type: 'mauRpo:panel', state }).catch(() => {});
  }

  function view(job, phase, current = '', error = '') {
    if (!job) return { phase, current, error, running: phase === 'Discovering VPGs…' };
    const failed = job.entries.filter(entry => entry.state === 'error');
    return {
      phase, current, error,
      month: job.month,
      period: job.period,
      expected: job.entries.length,
      downloaded: job.entries.filter(entry => entry.state === 'done').length,
      failed: failed.map(entry => ({ name: entry.name, error: entry.error })),
      unresolved: job.unresolved,
      running: job.running,
      folder: folder(job.month)
    };
  }

  function ensure(run) {
    if (run.problem) throw Error(run.problem);
    if (run.stopped) throw Error('Stopped.');
  }

  async function reportTab(run) {
    const tab = await chrome.tabs.get(run.tabId).catch(() => null);
    if (!tab) throw Error('The Zerto tab closed.');
    if (!isRpo(tab.url)) {
      if (!tab.url?.startsWith(origin) || /sign.?in|login/i.test(new URL(tab.url).pathname)) {
        throw Error('Your Zerto session ended. Sign in again and click MAU.');
      }
      throw Error('Return to Zerto Reporting > RPO and click MAU.');
    }
    return tab;
  }

  async function installAdapter(tabId, world, file) {
    const [result] = await chrome.scripting.executeScript({
      target: { tabId }, world, files: [file]
    });
    if (!result?.documentId) throw Error('The Zerto report page is unavailable.');
    return result.documentId;
  }

  async function page(run, action, argument) {
    ensure(run);
    await reportTab(run);
    try {
      const [result] = await chrome.scripting.executeScript({
        target: { tabId: run.tabId, documentIds: [run.documentId] },
        world: 'MAIN',
        func: async (method, arg) => {
          try {
            return { value: await globalThis.__mauRpoPage[method](arg) };
          } catch (error) {
            return { error: String(error?.message || error) };
          }
        },
        args: [action, argument ?? null]
      });
      if (result?.result?.error) throw Error(result.result.error);
      if (!result?.result) throw Error('The Zerto report page is unavailable.');
      return result.result.value;
    } catch (error) {
      const current = await chrome.tabs.get(run.tabId).catch(() => null);
      if (current && !current.url?.startsWith(origin)) throw Error('Your Zerto session ended. Sign in again and click MAU.');
      if (/document|frame.*removed|No tab/i.test(error.message)) {
        run.problem = 'The Zerto page reloaded or closed. Click MAU to resume.';
        throw Error(run.problem);
      }
      throw error;
    }
  }

  async function reloadInventory(run, progress) {
    const previousDocument = run.documentId;
    await chrome.tabs.reload(run.tabId);
    const end = Date.now() + 45000;
    let problem;
    let entries;
    while (Date.now() < end) {
      ensure(run);
      const tab = await reportTab(run);
      try {
        if (tab.status === 'complete' && run.documentId === previousDocument) {
          const refreshedDocument = await installAdapter(run.tabId, 'MAIN', 'zerto-rpo-page.js');
          if (refreshedDocument !== previousDocument) {
            await installAdapter(run.tabId, 'ISOLATED', 'zerto-rpo-runner.js');
            run.documentId = refreshedDocument;
            await notify(run, progress);
          }
        }
        if (run.documentId !== previousDocument) {
          entries = await page(run, 'inventory');
          break;
        }
      } catch (error) {
        problem = error;
      }
      await sleep(500);
    }
    if (!entries) throw problem || Error('Zerto did not load its VPG inventory within 45 seconds.');
    return entries;
  }

  async function refreshInventory(run) {
    const period = await page(run, 'period');
    if (!period.month) throw Error('Select a complete calendar month in Zerto RPO, then click MAU.');

    // Zerto populates its VPG selector on app startup. Reload to pick up changes
    // even if this reporting tab has been open since the last monthly run.
    const entries = await reloadInventory(run, view(null, 'Discovering VPGs…'));
    if ((await page(run, 'period')).month !== period.month) await page(run, 'restore', period.month);
    return { period, entries };
  }

  async function waitForReport(run, entry) {
    const end = Date.now() + 45000;
    while (Date.now() < end) {
      const report = await page(run, 'report');
      if (report.id === entry.id && report.selected === entry.id) {
        if (report.period.month !== run.job.month) {
          await notify(run, view(run.job, 'Restoring reporting period…', entry.name));
          await page(run, 'restore', run.job.month);
          await notify(run, view(run.job, 'Loading report…', entry.name));
        } else if (report.ready && ['name', 'source', 'site'].every(key => normalize(report[key]) === normalize(entry[key]))) {
          return;
        }
      }
      await sleep(500);
    }
    throw Error(REPORT_TIMEOUT);
  }

  async function confirm(job, entry, download) {
    const key = LEDGER_PREFIX + job.month;
    const records = (await storage.get(key))[key] || {};
    records[entry.id] = { id: download.id, filename: download.filename };
    entry.state = 'done';
    delete entry.error;
    job.pending = null;
    await storage.set({ [key]: records, [JOB_KEY]: job });
  }

  function matchesMarker(pending, item) {
    const name = item.filename?.split(/[/\\]/).pop();
    return pending && name === pending.marker && item.url?.startsWith('blob:' + origin + '/') &&
      item.mime === 'application/pdf' && Date.parse(item.startTime) >= pending.started - 1000;
  }

  chrome.downloads.onDeterminingFilename.addListener((item, suggest) => {
    const job = active?.job;
    const pending = job?.pending;
    if (!matchesMarker(pending, item)) return;
    serial(async () => {
      const entry = job.entries.find(row => row.id === pending.entryId);
      if (job.pending !== pending || !entry) return suggest();
      pending.downloadId = item.id;
      await save(job);
      suggest({ filename: targetFile(job, entry), conflictAction: 'uniquify' });
    }).catch(() => suggest());
    return true;
  });

  async function downloadReport(run, entry) {
    const job = run.job;
    const pending = {
      marker: 'MAU-RPO-' + crypto.randomUUID() + '.pdf',
      entryId: entry.id,
      started: Date.now(),
      downloadId: null
    };
    entry.state = 'downloading';
    await serial(async () => { job.pending = pending; await save(job); });
    await notify(run, view(job, 'Downloading PDF…', entry.name));
    const blob = await page(run, 'exportPdf', { entry, month: job.month, marker: pending.marker });
    const end = Date.now() + 60000;
    while (Date.now() < end) {
      // Persist any completed file before honoring a stop request.
      const download = await lookup(pending.downloadId);
      if (download?.url === blob && complete(download, job.month)) {
        await serial(() => confirm(job, entry, download));
        return;
      }
      if (download?.state === 'interrupted') throw Error('Edge interrupted the PDF download.');
      if (download?.state === 'complete') throw Error('Edge completed the PDF outside the monthly folder.');
      if (run.stopped && !download) throw Error('Stopped.');
      await sleep(550);
    }
    if (pending.downloadId != null) await chrome.downloads.cancel(pending.downloadId).catch(() => {});
    throw Error('Edge did not complete the download. Check browser download settings.');
  }

  async function initialize(run, snapshot) {
    const { month, label } = snapshot.period;
    if (!month) throw Error('Select a complete calendar month in Zerto RPO, then click MAU.');
    const { entries, unresolved } = classify(snapshot.entries);
    const job = { month, period: label, entries, unresolved, running: true, pending: null };
    const key = LEDGER_PREFIX + month;
    const stored = await storage.get([JOB_KEY, key]);
    const previous = stored[JOB_KEY];
    if (previous?.month === month && previous.pending?.downloadId != null) {
      const entry = entries.find(item => item.id === previous.pending.entryId);
      const download = await lookup(previous.pending.downloadId);
      if (entry && complete(download, month)) await serial(() => confirm(job, entry, download));
      else if (download?.state === 'in_progress') await chrome.downloads.cancel(download.id).catch(() => {});
    }
    const records = stored[key] || {};
    await Promise.all(entries.map(async entry => {
      if (entry.state !== 'done' && complete(await lookup(records[entry.id]?.id), month)) entry.state = 'done';
    }));
    return job;
  }

  async function processEntry(run, entry) {
    const job = run.job;
    for (let attempt = 0; attempt < 2; attempt++) {
      ensure(run);
      const progress = view(job, attempt ? 'Retrying…' : 'Selecting VPG…', entry.name);
      await notify(run, progress);
      try {
        if (attempt && entry.error === REPORT_TIMEOUT) {
          // An October report kept showing the previous VPG after an in-page selection.
          // Reload the selected URL to make Zerto request the report again.
          await reloadInventory(run, progress);
        }
        await page(run, 'select', entry.id);
        await notify(run, view(job, 'Loading report…', entry.name));
        await waitForReport(run, entry);
        await downloadReport(run, entry);
        return;
      } catch (error) {
        entry.state = 'error';
        entry.error = errorText(error);
        await serial(async () => { job.pending = null; await save(job); });
        if (/session ended|Return to Zerto|tab closed/.test(entry.error)) run.problem = entry.error;
        ensure(run);
        if (!attempt) await sleep(450);
      }
    }
  }

  async function execute(run) {
    let error = '';
    let phase = 'Download incomplete';
    try {
      await notify(run, view(null, 'Discovering VPGs…'));
      const snapshot = await refreshInventory(run);
      ensure(run);
      run.job = await initialize(run, snapshot);
      await save(run.job);
      if (!run.job.entries.length) throw Error('No verified Monde VPGs found in the live Zerto inventory.');
      for (const entry of run.job.entries) {
        ensure(run);
        if (entry.state !== 'done') await processEntry(run, entry);
      }
      if (!run.job.unresolved.length && run.job.entries.every(entry => entry.state === 'done')) phase = 'Download complete';
    } catch (problem) {
      if (!run.stopped) error = errorText(problem);
      if (run.stopped) phase = 'Stopped';
    } finally {
      if (run.job) {
        run.job.running = false;
        await serial(() => save(run.job)).catch(() => {});
      }
      await notify(run, view(run.job, phase, '', error));
      await setBadge(phase === 'Download complete' ? 'OK' : '!');
      if (active === run) active = null;
    }
  }

  async function start(tab) {
    if (!isRpo(tab.url)) return false;
    if (starting || active) return true;
    starting = true;
    try {
      await installAdapter(tab.id, 'ISOLATED', 'zerto-rpo-runner.js');
      const documentId = await installAdapter(tab.id, 'MAIN', 'zerto-rpo-page.js');
      const run = { tabId: tab.id, documentId, job: null, stopped: false };
      active = run;
      await setBadge('RPO');
      void execute(run);
    } catch (error) {
      await notify({ tabId: tab.id }, view(null, 'Download incomplete', '', errorText(error)));
      await setBadge('!');
    } finally {
      starting = false;
    }
    return true;
  }
  globalThis.MauRpoStart = start;

  chrome.runtime.onMessage.addListener((message, sender, reply) => {
    const type = message?.type;
    if (type === 'mauRpo:status' && isMonthly(sender.url)) {
      storage.get(JOB_KEY).then(result => {
        const job = result[JOB_KEY];
        reply({ ok: true, job: job ? {
          month: job.month, running: active?.job?.month === job.month && active.job.running,
          unresolved: job.unresolved,
          entries: job.entries.map(({ name, source, site, state, error }) => ({ name, source, site, state, error }))
        } : null, version: chrome.runtime.getManifest().version });
      }).catch(error => reply({ ok: false, error: errorText(error) }));
      return true;
    }
    if (!isRpo(sender.url) || sender.frameId !== 0 || sender.tab?.id == null) return;
    if (type === 'mauRpo:ping') { reply({ active: active?.tabId === sender.tab.id }); return; }
    if (type === 'mauRpo:stop' && active?.tabId === sender.tab.id) {
      active.stopped = true;
      reply({ ok: true });
    }
    if (type === 'mauRpo:retry') {
      start(sender.tab).then(() => reply({ ok: true }));
      return true;
    }
  });

  chrome.tabs.onRemoved.addListener(id => {
    if (active?.tabId === id) active.problem = 'The Zerto tab closed. Open Reporting > RPO to resume.';
  });
})();
