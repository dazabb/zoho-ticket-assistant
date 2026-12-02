'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const vm = require('node:vm');
const draft = require('../library/workspace-draft');
const read = file => fs.readFileSync(path.join(__dirname,'..',file),'utf8');

function loadAutofill(document = { readyState:'complete', getElementById:() => null }, properties = {}) {
  const window = properties;
  const localStorage = { getItem: () => null };
  const context = vm.createContext({ window,document,localStorage,console,location:{origin:'https://example.com',protocol:'https:'} });
  for (const name of ['account-history','sandz-account-reference','sandz-ticket-intake','zoho-ui-autofill']) {
    vm.runInContext(read('library/'+name+'.js').replace('    buildZohoPayload,','    chooseTicketDestination,\n    buildZohoPayload,'),context);
  }
  return window.TicketAssistantZohoAutofill;
}

const base = [
  'Customer Company Name: BCDA',
  'Subject: Monitoring alert',
  'Description: First report',
  'Additional detail: replace this detail',
  'Ticket Category: Incident',
  'Issue Description: Timeout',
  'Channel: Email',
  'Ticket Source: CLIENT',
  "SE's that can handle this ticket: Engineer",
  'Viber Details/Zoho Comment on Ticket for initial troubleshooting:',
  'Subject: This internal note stays intact'
].join('\n');

