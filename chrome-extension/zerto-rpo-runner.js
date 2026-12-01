/* The progress panel lives in the isolated extension world. */
(() => {
  'use strict';
  if (globalThis.__mauRpoRunner) return;
  globalThis.__mauRpoRunner = true;
  let panel;
  let timer;
  let state;

  function button(label, onClick) {
    const element = document.createElement('button');
    element.type = 'button';
    element.textContent = label;
    element.style.cssText = 'padding:7px 12px;cursor:pointer;color:#172536;background:#fff;border:1px solid #a9b8cb;border-radius:5px;';
    element.onclick = onClick;
    return element;
  }

  function line(text) {
    const element = document.createElement('p');
    element.style.cssText = 'margin:8px 0;overflow-wrap:anywhere;';
    element.textContent = text;
    return element;
  }

  function keepConnected(running) {
    if (running && !timer) {
      timer = setInterval(async () => {
        if (!state?.running) return;
        const reply = await chrome.runtime.sendMessage({ type: 'mauRpo:ping' }).catch(() => null);
        if (!reply?.active && state?.running) render({ ...state, running: false, phase: 'Interrupted. Click MAU to resume.' });
      }, 5000);
    } else if (!running && timer) {
      clearInterval(timer);
      timer = null;
    }
  }

  function render(next) {
    state = next;
    if (!panel?.isConnected) {
      document.getElementById('mau-rpo-progress')?.remove();
      panel = document.createElement('section');
      panel.id = 'mau-rpo-progress';
      panel.setAttribute('aria-label', 'Monde RPO downloads');
      panel.style.cssText = 'position:fixed;z-index:2147483647;right:20px;bottom:20px;width:min(335px,calc(100vw - 40px));box-sizing:border-box;background:#fff;color:#172536;padding:16px;border:1px solid #a9b8cb;border-radius:10px;box-shadow:0 6px 25px #0003;font:14px Segoe UI,sans-serif;';
      document.body.append(panel);
    }

    const title = document.createElement('strong');
    title.textContent = 'Monde RPO downloads';
    const status = line(next.current ? next.phase + ' ' + next.current : next.phase);
    status.setAttribute('role', 'status');
    const children = [title];
    if (next.period) children.push(line(next.period));
    if (next.expected != null) {
      const count = line('Downloaded ' + next.downloaded + ' / ' + next.expected + ' · Failed ' + next.failed.length);
      children.push(count);
      const progress = document.createElement('progress');
      progress.style.width = '100%';
      progress.max = Math.max(1, next.expected);
      progress.value = next.downloaded;
      children.push(progress);
    }
    children.push(status);
    if (next.error) children.push(line(next.error));

    const problems = [...(next.failed || []), ...(next.unresolved || [])];
    if (problems.length) {
      const details = document.createElement('details');
      details.open = panel.querySelector('details')?.open || false;
      const heading = document.createElement('summary');
      heading.textContent = problems.length + ' failed or unresolved';
      details.append(heading);
      const list = document.createElement('ul');
      list.style.cssText = 'max-height:130px;overflow:auto;padding-left:19px;';
      for (const problem of problems) {
        const item = document.createElement('li');
        item.textContent = problem.name + ' — ' + problem.error;
        list.append(item);
      }
      details.append(list);
      children.push(details);
    }

    if (!next.running && next.folder) children.push(line('Downloads/' + next.folder));
    const controls = document.createElement('div');
    controls.style.cssText = 'display:flex;gap:8px;margin-top:12px;';
    if (next.running) {
      const stop = button('Stop', () => {
        stop.disabled = true;
        status.textContent = 'Stopping…';
        chrome.runtime.sendMessage({ type: 'mauRpo:stop' }).catch(() => {});
      });
      controls.append(stop);
    } else {
      if (next.expected != null && (next.downloaded < next.expected || next.unresolved.length)) {
        controls.append(button(next.failed.length ? 'Retry Failed' : 'Resume', () => {
          chrome.runtime.sendMessage({ type: 'mauRpo:retry' }).catch(() => {});
        }));
      }
      controls.append(button('Close', () => panel.remove()));
    }
    children.push(controls);
    panel.replaceChildren(...children);
    keepConnected(next.running);
  }

  chrome.runtime.onMessage.addListener((message, sender, reply) => {
    if (message?.type === 'mauRpo:panel' && sender.id === chrome.runtime.id) {
      render(message.state);
      reply({ ok: true });
    }
  });
})();
