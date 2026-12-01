/* Adapter for the controls Zerto renders on Reporting > RPO. Runs in the page world. */
(() => {
  'use strict';
  const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));
  const text = element => (element?.textContent || '').replace(/\s+/g, ' ').trim();
  const currentId = () => new URLSearchParams(location.search).get('id');
  const visible = element => Boolean(element?.getClientRects().length);
  const chart = () => document.querySelectorAll('.highcharts-container');

  function selector() {
    const inputs = document.querySelectorAll('input[id^="react-select-"][aria-autocomplete="list"]');
    for (const input of inputs) {
      const key = Object.keys(input).find(name => name.startsWith('__reactInternalInstance$') || name.startsWith('__reactFiber$'));
      for (let fiber = input[key]; fiber; fiber = fiber.return) {
        const props = fiber.memoizedProps;
        if (!props || !Object.hasOwn(props, 'menuIsOpen') ||
            !Array.isArray(props.options) || typeof props.selectOption !== 'function' ||
            typeof props.getValue !== 'function') continue;
        return props;
      }
    }
    throw Error('Zerto VPG selector is unavailable or its interface changed.');
  }

  function inventory() {
    const options = selector().options;
    if (!options.length || options.some(option => {
      const vpg = option.vpg;
      return typeof option.value !== 'string' || !option.value || option.value !== vpg?.identifier ||
        typeof vpg.name !== 'string' || !vpg.name.trim();
    })) throw Error('Zerto did not provide a complete VPG inventory with unique IDs.');
    return options.map(({ vpg }) => ({
      id: vpg.identifier,
      name: vpg.name,
      source: vpg.protectedSite?.name || '',
      site: vpg.recoverySite?.name || '',
      organization: vpg.zorgName || ''
    }));
  }

  function period() {
    const label = text(document.querySelector('.date-range-picker__selection'));
    const match = label.match(/^([A-Za-z]{3}) (\d{1,2}) (\d{4}) - ([A-Za-z]{3}) (\d{1,2}) (\d{4})$/);
    if (!match) return { label, month: '' };
    const [, first, start, year, last, end, endYear] = match;
    const month = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'].indexOf(first) + 1;
    if (!month || first !== last || year !== endYear || Number(start) !== 1 ||
        Number(end) !== new Date(Date.UTC(Number(year), month, 0)).getUTCDate()) return { label, month: '' };
    return { label, month: year + '-' + String(month).padStart(2, '0') };
  }

  function report() {
    const summary = Array.from(document.querySelectorAll('.executive__props'))
      .find(element => element.parentElement?.textContent.startsWith('In the selected '))?.parentElement?.parentElement;
    const values = summary?.querySelectorAll('.executive__props');
    const selected = selector().getValue()[0];
    return {
      period: period(),
      id: currentId(),
      selected: selected?.value,
      name: text(values?.[1]),
      source: text(values?.[2]),
      site: text(values?.[3]),
      ready: Boolean(summary && visible(summary) && chart().length >= 2)
    };
  }

  const normalize = value => String(value ?? '').replace(/\s+/g, ' ').trim().toLowerCase();
  function verified(view, entry, month) {
    return view.ready && view.id === entry.id && view.selected === entry.id && view.period.month === month &&
      ['name', 'source', 'site'].every(key => normalize(view[key]) === normalize(entry[key]));
  }

  function select(id) {
    const props = selector();
    const matches = props.options.filter(option => option.value === id);
    if (matches.length !== 1) throw Error('Zerto no longer has one selectable option for this VPG ID.');
    if (currentId() === id && props.getValue()[0]?.value === id) return;
    props.selectOption(matches[0]);
  }

  const calendar = () => document.querySelector('.date-range-selector .rdrCalendarWrapper');
  const headings = () => [...(calendar()?.querySelectorAll('.rdrMonthName') || [])];
  function calendarDay(heading, day) {
    return [...heading.closest('.rdrMonth').querySelectorAll('button.rdrDay:not(.rdrDayPassive):not(.rdrDayDisabled)')]
      .find(button => text(button.querySelector('.rdrDayNumber')) === String(day));
  }

  function selectDay(button) {
    const options = { bubbles: true, cancelable: true, button: 0 };
    button.dispatchEvent(new MouseEvent('mousedown', options));
    button.dispatchEvent(new MouseEvent('mouseup', options));
  }

  async function restore(month) {
    if (period().month === month) return;
    const [year, number] = month.split('-').map(Number);
    const first = new Date(Date.UTC(year, number - 1, 1));
    const headingText = first.toLocaleDateString('en-US', { month: 'short', year: 'numeric', timeZone: 'UTC' });
    const days = new Date(Date.UTC(year, number, 0)).getUTCDate();
    document.querySelector('.date-range-picker__selection')?.click();
    try {
      let heading;
      for (let step = 0; step < 120; step++) {
        await sleep(90);
        const months = headings();
        heading = months.find(item => text(item) === headingText);
        if (heading) break;
        const displayed = Date.parse(text(months[0]));
        if (!Number.isFinite(displayed)) break;
        const direction = displayed > first.getTime() ? '.rdrPprevButton' : '.rdrNextButton';
        const button = calendar()?.querySelector(direction);
        if (!button || button.disabled) break;
        button.click();
      }
      const start = heading && calendarDay(heading, 1);
      if (!start) throw Error('The selected reporting month is unavailable in the Zerto calendar.');
      selectDay(start);
      const endHeading = headings().find(item => text(item) === headingText);
      const end = endHeading && calendarDay(endHeading, days);
      const apply = document.querySelector('.date-range-selector__button--apply');
      if (!end || !apply) throw Error('The selected reporting month could not be restored.');
      selectDay(end);
      apply.click();
      await sleep(150);
      if (period().month !== month) throw Error('Zerto did not accept the original reporting period.');
    } finally {
      document.querySelector('.date-range-selector__button--cancel')?.click();
    }
  }

  async function exportPdf({ entry, month, marker }) {
    if (!verified(report(), entry, month)) throw Error('The loaded report or its date range changed.');
    const control = document.querySelector('.export__selectors .export-selector button');
    if (!visible(control) || control.disabled) throw Error('Zerto PDF export is unavailable.');
    control.click();
    const pdf = document.querySelector('li.export-selector[role="menuitem"] [id="PDF"]')?.closest('li');
    if (!pdf || pdf.getAttribute('aria-disabled') === 'true') throw Error('Zerto did not offer PDF export.');
    if (!verified(report(), entry, month)) throw Error('The loaded report or its date range changed.');

    // Zerto generates its PDF in the page and dispatches a click on a blob link.
    // Tag that link so the download manager can associate the file with this queue item.
    const create = URL.createObjectURL;
    const prototype = HTMLAnchorElement.prototype;
    const originalDispatch = Object.getOwnPropertyDescriptor(prototype, 'dispatchEvent');
    const dispatch = prototype.dispatchEvent;
    const click = prototype.click;
    const candidates = new Set();
    let url;
    let exportError;
    URL.createObjectURL = function (blob) {
      const result = create.call(this, blob);
      if (blob?.type === 'application/pdf' && blob.size > 0) candidates.add(result);
      return result;
    };
    function initiate(anchor, invoke) {
      if (anchor.download !== 'report.pdf' || !candidates.has(anchor.href)) return invoke();
      if (url || exportError) return;
      if (!verified(report(), entry, month)) {
        exportError = Error('The report changed while Zerto was generating the PDF.');
        return;
      }
      url = anchor.href;
      anchor.download = marker;
      try {
        return invoke();
      } finally {
        anchor.download = 'report.pdf';
      }
    }
    prototype.dispatchEvent = function (event) {
      return event.type === 'click' ? initiate(this, () => dispatch.call(this, event)) : dispatch.call(this, event);
    };
    prototype.click = function () { return initiate(this, () => click.call(this)); };
    try {
      pdf.click();
      for (let step = 0; step < 80 && !url && !exportError; step++) await sleep(200);
      if (exportError) throw exportError;
      if (!url) throw Error('Zerto did not generate a PDF within 16 seconds.');
      return url;
    } finally {
      URL.createObjectURL = create;
      prototype.click = click;
      if (originalDispatch) Object.defineProperty(prototype, 'dispatchEvent', originalDispatch);
      else delete prototype.dispatchEvent;
    }
  }

  globalThis.__mauRpoPage = {
    period,
    inventory,
    report,
    select,
    restore,
    exportPdf
  };
})();
