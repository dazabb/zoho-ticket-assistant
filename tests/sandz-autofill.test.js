'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const vm = require('node:vm');
const root = path.resolve(__dirname, '..');
const source = file => fs.readFileSync(path.join(root, file), 'utf8');

function workspace() {
  const localStorage = { getItem: () => null };
  const window = { localStorage };
  const document = { readyState: 'complete', getElementById: () => null };
  const context = vm.createContext({ window, document, localStorage, console });
  for (const filename of ['account-history', 'sandz-account-reference', 'sandz-ticket-intake', 'zoho-ui-autofill']) {
    vm.runInContext(source('library/'+filename+'.js'), context);
  }
  return window;
}

test('classifies the original requester through an AMTI forward and honors explicit intake fields', () => {
  const intake = workspace().MAUSandzTicketIntake;
  const forward = 'From: Agent <agent@amti.com.ph>\nSubject: FW: Request\n'+
    '---------- Forwarded message ---------\nFrom: Requester <client@example.com>\nTo: agent@amti.com.ph';
  let fields = intake.read(forward);
  assert.equal(fields.Channel, 'Email');
  assert.equal(fields['Ticket Source'], 'CLIENT');
  assert.equal(fields.Email, 'client@example.com');
  fields = intake.read('Channel\nWeb\nTicket Source: AMTI\n'+forward);
  assert.equal(fields.Channel, 'Web');
  assert.equal(fields['Ticket Source'], 'AMTI');
  const outlook = 'From: agent@amti.com.ph\nSubject: FW: VPN\n\nFrom: requester@sandz.com\nSent: January 1\nTo: support@example.com';
  assert.equal(intake.read(outlook)['Ticket Source'], 'SANDZ');
  assert.equal(intake.read('From: support@amti.com.ph')['Ticket Source'], 'AMTI');
  assert.equal(intake.read('From: support@sandz.com.example.org')['Ticket Source'], 'CLIENT');
  assert.equal(intake.read('From: a@sandz.com\nFrom: b@example.net')['Ticket Source'], '');
});

test('uses the screenshot intake surface and leaves conflicting or unclear channels open', () => {
  const { MAUSandzTicketIntake: intake } = workspace();
  assert.equal(intake.read('', '', 'Viber').Channel, 'Chat');
  assert.equal(intake.read('', 'Zerto Analytics Dashboard', 'Microsoft Teams').Channel, 'Chat');
  for (const product of ['Zerto Analytics', 'Atempo Tina', 'Veeam Backup & Replication']) {
    assert.equal(intake.read('', product+' Dashboard Alerts').Channel, 'Web');
  }
  assert.equal(intake.read('', 'Zerto Analytics Dashboard', 'Unknown').Channel, '');
  assert.equal(intake.read('', 'From: sender@example.com', 'Email')['Ticket Source'], 'CLIENT');
  assert.equal(intake.read('Ticket Properties\nChannel\nEmail\nChannel\nChat').Channel, '');
  assert.equal(intake.read('Email\nChannel\nWeb')['Account Name'], '');
  assert.equal(intake.read('Account Name\nContact Name\nEmployee')['Account Name'], '');
  assert.equal(intake.read('Ticket Properties\nReply All').Channel, '');
});

test('resolves account aliases, exposes genuine variants and rejects a different known customer', () => {
  const intake = workspace().MAUSandzTicketIntake;
  assert.equal(intake.resolveAccount('BCDA').value, 'BCDA - Sandz');
  assert.equal(intake.resolveAccount('EWB').value, 'East West Bank - Sandz');
  const doe = intake.resolveAccount('DOE');
  assert.equal(doe.value, '');
  assert.deepEqual(Array.from(doe.candidates), ['Department of Energy', 'DOE - Sandz']);
  assert.equal(intake.resolveAccount('DOE', 'DOE - Sandz').value, 'DOE - Sandz');
  assert.equal(intake.resolveAccount('BPI', 'BPI Tokyo Century (BPITC) - Sandz').value, '');
  assert.equal(intake.resolveAccount('BCDA', '', 'East West Bank - Sandz').value, 'BCDA - Sandz');
});