test('saves draft changes through the normal payload builder and copies that payload', () => {
  const { buildZohoPayload:build } = loadAutofill();
  const initial = build(base);
  const result = draft.validateEdits(base, {
    Subject:'Revised alert', Description:'New finding\nMultiple hosts affected', Channel:'Web',
    'Support Level':'Level 2'
  },initial,build);
  assert.equal(result.error,undefined);
  assert.doesNotMatch(result.source,/replace this detail/);
  assert.match(result.source,/Subject: This internal note stays intact/);
  assert.match(result.source,/SE's that can handle this ticket: Engineer/);
  assert.equal(result.payload.fields.Channel,'Web');
  assert.equal(result.payload.fields['Support Level'],'Level 2');
  assert.equal(result.payload.fields.Description,'New finding\nMultiple hosts affected');
  assert.equal(draft.copyFields(result.payload).includes('Subject: Revised alert'),true);
  assert.equal(result.payload.fields['Serial Number'],'');
  assert.equal(initial.fields.Channel,'Email');
});

test('rejects conflicting account edits and supports leaving intake for Zoho review', () => {
  const { buildZohoPayload:build } = loadAutofill();
  const initial = build(base);
  const invalid = draft.validateEdits(base,{'Account Name':'East West Bank - Sandz'},initial,build);
  assert.match(invalid.error,/conflicts/i);
  const cleared = draft.validateEdits(base,{'Account Name':'','Ticket Source':''},initial,build);
  assert.deepEqual(cleared.payload.reviewFields,['Account Name','Ticket Source']);
  assert.doesNotMatch(draft.copyFields(cleared.payload),/^Account Name:/m);
});

class Element {
  constructor(tag) {
    this.tag = tag;
    this.children = [];
    this.events = {};
    this.attributes = {};
    this.isConnected = true;
  }
  append(...children) { this.children.push(...children); }
  get childElementCount() { return this.children.length; }
  setAttribute(key,value) { this.attributes[key] = value; }
  addEventListener(type,callback) { this.events[type] = callback; }
  querySelector(selector) {
    if (selector.includes(':checked')) return this.walk().find(e => e.type === 'radio' && e.checked);
    return undefined;
  }
  walk() { return [this,...this.children.flatMap(child => child.walk())]; }
  focus() { this.focused = true; }
  close() { this.events.close?.(); }
  remove() { this.isConnected = false; }
}

function reviewHarness() {
  let modal;
  const previous = new Element('button');
  const document = {
    readyState:'complete',
    getElementById: () => null,
    activeElement: previous,
    body: { append() {} },
    createElement(tag) {
      const element = new Element(tag);
      if (tag === 'dialog') element.showModal = () => { modal = element; };
      return element;
    }
  };
  const autofill = loadAutofill(document, { MAUSandzTicketIntake:{channels:['Email','Web'],sources:['CLIENT','AMTI'],levels:['Level 1.5','Level 2']} });
  return { ...autofill, previous, modal: () => modal };
}

test('new form review shows only relevant checks and cancel preserves the draft', async () => {
  const harness = reviewHarness();
  const payload = { fields:{ Subject:'Alert',Channel:'Web','Ticket Source':'' },reviewFields:['Ticket Source'] };
  const pending = harness.chooseTicketDestination([],payload);
  const modal = harness.modal();
  assert.ok(modal);
  assert.equal(modal.walk().some(e => /Found 0|existing ticket/i.test(e.textContent || '') && !e.hidden && e.tag === 'small'),false);
  assert.equal(modal.walk().filter(e => e.type === 'radio').length,1);
  assert.ok(modal.walk().filter(e => e.tag === 'select')[0].children.some(option => option.value === 'CLIENT'));
  modal.walk().find(e => e.textContent === 'Cancel').events.click();
  assert.equal(await pending,null);
  assert.equal(payload.fields['Ticket Source'],'');
  assert.equal(harness.previous.focused,true);
});

test('existing ticket review requires confirmation and returns the selected intake', async () => {
  const harness = reviewHarness();
  const payload = { fields:{ Subject:'Alert',Channel:'Email','Ticket Source':'' },reviewFields:['Ticket Source'] };
  const pending = harness.chooseTicketDestination([{tabId:17,ticketId:'123456',title:'Matching ticket'}],payload);
  const modal = harness.modal();
  const [fresh, edit] = modal.walk().filter(e => e.type === 'radio');
  fresh.checked = false;
  edit.checked = true;
  modal.walk().find(e => e.className === 'desk-review-destinations').events.change();
  const confirm = modal.walk().find(e => e.textContent === 'Fill edit form');
  assert.equal(confirm.disabled,true);
  const verify = modal.walk().find(e => e.type === 'checkbox');
  verify.checked = true;
  verify.events.change();
  assert.equal(confirm.disabled,false);
  modal.walk().find(e => e.tag === 'select' && e.children.some(child => child.value === 'CLIENT')).value = 'CLIENT';
  confirm.events.click();
  const result = await pending;
  assert.equal(result.confirmedEdit,true);
  assert.equal(result.editTabId,17);
  assert.equal(payload.fields['Ticket Source'],'CLIENT');
  assert.equal(harness.previous.focused,true);
});

test('the extension bridge receives the same saved draft that Copy Zoho fields uses', async () => {
  const { buildZohoPayload:build } = loadAutofill();
  const result = draft.validateEdits(base,{Subject:'Saved and reviewed alert',Channel:'Web'},build(base),build);
  const listeners = new Set();
  let sent;
  let committed;
  const handlers = {
    MAUZohoExtensionGuide:{requireReady:async () => {}},
    MAUWorkspaceZohoDraft:{
      editing:() => false,
      snapshot:() => ({source:result.source,payload:result.payload}),
      commitReview:(_,payload) => { committed=payload; return true; }
    },
    setTimeout,clearTimeout,addEventListener:(_,fn) => listeners.add(fn),removeEventListener:(_,fn) => listeners.delete(fn),
    showSnackbar() {}
  };
  handlers.postMessage = message => {
    const response = message.action === 'listOpenZohoEditTickets' ? {ok:true,tabs:[]} : {ok:true};
    if (message.action === 'prepareOrFocusZohoTab') sent=message.data;
    for (const receive of [...listeners]) receive({source:handlers,data:{
      type:'zta:bridge-response',requestId:message.requestId,ok:true,response
    }});
  };
  const autofill = loadAutofill(undefined,handlers);
  await autofill.openZohoTicket();
  assert.equal(sent.mode,'new');
  assert.equal(draft.copyFields(sent.payload),draft.copyFields(result.payload));
  assert.equal(sent.payload,committed);
});

function savedChatsHarness(backing, profileId) {
  const basic = () => ({
    value:'', textContent:'', dataset:{}, classList:{toggle(){},add(){},remove(){},contains(){return false;}},
    setAttribute(){}, append(){}, hidden:false
  });
  const chat = {
    ...basic(), innerHTML:'',
    querySelector() { return null; },
    querySelectorAll() { return []; },
    cloneNode() { return { innerHTML:this.innerHTML, querySelectorAll:() => [] }; }
  };
  const ids = new Map([['chat-messages',chat]]);
  const document = {
    getElementById(id) { if (id === 'savedChatList') return null; if (!ids.has(id)) ids.set(id,basic()); return ids.get(id); },
    createElement: () => basic(),
    querySelectorAll: () => []
  };
  const localStorage = {
    getItem: key => backing.get(key) || null,
    setItem: (key,value) => backing.set(key,value),
    removeItem: key => backing.delete(key)
  };
  const editor = { value:'', getValue() {return this.value;}, setValue(value) {this.value=value;} };
  const clipboard = [];
  const window = { editor,MAUWorkspaceDraft:draft,clearTimeout(){},setTimeout(){} };
  const context = vm.createContext({ window,document,localStorage,console,
    navigator:{clipboard:{writeText:async value => clipboard.push(value)}} });
  const hook = '  window.MAUClassificationCatalog =';
  vm.runInContext(read('library/init.js').replace(hook,
    '  globalThis.historyTest={state,initializeChatSessions,persistChatMessages,selectOutputMode,finishMessageEdit,messageText,copyResponseValue,detectInteractionMode,buildPrompt,normalizeAssistantOutput,STORAGE_KEYS,\n'+
    '    async runChat(text,generate){const messages=[]; ensureApiKeyForAiAction=()=>true; setLoading=value=>{state.isSending=value;};\n'+
    '      addMessage=(message,role,options)=>messages.push({message,role,mode:options?.mode});\n'+
    '      window.MAUUserGemini={generate}; document.getElementById("chat-input").value=text; await sendMessage(); return messages;}\n'+
    '  };\n'+hook),context);
  context.historyTest.state.activeProfileId = profileId;
  return { ...context.historyTest,chat,editor,clipboard };
}

test('legacy saved chats reload with all three modes and stay isolated by profile', () => {
  const backing = new Map();
  const old = savedChatsHarness(backing,'mauris-mananzan');
  const key = old.STORAGE_KEYS.sessions+'::mauris-mananzan';
  const conversation = [{role:'user',parts:[{text:'Old request'}]}];
  backing.set(key,JSON.stringify([{
    id:'old-session', name:'Old chat', workspace:base, chatMessages:'<div>Old ticket chat</div>',
    modeChats:{zoho:'<div>Old ticket chat</div>',email:'<div>Previous email</div>',qa:'<div>Previous follow-up</div>'},
    modeConversations:{zoho:conversation,email:[],qa:[]}
  }]));
  // The sidebar is unrelated to preserving stored data in this harness.
  old.initializeChatSessions();
  assert.equal(old.chat.innerHTML,'<div>Old ticket chat</div>');
  old.selectOutputMode('email');
  assert.equal(old.chat.innerHTML,'<div>Previous email</div>');
  old.chat.innerHTML='<div data-message-id="saved-id" data-edited-at="2026-12-02">Edited email</div>';
  old.persistChatMessages();
  const restored = savedChatsHarness(backing,'mauris-mananzan');
  restored.initializeChatSessions();
  restored.selectOutputMode('email');
  assert.match(restored.chat.innerHTML,/data-message-id="saved-id".*Edited email/);
  restored.selectOutputMode('qa');
  assert.match(restored.chat.innerHTML,/Previous follow-up/);
  restored.selectOutputMode('zoho');
  assert.match(restored.chat.innerHTML,/Old ticket chat/);
  assert.equal(restored.editor.value,base);
  const other = savedChatsHarness(backing,'jacob-labor');
  other.initializeChatSessions();
  assert.doesNotMatch(other.chat.innerHTML,/Old ticket chat|Edited email/);
});

test('message editing saves in place and leaves the later reply and ticket draft intact', async () => {
  const backing = new Map();
  const harness = savedChatsHarness(backing,'mauris-mananzan');
  harness.initializeChatSessions();
  harness.editor.value = base;
  harness.state.chatSessions[0].workspace = base;
  harness.state.chatSessions[0].draftMessageId = 'draft-message';
  const edit = { querySelector:() => ({value:'Corrected request'}), remove(){} };
  const bubble = { innerHTML:'Original request', querySelector:() => null, cloneNode() {
    return { textContent:this.innerHTML, querySelectorAll:() => [] };
  } };
  const message = {
    dataset:{messageId:'user-message'},
    querySelector(selector) { return selector === '.desk-message-editor' ? edit : selector === '.message-bubble' ? bubble : null; },
    classList:{ contains:role => role === 'user', remove(){}, toggle(){} },
    append(){}
  };
  Object.defineProperty(harness.chat,'innerHTML',{get() {
    return '<div class="message user" data-message-id="user-message">'+bubble.innerHTML+'</div><div class="message ai">Existing reply</div>';
  }});
  harness.finishMessageEdit(message,true);
  assert.equal(bubble.innerHTML,'Corrected request');
  assert.ok(message.dataset.editedAt);
  assert.equal(message.dataset.messageId,'user-message');
  assert.match(harness.state.chatSessions[0].modeChats.zoho,/Corrected request.*Existing reply/);
  assert.equal(harness.state.chatSessions[0].draftMessageId,'draft-message');
  assert.equal(harness.editor.value,base);
  assert.equal(await harness.copyResponseValue(harness.messageText(message)),true);
  assert.deepEqual(harness.clipboard,['Corrected request']);
});

test('ordinary chat is not treated as a ticket request, even with an existing draft', () => {
  const app = savedChatsHarness(new Map(),'mauris-mananzan');
  for (const prompt of ['Hello', 'Thank you!', 'Help me write a birthday card', 'I failed my exam', 'What is a bridge call?']) {
    assert.equal(app.detectInteractionMode(prompt,base,''),'chat',prompt);
    const outgoing = app.buildPrompt(prompt,'chat',{workspace:base});
    assert.match(outgoing,/Respond naturally/);
    assert.ok(outgoing.endsWith(prompt));
    assert.doesNotMatch(outgoing,/BCDA|Please paste the ticket details|incident details to process/i);
  }
  assert.equal(app.detectInteractionMode('How can I verify this alert?',base,''),'qa');
  assert.equal(app.normalizeAssistantOutput('Hi! How can I help?','chat'),'Hi! How can I help?');
});

test('explicit drafts, copied alerts and screenshots still route to Zoho drafting', () => {
  const app = savedChatsHarness(new Map(),'mauris-mananzan');
  assert.equal(app.detectInteractionMode('Can you draft a ticket for me?',base,''),'standard');
  assert.equal(app.detectInteractionMode('Create a Zoho ticket',base,''),'standard');
  assert.equal(app.detectInteractionMode('Subject: Meraki alert\nIssue Description: Network unreachable','',''),'standard');
  assert.equal(app.detectInteractionMode('Veeam backup failed on VM01','',''),'standard');
  assert.equal(app.detectInteractionMode('','','',true),'standard');
  assert.equal(app.detectInteractionMode('Can you explain this screenshot?','','',true),'chat' /* answered conversationally */);
  assert.doesNotMatch(app.buildPrompt('Draft a ticket','standard',{}),/Please paste the ticket details, email content/);
});

test('sending Hello reaches Gemini and preserves the existing ticket draft', async () => {
  const app = savedChatsHarness(new Map(),'mauris-mananzan');
  app.initializeChatSessions();
  app.editor.value = base;
  app.state.chatSessions[0].workspace = base;
  app.state.chatSessions[0].draftMessageId = 'existing-draft';
  let outgoing;
  const replies = await app.runChat('Hello',async request => {
    outgoing = request.messages.at(-1).text;
    return {text:'Hi! How can I help?'};
  });
  assert.match(outgoing,/Employee message:\nHello$/);
  assert.equal(replies.at(-1).message,'Hi! How can I help?');
  assert.equal(replies.at(-1).mode,'chat');
  assert.equal(app.state.chatSessions[0].draftMessageId,'existing-draft');
  assert.equal(app.editor.value,base);
});
