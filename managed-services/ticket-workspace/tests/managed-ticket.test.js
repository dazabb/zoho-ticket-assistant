'use strict';
const assert = require('node:assert/strict');
const { test } = require('node:test');
const { extract, makeSubject, payload } = require('../managed-ticket');

test('keeps the selected Mindpro ticket and company ahead of another store reply', () => {
  const subject = 'GABC_OXYGEN | Request for O2-BTQ SM City Mindpro : Hardware Provisioning (4CE9420T7B)';
  const draft = extract([
    'SaveCancel', subject, 'Reply All', '#113492',
    'Customer Company Name', 'GABC_OXYGEN', 'Account Name', 'Golden ABC, Incorporated',
    'Issue Description', 'Hardware Provisioning', 'Serial Number', '4CE9420T7B',
    'Please do the following for Oxygen SM City Mindpro',
    'Set up 1 set of POS', 'Serial #: 4CE9420T7B',
    'CURRENT STATE',
    'Please do the following for Oxygen SM City Cebu',
    'Serial #: 4CE146BJ62'
  ].join('\n'));
  assert.equal(draft.ticketNumber, '113492');
  assert.equal(draft.storeName, 'Oxygen SM City Mindpro');
  assert.equal(draft.accountName, 'Golden ABC, Incorporated');
  assert.equal(draft.serialNumber, '4CE9420T7B');
  const fields = payload(draft).fields;
  assert.equal(fields['Customer Company Name'], 'GABC_OXYGEN');
  assert.equal(fields['Issue Description'], 'Hardware Provisioning');
  assert.equal(fields.Subject, subject);
});

test('uses a selected title when the Cebu serial and issue fields are blank', () => {
  const subject = 'GABC_PENSHOPPE | Request for P-BTQ Robinsons Cebu : Hardware Provisioning (4CE237CG10) (Cancelled)';
  const draft = extract('Subject: '+subject+'\nIssue Description\nSerial Number\n-');
  assert.equal(draft.subject, subject);
  assert.equal(draft.company, 'GABC_PENSHOPPE');
  assert.equal(draft.issueDescription, 'Hardware Provisioning');
  assert.equal(draft.serialNumber, '4CE237CG10');
});

test('keeps the slow POS symptom and recognizes the inline serial', () => {
  const subject = 'GABC_OXGN Gaisano Grand Gingoog | X215 – Slow POS Opening on 2 POS Terminals SN # 4CE94121MS';
  const draft = extract('Subject: '+subject);
  assert.equal(draft.subject, subject);
  assert.equal(draft.company, 'GABC_OXYGEN');
  assert.equal(draft.issueDescription, 'X215 – Slow POS Opening on 2 POS Terminals');
  assert.equal(draft.serialNumber, '4CE94121MS');
  assert.equal(draft.ticketCategory, 'Incident');
});

test('generates the reference subject format from an original request', () => {
  const draft = extract([
    'Hi Team,', 'Please do the following for Oxygen SM City Mindpro:',
    'Set up 1 set of POS', 'Cable Management', 'Serial #: 4CE9420T7B'
  ].join('\n'));
  assert.equal(draft.company, 'GABC_OXYGEN');
  assert.equal(draft.issueDescription, 'Hardware Provisioning');
  assert.equal(draft.subject, 'GABC_OXYGEN | Request for O2-BTQ SM City Mindpro : Hardware Provisioning (4CE9420T7B)');
});

test('preserves a custom company name and multiline issue when composing a subject', () => {
  const draft = extract([
    'Custom Company Name: Example  Industries',
    'Branch Name: Cebu', 'Issue Description:', 'Replace the CPU', 'Retest the terminal',
    'Ticket Category: Request', 'Serial Number: PC06HZPS'
  ].join('\n'));
  assert.equal(draft.company, 'Example  Industries');
  assert.equal(draft.issueDescription, 'Replace the CPU\nRetest the terminal');
  assert.equal(draft.subject, 'Example Industries | Cebu : Replace the CPU (PC06HZPS)');
  const edited = { ...draft, company:'Example Cebu', issueDescription:'Check the replacement CPU' };
  assert.equal(payload(edited).fields.Subject, 'Example Cebu | Check the replacement CPU (PC06HZPS)');
});

test('keeps non-GABC titles, and replaces a corrected serial without losing the ticket annotation', () => {
  const subject = 'Certara | Asset Pullout – Dell Latitude (CER-90BYZH3) (Cancelled)';
  const draft = extract('Ticket Subject:\n'+subject+'\nCustomer Company Name:\nCertara');
  assert.equal(draft.subject, subject);
  assert.equal(draft.issueDescription, 'Asset Pullout – Dell Latitude');
  assert.equal(draft.serialNumber, 'CER-90BYZH3');
  assert.equal(makeSubject({...draft, serialNumber:'NEW12345'}, draft.subject, draft.serialNumber),
    'Certara | Asset Pullout – Dell Latitude (Cancelled) (NEW12345)');
});