test('builds the form payload with a level default, distinct descriptions and review candidates', () => {
  const { TicketAssistantZohoAutofill: autofill, MAUSandzTicketIntake: intake } = workspace();
  const draft = [
    'Customer Company Name: Department of Energy', 'Subject: Review alert',
    'Description: Ticket body', 'Issue Description: Exact observed symptom', 'Channel: Web',
    'Contact Name: Customer Engineer', 'Email: engineer@example.com', 'Phone: 1234567'
  ].join('\n');
  const payload = autofill.buildZohoPayload(draft);
  assert.equal(payload.fields['Support Level'], 'Level 1.5');
  assert.equal(payload.fields['Account Name'], '');
  assert.equal(payload.fields['Contact Name'], 'Customer Engineer');
  assert.equal(payload.fields.Email, 'engineer@example.com');
  assert.equal(payload.fields.Phone, '1234567');
  assert.equal(payload.fields.Description, 'Ticket body');
  assert.equal(payload.fields['Issue Description'], 'Exact observed symptom');
  assert.equal(payload.fields.Channel, 'Web');
  assert.equal(payload.fields['Serial Number'], '');
  assert.ok(payload.reviewFields.includes('Ticket Source'));
  assert.equal(autofill.buildZohoPayload(draft+'\nSupport Level: L2').fields['Support Level'], 'Level 2');
  const fence = '\x60'.repeat(3);
  assert.match(intake.writeFields(fence+'\nSubject: test\n'+fence, { Channel: 'Chat' }),
    /Subject: test\nChannel: Chat\n/);

  const pasted = [
    'Navigation', 'Monitor failed to report', 'Reply All', '#12345', 'From: user@example.com', 'Ticket Properties',
    'Customer Company Name', 'BCDA', 'Ticket Category*', 'Incident', 'Channel', 'Email', 'Issue Description', 'Monitoring timeout'
  ].join('\n');
  const copied = autofill.buildZohoPayload(pasted);
  assert.equal(copied.fields.Subject, 'Monitor failed to report');
  assert.equal(copied.fields['Customer Company Name'], 'BCDA');
  assert.equal(copied.fields['Account Name'], 'BCDA - Sandz');
  assert.equal(copied.fields['Issue Description'], 'Monitoring timeout');
  assert.equal(copied.fields.Channel, 'Email');
  assert.equal(copied.fields['Ticket Source'], 'CLIENT');
});

function extensionHarness(contextOverrides, expose) {
  const content = source('chrome-extension/content.js');
  const start = content.slice(0, content.lastIndexOf('  installAssistantBridge();'));
  const context = vm.createContext({ setTimeout: fn => fn(), Event, console, ...contextOverrides });
  vm.runInContext(start + expose + '}());', context);
  return context;
}

test('requires a unique exact option and excludes Save and Submit controls', async () => {
  const window = { getComputedStyle: () => ({ opacity: '1' }) };
  const document = { querySelectorAll: () => [] };
  const context = extensionHarness({ window, document },
    'globalThis.selectExactDropdown = selectExactDropdown; globalThis.isFieldAction = isFieldAction;');
  const visible = { nodeType: 1, getBoundingClientRect: () => ({ width: 80, height: 24 }) };
  const button = { ...visible, form: {}, type: 'submit', getAttribute: () => null, innerText: 'Save' };
  button.closest = selector => selector.startsWith('button') ? button : null;
  assert.equal(context.isFieldAction(button), false);
  const select = {
    ...visible, tagName: 'SELECT', value: '',
    options: [{ value: '', textContent: 'Choose' }, { value: 'web', textContent: 'Web' }, { value: 'web-other', textContent: 'Web Portal' }],
    get selectedOptions() { return this.options.filter(option => option.value === this.value); },
    closest: () => null, getAttribute: () => null, dispatchEvent() {}
  };
  assert.equal((await context.selectExactDropdown(select, 'Web', 'Channel')).ok, true);
  assert.equal(select.value, 'web');
  select.value = '';
  select.options.push({ value: 'duplicate', textContent: 'Web' });
  assert.equal((await context.selectExactDropdown(select, 'Web', 'Channel')).ok, false);
  assert.equal(select.value, '');
});

test('fills new fields and limits writes on a confirmed edit form', async () => {
  const writes = [];
  let existing = true;
  const context = extensionHarness({
    window: {},
    location: { pathname: '/agent/amtiphilippines/sandz/tickets/edit/123' },
    writes, isExisting: () => existing
  }, [
    'panel = () => {}; setPanelStatus = () => {}; schedulePanelAutoClose = () => {};',
    'waitForTicketForm = async () => true; validateEditTab = () => ({ok:true});',
    'currentTicketMode = () => isExisting() ? "edit" : "new";',
    'isBlankIntakeField = label => label === "Ticket Source";',
    'snapshotProtectedField = () => ({value:""}); enforceSandzSerial = async () => {};',
    'fillLabel = async (label, value) => { writes.push([label,value]); return {ok:true}; };',
    'globalThis.run = runAutofill;'
  ].join('\n'));
  const fields = { 'Account Name': 'BCDA - Sandz', 'Contact Name': 'Engineer', Email: 'user@example.com', Status: 'Open',
    'Ticket Owner': 'Team', 'Support Level': 'Level 1.5', Channel: 'Web', 'Ticket Source': 'CLIENT', 'Issue Category': 'Hardware' };
  let payload = { source: 'Ticket Assistant', fields: { ...fields }, __mauEdit: { mode: 'edit' } };
  await context.run(payload);
  assert.deepEqual(writes.map(([label]) => label), ['Issue Category', 'Ticket Source']);
  writes.length = 0;
  payload.__mauEdit.overwriteIntake = true;
  payload.__mauEdit.supportLevelOverride = 'Level 2';
  await context.run(payload);
  assert.ok(writes.some(([label,value]) => label === 'Support Level' && value === 'Level 2'));
  assert.ok(writes.some(([label]) => label === 'Channel'));
  writes.length = 0;
  existing = false;
  await context.run({ source: 'Ticket Assistant', fields: { ...fields } });
  for (const label of Object.keys(fields)) assert.ok(writes.some(([written]) => written === label), label);
});
