/* Monde Nissin reporting — runs entirely in the local browser. */
(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const ORDER = ['MONDE-MAKATI', 'MONDE-AWS', 'MONDE-MK2', 'MONDE-MK2-2', 'MONDE-LenovoSTR'];
  const state = {vpgs:null, alerts:null, alertInvalidDates:[], fileNames:{}, images:{}, crops:[], cropEpoch:0, cropBusy:false, cropMessages:[], cropQueue:[], pasteCount:0, generated:false, subject:'', originalHtml:'', profileId:'guest'};
  const escapeHtml = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const localDate = () => {const d=new Date();return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`};
  // The RPO column is seconds. Keep sub-minute ranges concise, but format
  // longer readings in human units (e.g. 72 -> 1 minute and 12 seconds).
  function duration(seconds){
    if (!Number.isFinite(seconds) || seconds<0) return 'N/A';
    const total=Math.round(seconds), h=Math.floor(total/3600), m=Math.floor(total%3600/60), sec=total%60;
    const segments=[];
    if(h)segments.push(h+' hour'+(h===1?'':'s'));
    if(m)segments.push(m+' minute'+(m===1?'':'s'));
    if(sec || !segments.length)segments.push(sec+' second'+(sec===1?'':'s'));
    return segments.length===1?segments[0]:segments.length===2?segments.join(' and '):segments[0]+', '+segments[1]+' and '+segments[2];
  }
  function rpoRange(values, abbreviated){
    const nums=values.filter(Number.isFinite);
    if(!nums.length)return abbreviated?'N/A':'';
    const low=Math.min(...nums),high=Math.max(...nums);
    if(low===high)return abbreviated && high<60?`${high}s`:duration(high);
    if(high<60)return abbreviated?`${low}–${high}s`:`${low}-${high} seconds`;
    return `${duration(low)} to ${duration(high)}`;
  }
  // Profile ID arrives from the parent MAU frame. Never share recipients
  // across different picture profiles, including guest.
  function profileKey(){return 'mau.monde.recipients.v1::'+state.profileId;}
  function loadRecipients(){
    let data={};try{data=JSON.parse(localStorage.getItem(profileKey())||'{}')}catch(e){}
    $('recipientTo').value=typeof data.to==='string'?data.to:DEFAULT_TO;
    $('recipientCc').value=typeof data.cc==='string'?data.cc:DEFAULT_CC;
    $('recipientsStatus').textContent=state.profileId==='guest'?'Guest profile':'Saved for this profile';
  }
  function saveRecipients(){
    if(state.profileId==='guest'){toast('Select a named MAU profile to save recipients.');return;}
    const data={to:$('recipientTo').value.trim(),cc:$('recipientCc').value.trim()};
    try{localStorage.setItem(profileKey(),JSON.stringify(data));$('recipientsStatus').textContent='Saved';toast('Recipients saved.')}catch(e){toast('Could not save recipients in this browser.')}
  }
  const DEFAULT_TO='kristina.tumaub@mondenissin.com, godfree.rasonable@mondenissin.com';
  const DEFAULT_CC='kris.pabustan@mondenissin.com, duane.banzon@mondenissin.com, support_ph@sandz.com, baas_ph@sandz.com, carlos_ochoa@sandz.com, chris_ramos@sandz.com, khelly_gabriel@sandz.com';
  window.addEventListener('message',event=>{
    if(event.source!==window.parent||!event.data||event.data.type!=='MAU_PROFILE')return;
    const profile=String(event.data.profileId||'guest').replace(/[^a-z0-9_-]/gi,'').slice(0,80)||'guest';
    if(state.profileId!==profile){state.profileId=profile;loadRecipients();}
  });
  $('saveRecipients').addEventListener('click',saveRecipients);
  function copyText(text){
    if(navigator.clipboard?.writeText)return navigator.clipboard.writeText(text);
    const inp=document.createElement('textarea');inp.value=text;inp.style.position='fixed';inp.style.left='-9999px';document.body.appendChild(inp);inp.select();const ok=document.execCommand('copy');inp.remove();if(!ok)throw new Error('Copy failed');return Promise.resolve();
  }
  for(const [buttonId,fieldId,label] of [['copyTo','recipientTo','To'],['copyCc','recipientCc','Cc']]){
    $(buttonId).addEventListener('click',async()=>{try{await copyText($(fieldId).value);toast(label+' copied.')}catch(e){toast('Select and copy the '+label+' field.')}});
  }
  loadRecipients();

  $('reportDate').value = localDate();
  let toastTimeout;
  function toast(message){$('toast').textContent=message;$('toast').classList.add('visible');clearTimeout(toastTimeout);toastTimeout=setTimeout(()=>$('toast').classList.remove('visible'),4200)}
  function parseCsv(input){
    let text=String(input).replace(/^\uFEFF/,'');let result=[],row=[],part='',quoted=false;
    for(let i=0;i<text.length;i++){
      let c=text[i];
      if(quoted){if(c==='"'&&text[i+1]==='"'){part+='"';i++}else if(c==='"')quoted=false;else part+=c}
      else if(c==='"')quoted=true;
      else if(c===','){row.push(part);part=''}
      else if(c==='\r'||c==='\n'){if(c==='\r'&&text[i+1]==='\n')i++;row.push(part);result.push(row);row=[];part=''}
      else part+=c;
    }
    if(quoted)throw new Error('CSV has an unfinished quoted value.');
    if(part!==''||row.length){row.push(part);result.push(row)}
    return result.filter(r=>r.some(v=>String(v).trim()!==''));
  }
  const norm = value => String(value ?? '').toLowerCase().replace(/[^a-z0-9]/g,'');
  function parseTable(text, required){
    const rows=parseCsv(text);if(rows.length<2)throw new Error('CSV is empty or has no records.');
    const fields=rows[0].map(norm);
    for(const name of required){if(!fields.includes(norm(name)))throw new Error(`Missing column: ${name}. Please export the original CSV from Zerto.`)}
    return rows.slice(1).map(r=>Object.fromEntries(fields.map((h,i)=>[h,String(r[i] ?? '').trim()])));
  }
  const key = (row,name) => row[norm(name)] || '';
  const severity = s => /^(error|erroneous|red|critical|failed)$/i.test(s)?'red':/^(warned|warning|yellow|orange)$/i.test(s)?'yellow':/^(healthy|green|ok|normal)$/i.test(s)?'green':'unknown';
  function getVpgs(csv){
    return parseTable(csv,['Status','VPG Name','Protection Status','Recovery Site','Actual RPO']).map(row=>({
      name:key(row,'VPG Name'),site:key(row,'Recovery Site'),protectedSite:key(row,'Protected Site'),
      protection:key(row,'Protection Status'),rpo:(/^\s*\d+(?:\.\d+)?\s*$/.test(key(row,'Actual RPO').replace(/,/g,''))?Number(key(row,'Actual RPO').replace(/,/g,'')):NaN),rawRpo:key(row,'Actual RPO'),
      vms:key(row,'#VMs'),journal:Number(key(row,'Actual Journal History')),configuredJournal:Number(key(row,'Configured Journal History')),
      level:severity(key(row,'Status'))
    })).filter(r=>r.name);
  }
  // Zerto exports may use either MM/DD/YYYY (US settings) or DD/MM/YYYY
  // (e.g. Philippine/European regional settings). Detect the dominant format
  // using unequivocal dates across the entire file before interpreting dates
  // like 10/11/2026, which are ambiguous on their own.
  function alertDateOrder(rows){
    let dayFirst=0, monthFirst=0;
    for(const row of rows){
      const match=key(row,'Started').match(/^(\d{1,2})[\/-](\d{1,2})[\/-]\d{4}(?:\s|$)/);
      if(!match)continue;
      const first=+match[1],second=+match[2];
      if(first>12&&second<=12)dayFirst++;
      else if(second>12&&first<=12)monthFirst++;
    }
    // Backward compatible with older Zerto exports if every date is ambiguous.
    return dayFirst>monthFirst?'dmy':'mdy';
  }
  function validAlertDate(year,month,day,hour,minute,second){
    if(month<1||month>12||day<1||day>31||hour<0||hour>23||minute<0||minute>59||second<0||second>59)return NaN;
    const utc=Date.UTC(year,month-1,day,hour,minute,second);
    const date=new Date(utc);
    return date.getUTCFullYear()===year&&date.getUTCMonth()===month-1&&date.getUTCDate()===day?utc:NaN;
  }
  function alertTime(value,order='mdy'){
    const text=String(value??'').trim();
    // ISO 8601 timestamps with offsets retain their specified instant.
    if(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/.test(text)&&/(?:Z|[+-]\d{2}:?\d{2})$/i.test(text)){
      const stamp=Date.parse(text);
      return Number.isFinite(stamp)?stamp:NaN;
    }
    const slash=text.match(/^(\d{1,2})[\/-](\d{1,2})[\/-](\d{4})\s+(\d{1,2}):(\d{2})(?::(\d{2}))?\s*(AM|PM)?$/i);
    const iso=text.match(/^(\d{4})-(\d{1,2})-(\d{1,2})[ T](\d{1,2}):(\d{2})(?::(\d{2}))?\s*(AM|PM)?$/i);
    if(!slash&&!iso)return NaN;
    const parts=slash||iso;
    let hour=+parts[4];
    if(parts[7]){
      if(hour<1||hour>12)return NaN;
      hour=hour%12+(parts[7].toUpperCase()==='PM'?12:0);
    }
    const minute=+parts[5], second=+(parts[6]||0);
    if(iso)return validAlertDate(+parts[1],+parts[2],+parts[3],hour,minute,second);
    const year=+parts[3],first=+parts[1],secondPart=+parts[2];
    const primary=order==='dmy'?[secondPart,first]:[first,secondPart];
    const fallback=order==='dmy'?[first,secondPart]:[secondPart,first];
    let stamp=validAlertDate(year,primary[0],primary[1],hour,minute,second);
    // A mixed-format export can contain a few unambiguous dates from the
    // opposite locale. Keep those when their alternate interpretation is valid.
    if(!Number.isFinite(stamp))stamp=validAlertDate(year,fallback[0],fallback[1],hour,minute,second);
    return stamp;
  }
  function getAlerts(csv){
    const rows=parseTable(csv,['Status','Entity','Description','Site','Started']).filter(r=>key(r,'Description'));
    const dateOrder=alertDateOrder(rows);
    const alerts=rows.map((r,i)=>({
      level:severity(key(r,'Status')),entity:key(r,'Entity').toUpperCase(),
      description:key(r,'Description'),site:key(r,'Site'),id:key(r,'Alert ID'),
      started:key(r,'Started'),startedTime:alertTime(key(r,'Started'),dateOrder),sequence:i
    }));
    const invalid=alerts.filter(a=>a.entity==='VPG'&&!Number.isFinite(a.startedTime));
    const validVpg=alerts.some(a=>a.entity==='VPG'&&Number.isFinite(a.startedTime));
    if(invalid.length&&!validVpg)
      throw new Error('No VPG alert has a usable Started date. Expected DD/MM/YYYY, MM/DD/YYYY, or YYYY-MM-DD with a time.');
    // Retain all rows for investigation, but never use an undated VPG alarm
    // to claim it is the latest. Show an on-page warning for those rows.
    state.alertInvalidDates=invalid.map(a=>({id:a.id,started:a.started,site:a.site}));
    return alerts;
  }
  // Match the full VPG name against VPG Export.csv, not the alert ID: one alert ID
  // (such as VRA0039) can apply to multiple unrelated VPGs.
  function alertVpg(a){
    const desc=a.description.toLowerCase();
    const matches=(state.vpgs||[]).filter(v=>
      v.site.toLowerCase()===a.site.toLowerCase()&&desc.includes(v.name.toLowerCase()));
    matches.sort((x,y)=>y.name.length-x.name.length);
    return matches[0]||null;
  }
  // The VPG export contains the current status. A timestamp in Monitoring Alert
  // only tells us when an alarm started, not when it was resolved. Use a Red
  // alarm for a currently Red VPG even if a newer Yellow alarm also exists.
  // Select no more than one matching alarm of the SAME severity per VPG.
  function currentVpgAlerts(){
    return (state.vpgs||[]).filter(v=>v.level==='red'||v.level==='yellow').map(vpg=>{
      const matching=(state.alerts||[]).filter(a=>
        a.entity==='VPG'&&a.level===vpg.level&&Number.isFinite(a.startedTime)&&alertVpg(a)===vpg);
      matching.sort((a,b)=>b.startedTime-a.startedTime||b.sequence-a.sequence);
      const selected=matching[0]||null;
      return {
        site:vpg.site,vpgName:vpg.name,level:vpg.level,matched:!!selected,
        description:selected?.description||'',started:selected?.started||'',
        vpg,matchingAlert:selected
      };
    }).sort((a,b)=>{
      const ai=ORDER.indexOf(a.site),bi=ORDER.indexOf(b.site);
      return (ai<0?99:ai)-(bi<0?99:bi)||a.vpgName.localeCompare(b.vpgName);
    });
  }
  function conciseVpgName(a){
    const name=a.vpgName||'VPG not identified';
    return name.replace(/^\[[^\]]+\]\s*-?\s*/, '').trim()||name;
  }
  // Status and alerts have different meanings. "Erroneous" in VPG Export
  // represents the CURRENT VPG health; the alert "Started" timestamp marks
  // when that specific alarm was raised, not when its VPG returned to green.
  // Never downgrade a red VPG to yellow because a newer yellow alert exists.
  function vpgHealthTotals(){
    const all=state.vpgs||[];
    return {
      total:all.length,
      healthy:all.filter(v=>v.level==='green'),
      red:all.filter(v=>v.level==='red'),
      yellow:all.filter(v=>v.level==='yellow'),
      unknown:all.filter(v=>v.level==='unknown')
    };
  }
  function alertsForVpg(vpg){
    return (state.alerts||[]).filter(a=>a.entity==='VPG'&&alertVpg(a)===vpg);
  }
  function markDirty(){
    state.generated=false;state.subject='';$('reportSubject').innerHTML='<b>Subject:</b> —';$('reportPreview').innerHTML='';
    ['copySubject','copyReport','copyTable'].forEach(id=>$(id).disabled=true);
    $('reportHint').textContent='';$('reportCard').hidden=true;
  }
  function refresh(){
    markDirty();
    const complete=Array.isArray(state.vpgs)&&Array.isArray(state.alerts);
    $('generateBtn').disabled=!complete;
    $('results').classList.toggle('hidden', !state.vpgs);
    $('capturePanel').hidden=!state.vpgs;
    if(!state.vpgs){$('sourceStatus').className='info';$('sourceStatus').textContent='Upload both files.';return}
    const counts={total:state.vpgs.length,green:0,yellow:0,red:0,unknown:0};
    for(const row of state.vpgs)counts[row.level==='green'?'green':row.level==='yellow'?'yellow':row.level==='red'?'red':'unknown']++;
    $('countTotal').textContent=counts.total;$('countGreen').textContent=counts.green;$('countYellow').textContent=counts.yellow;$('countRed').textContent=counts.red;
    $('siteGrid').innerHTML=sites().map(site=>{
      const rows=state.vpgs.filter(r=>r.site===site),normal=rows.filter(r=>/^meeting sla$/i.test(r.protection)),numbers=normal.map(r=>r.rpo).filter(Number.isFinite);
      const range=numbers.length?rpoRange(numbers,true):'Not available';
      const exceptions=rows.filter(r=>!/^meeting sla$/i.test(r.protection));
      const errors=rows.filter(r=>r.level==='red').length,warns=rows.filter(r=>r.level==='yellow').length;
      return `<div class="site"><strong>${escapeHtml(site)}</strong><div class="site-rpo">${range}</div><div class="detail">${rows.length} VPGs · ${normal.length} meeting SLA</div>${(exceptions.length||errors||warns)?`<span class="flag">${[exceptions.length?exceptions.length+' SLA exception(s)':'',errors?errors+' Red Alert'+(errors===1?'':'s'):'',warns?warns+' Yellow Alert'+(warns===1?'':'s'):''].filter(Boolean).join(' · ')}</span>`:'<span class="detail" style="color:#16834e">All meeting SLA</span>'}</div>`;
    }).join('');
    refreshScreenshotInputs();
    renderCrops();
    renderAppliedImages();
    $('alertList').innerHTML=currentVpgAlerts().map(a=>alertItem(a)).join('')||'<div class="empty">No Red or Yellow VPGs in the imported VPG file.</div>';
    const others=(state.alerts||[]).filter(a=>a.entity!=='VPG');
    $('zvmAlerts').innerHTML=others.length?`<div class="mini"><b>Additional monitoring alerts (${others.length})</b> — review separately; these are not included in the VPG alert summary.</div>`+others.map(a=>alertItem(a)).join(''):'';
    const current=currentVpgAlerts();
    $('alertToggle').textContent=`Review VPG alerts — ${current.length} affected VPG${current.length===1?'':'s'}`;
    const warnings=[];
    if(!state.alerts)warnings.push('Monitoring Alert.csv is still needed.');
    if(state.alertInvalidDates.length)warnings.push(`${state.alertInvalidDates.length} VPG alert(s) have unrecognized Started dates and were excluded from latest-alert matching.`);
    if(counts.unknown)warnings.push(`${counts.unknown} VPG status value(s) were not recognized.`);
    // Missing descriptions are handled with neutral, source-grounded wording.
    // Do not put import/diagnostic language in the client-facing report.
    // The exports can be captured at different times. Warn without treating an
    // alert timestamp as proof that a VPG's current status changed.
    const unmatched=(state.alerts||[]).filter(a=>a.entity==='VPG'&&!alertVpg(a));
    if(unmatched.length)warnings.push(`${unmatched.length} VPG alert(s) could not be matched to the VPG export.`);
    if(state.vpgs.some(r=>Number.isFinite(r.rpo)&&r.rpo>60))warnings.push('Some Actual RPO values exceed 60 seconds.');
    if(others.length)warnings.push(`${others.length} additional ZVM alerts require separate review.`);
    $('sourceStatus').className='info '+(warnings.length?'warn':complete?'ok':'');
    $('sourceStatus').textContent=complete?(warnings.length?'Check alerts: '+warnings.join(' '):'Files ready.'):'Upload Monitoring Alert.csv.';
  }
  function sites(){return [...new Set((state.vpgs||[]).map(r=>r.site).filter(Boolean))].sort((a,b)=>{const ia=ORDER.indexOf(a),ib=ORDER.indexOf(b);return (ia<0?99:ia)-(ib<0?99:ib)||a.localeCompare(b)})}
  // The screenshot is optional evidence only. CSVs remain the authority
  // for all SLA states, RPO values and alert text. Images never leave the browser.
  const MAX_IMAGE_BYTES=25*1024*1024, MAX_IMAGE_PIXELS=40*1024*1024;
  async function imageCanvas(file){
    if(!['image/png','image/jpeg','image/webp'].includes(file.type))throw Error('Use PNG, JPEG or WebP screenshots.');
    if(file.size>MAX_IMAGE_BYTES)throw Error('Screenshot exceeds 25 MB. Use separate captures.');
    const url=URL.createObjectURL(file),img=new Image();
    try{img.src=url;await img.decode();if(img.naturalWidth*img.naturalHeight>MAX_IMAGE_PIXELS)throw Error('Screenshot is too large. Capture smaller sections.');const c=document.createElement('canvas');c.width=img.naturalWidth;c.height=img.naturalHeight;c.getContext('2d').drawImage(img,0,0);return c;}finally{URL.revokeObjectURL(url);}
  }
  function refreshScreenshotInputs(){
    $('screenshotInputs').innerHTML=sites().map((site,i)=>`<label class="screen-field">${escapeHtml(site)}<input aria-label="Screenshot for ${escapeHtml(site)}" type="file" data-site="${i}" accept="image/png,image/jpeg,image/webp" multiple></label>`).join('');
    $('screenshotInputs').querySelectorAll('input').forEach(input=>input.addEventListener('change',async()=>{
      const files=[...input.files],site=sites()[Number(input.dataset.site)],epoch=state.cropEpoch;if(!files.length||!site)return;
      try{const images=[];for(const f of files){const c=await imageCanvas(f);images.push({data:c.toDataURL('image/png'),count:null});}if(epoch!==state.cropEpoch)return;state.images[site]=images;markDirty();renderAppliedImages();toast(`${site} screenshot(s) added. Generate again to include them.`);}catch(err){toast(err.message);}finally{input.value='';}
    }));
  }
  function countReview(){
    const expected=Object.fromEntries(sites().map(site=>[site,state.vpgs.filter(v=>v.site===site).length]));
    const actual=Object.create(null),manual=new Set();
    for(const site of sites())for(const image of (state.images[site]||[])){if(image.count==null)manual.add(site);else actual[site]=(actual[site]||0)+image.count;}
    for(const g of state.crops)if(g.site)actual[g.site]=(actual[g.site]||0)+g.count;
    return {expected,actual,manual};
  }
  function renderCounts(){
    const {expected,actual,manual}=countReview();
    $('captureCounts').innerHTML=(state.crops.length||sites().some(site=>state.images[site]?.length))?'<div class="mini"><b>Applied + pending automatic crops vs. VPG CSV</b></div>'+Object.entries(expected).map(([site,n])=>{
      const count=actual[site]||0;return `<div><b>${escapeHtml(site)}</b>: ${count} / ${n} CSV rows${manual.has(site)?' — manual image(s) also attached; check coverage':count===n?' — count matches':count>n?' — possible overlapping captures':' — incomplete or not uploaded'}</div>`;
    }).join('')+'<div class="mini">Matching counts are not proof of unique rows. Review repeated/overlapping captures before applying.</div>':'';
    $('applyCrops').disabled=state.cropBusy||!state.crops.length||state.crops.some(g=>!sites().includes(g.site))||!$('confirmCrops').checked;
  }
  function renderCrops(){
    $('captureFiles').disabled=false;
    $('importAutoVpg').disabled=state.cropBusy;
    $('captureStatus').textContent=state.cropBusy?'Splitting screenshots…':state.cropMessages.join(' ')||(state.crops.length?`${state.crops.length} crop(s) ready for review.`:'No automatic crops yet.');
    $('captureReview').innerHTML=state.crops.map((g,i)=>`<div class="capture-item"><p><b>Crop ${i+1}</b> · ${g.count} row${g.count===1?'':'s'} · ${escapeHtml(g.file)}</p><label class="field-label" for="cropSite${i}">Recovery Site${g.site?' (detected)':' (choose manually)'}</label><select id="cropSite${i}" data-index="${i}"><option value="">Choose site</option>${sites().map(site=>`<option value="${escapeHtml(site)}"${site===g.site?' selected':''}>${escapeHtml(site)}</option>`).join('')}</select><img alt="Review screenshot crop ${i+1}" src="${g.data}"><div class="capture-actions"><button type="button" class="btn" data-view="${i}">View full crop</button><button type="button" class="btn" data-remove="${i}">Remove</button></div></div>`).join('');
    $('captureReview').querySelectorAll('select').forEach(el=>{el.disabled=state.cropBusy;el.addEventListener('change',()=>{state.crops[+el.dataset.index].site=el.value;$('confirmCrops').checked=false;renderCounts();});});
    $('captureReview').querySelectorAll('[data-remove]').forEach(el=>el.addEventListener('click',()=>{state.crops.splice(+el.dataset.remove,1);$('confirmCrops').checked=false;renderCrops();}));
    $('captureReview').querySelectorAll('[data-view]').forEach(el=>el.addEventListener('click',()=>viewImage(state.crops[+el.dataset.view].data)));
    renderCounts();
  }
  function viewImage(data){
    const d=document.createElement('dialog');d.style.cssText='max-width:95vw;width:95vw;max-height:92vh;overflow:auto;padding:12px;border:1px solid #aaa;border-radius:8px;background:white;color:#222';
    const close=document.createElement('button');close.className='btn';close.textContent='Close preview';close.addEventListener('click',()=>d.close());
    const img=new Image();img.src=data;img.alt='Full-resolution screenshot crop';img.style.cssText='display:block;max-width:none;width:auto;height:auto;margin-top:8px';d.append(close,img);document.body.appendChild(d);d.addEventListener('close',()=>d.remove());d.showModal();
  }
  function enqueueCaptures(files){
    if(!files.length)return;
    if(!state.vpgs){toast('Upload the VPG CSV before adding screenshots.');return;}
    state.cropQueue.push(...files);
    $('confirmCrops').checked=false;
    markDirty();
    if(!state.cropBusy)void processCaptures();
    else toast(`${files.length} screenshot(s) queued.`);
  }
  async function processCaptures(){
    const epoch=state.cropEpoch;state.cropBusy=true;renderCrops();
    try{
      while(epoch===state.cropEpoch&&state.cropQueue.length){
        const file=state.cropQueue.shift();
        try{
          const c=await imageCanvas(file);if(epoch!==state.cropEpoch)return;
          const result=window.MondeScreenshot.split(c,sites());if(epoch!==state.cropEpoch)return;
          const groups=result.groups.map(g=>({...g,site:sites().includes(g.site)?g.site:'',file:file.name}));state.crops.push(...groups);
          state.cropMessages.push(`${file.name}: ${result.rows} complete rows in ${groups.length} crop(s).${result.partial?' '+result.partial+' clipped/partial row boundary(s) skipped; capture these again.':''}`);
        }catch(err){if(epoch!==state.cropEpoch)return;state.cropMessages.push(`${file.name}: ${err.message}`);}
        await new Promise(resolve=>setTimeout(resolve,0));
      }
    }finally{if(epoch===state.cropEpoch){state.cropBusy=false;renderCrops();}}
  }
  // The extension is user-triggered in the Zerto tab. Import into this frame
  // only on explicit request; never send the CSV or screenshots to a server.
  function captureRequest(action,data={},timeout=7000){
    return new Promise((resolve,reject)=>{
      const id=crypto.randomUUID?crypto.randomUUID():`capture-${Date.now()}-${Math.random()}`,target=location.origin==='null'?'*':location.origin;
      const done=(err,value)=>{clearTimeout(timer);window.removeEventListener('message',onReply);err?reject(err):resolve(value);};
      const onReply=e=>{if(e.source!==window||e.origin!==location.origin||e.data?.type!=='mau:vpg-response'||e.data.id!==id)return;const r=e.data.response;r?.ok?done(null,r):done(Error(r?.error||'Capture extension unavailable.'));};
      const timer=setTimeout(()=>done(Error('No capture extension response. Install v1.6.3, reload the extension and refresh MAU.')),timeout);
      window.addEventListener('message',onReply);window.postMessage({type:'mau:vpg-request',id,action,...data},target);
    });
  }
  const autoStatus=message=>$('autoVpgStatus').textContent=message;
  function describeCapture(result){const m=result.meta;if(!m)return result.lastError||'No capture yet. Click the MAU extension icon in the Zerto VPG tab.';
    return `${m.status==='running'?'Capturing':m.status==='ready'?'Capture ready':m.status==='partial'?'Partial capture':'Capture failed'} · ${m.frames} frame(s), ${m.rows} observed rows. ${m.created?'Captured '+new Date(m.created).toLocaleString()+'. ':''}${[...(m.warnings||[]),m.error||'',result.lastError||''].filter(Boolean).join(' ')}`;}
  $('checkAutoVpg').addEventListener('click',async()=>{try{autoStatus('Checking extension…');autoStatus(describeCapture(await captureRequest('mauVpgCaptureStatus')));}catch(e){autoStatus(e.message);}});
  $('importAutoVpg').addEventListener('click',async()=>{
    if(!state.vpgs||state.cropBusy){toast('Upload the VPG CSV first and wait for current screenshot processing.');return;}
    if((state.crops.length||Object.values(state.images).some(a=>a.length))&&!window.confirm('Replace the current screenshot set with the automatically captured, CSV-matched rows? You can add manual screenshots afterward.'))return;
    const epoch=state.cropEpoch;state.cropBusy=true;renderCrops();$('importAutoVpg').disabled=true;
    try{
      autoStatus('Checking capture…');const result=await captureRequest('mauVpgCaptureStatus');const meta=result.meta;
      if(!meta||!['ready','partial'].includes(meta.status)||!meta.frames)throw Error(describeCapture(result));
      if(meta.frames>60)throw Error('Invalid capture frame count.');
      if(meta.created&&Date.now()-meta.created>4*3600000&&!window.confirm('This capture is more than four hours old. Use it only if it belongs to these CSV exports. Continue?'))throw Error('Import cancelled. Capture the current VPG table again.');
      const frames=[];for(let i=0;i<meta.frames;i++){if(epoch!==state.cropEpoch)return;autoStatus(`Importing captured frame ${i+1} of ${meta.frames}…`);frames.push((await captureRequest('mauVpgCaptureFrame',{captureId:meta.id,index:i},15000)).frame);}
      const data=await window.MondeAutoCapture.assemble(frames,state.vpgs);if(epoch!==state.cropEpoch)return;
      if(!data.matched)throw Error('No captured VPG names and recovery sites match this CSV. Capture the correct Monde table again.');
      state.images={};state.crops=data.crops;$('confirmCrops').checked=false;markDirty();renderAppliedImages();
      const missing=data.missing.length?` Missing ${data.missing.length}: ${data.missing.slice(0,12).map(v=>v.site+' / '+v.name).join('; ')}${data.missing.length>12?'…':''}.`:'';
      const summary=`Matched ${data.matched} / ${state.vpgs.length} unique CSV VPGs; ${data.duplicateCount} overlapping row(s) removed; ${data.unmatched.length} unmatched or incomplete observation(s) skipped.${missing}`;
      state.cropMessages=[summary,...(meta.warnings||[]),...(meta.error?[meta.error]:[])];autoStatus(summary+' Review the crops and confirm before generating.');
      // Keep the capture available for retry, until the next capture or explicit clear.
    }catch(e){autoStatus(e.message);toast(e.message);}
    finally{if(epoch===state.cropEpoch){state.cropBusy=false;renderCrops();if(state.cropQueue.length)void processCaptures();}$('importAutoVpg').disabled=false;}
  });
  $('captureFiles').addEventListener('change',()=>{
    const files=[...$('captureFiles').files];$('captureFiles').value='';enqueueCaptures(files);
  });
  const pasteZone=$('capturePaste');
  pasteZone.addEventListener('paste',event=>{
    event.preventDefault();
    const clipboard=event.clipboardData;
    if(!clipboard){toast('Clipboard unavailable. Copy an Edge screenshot or use the file picker.');return;}
    const images=Array.from(clipboard.items||[]).filter(item=>item.kind==='file'&&item.type.startsWith('image/')).map(item=>item.getAsFile()).filter(Boolean);
    const files=images.length?images:Array.from(clipboard.files||[]).filter(file=>file.type.startsWith('image/'));
    pasteZone.value='';
    if(!files.length){toast('No image found. Copy the screenshot itself, not its URL or filename.');return;}
    const named=files.map(file=>new File([file],`Pasted screenshot ${++state.pasteCount}.${file.type==='image/jpeg'?'jpg':file.type==='image/webp'?'webp':'png'}`,{type:file.type}));
    enqueueCaptures(named);
  });
  $('clearCrops').addEventListener('click',()=>{state.cropEpoch++;state.cropBusy=false;state.cropQueue=[];state.crops=[];state.cropMessages=[];$('confirmCrops').checked=false;renderCrops();});
  $('confirmCrops').addEventListener('change',renderCounts);
  function applyReviewedCrops(){
    if($('applyCrops').disabled)return false;
    const grouped={};for(const g of state.crops)(grouped[g.site]??=[]).push({data:g.data,count:g.count});
    for(const [site,images] of Object.entries(grouped))state.images[site]=[...(state.images[site]||[]),...images];
    state.crops=[];state.cropMessages=[];$('confirmCrops').checked=false;renderCrops();renderAppliedImages();markDirty();return true;
  }
  $('applyCrops').addEventListener('click',()=>{
    if(applyReviewedCrops())toast('Reviewed crops added. Generate report to include them.');
  });
  function renderAppliedImages(){
    renderCounts();
    $('appliedImages').innerHTML=sites().flatMap((site,siteIdx)=>(state.images[site]||[]).map((image,i)=>`<div class="capture-item"><p><b>${escapeHtml(site)}</b> · Image ${i+1}${image.count==null?'':' · '+image.count+' rows'}</p><img alt="${escapeHtml(site)} screenshot ${i+1}" src="${image.data}"><div class="capture-actions"><button type="button" class="btn" data-copy-image="${siteIdx}:${i}">Copy PNG</button><button type="button" class="btn" data-save-image="${siteIdx}:${i}">Download PNG</button><button type="button" class="btn" data-delete-image="${siteIdx}:${i}">Remove</button></div></div>`)).join('');
    function get(key){const [si,i]=key.split(':').map(Number);const site=sites()[si];return {site,i,image:state.images[site]?.[i]};}
    $('appliedImages').querySelectorAll('[data-copy-image]').forEach(el=>el.addEventListener('click',async()=>{
      const {image}=get(el.dataset.copyImage);try{if(!navigator.clipboard?.write||!window.ClipboardItem)throw Error();const blob=fetch(image.data).then(r=>r.blob());await navigator.clipboard.write([new ClipboardItem({'image/png':blob})]);toast('PNG copied. Paste it under the corresponding site Status in Zoho.');}catch(err){toast('Image clipboard unavailable. Use Download PNG instead.');}
    }));
    $('appliedImages').querySelectorAll('[data-save-image]').forEach(el=>el.addEventListener('click',()=>{const {site,i,image}=get(el.dataset.saveImage);const a=document.createElement('a');a.href=image.data;a.download=site.replace(/[^a-zA-Z0-9_-]/g,'_')+'-'+(i+1)+'.png';a.click();}));
    $('appliedImages').querySelectorAll('[data-delete-image]').forEach(el=>el.addEventListener('click',()=>{const {site,i}=get(el.dataset.deleteImage);state.images[site].splice(i,1);markDirty();renderAppliedImages();}));
  }
  function alertItem(a){
    const status=a.level==='red'?'Red':'Yellow';
    const description=a.description||fallbackAlertDetail(a);
    return `<div class="alert-item ${a.level}"><div class="alert-head"><span>${escapeHtml(status)} Alert · ${escapeHtml(a.site)} · ${escapeHtml(conciseVpgName(a))}</span></div><p>${escapeHtml(description)}</p></div>`;
  }
  async function handleFile(file,type){
    if(!file)return;
    if(!/\.csv$/i.test(file.name)&&file.type!=='text/csv'){toast('Please upload a CSV file.');return}
    try{
      const content=await file.text();
      if(type==='vpg'){
        const rows=getVpgs(content);if(!rows.length)throw new Error('No VPG rows were found.');
        state.vpgs=rows;state.fileNames.vpg=file.name;state.images={};state.crops=[];state.cropMessages=[];state.cropEpoch++;state.cropBusy=false;state.cropQueue=[];state.pasteCount=0;$('capturePaste').value='';$('captureFiles').value='';$('confirmCrops').checked=false;$('vpgFileLabel').textContent=`✓ ${file.name} · ${rows.length} VPGs`;$('vpgSymbol').textContent='✓';$('vpgDrop').classList.add('ready');
      }else{
        state.alerts=getAlerts(content);state.fileNames.alert=file.name;$('alertFileLabel').textContent=`✓ ${file.name} · ${state.alerts.length} alerts`;$('alertSymbol').textContent='✓';$('alertDrop').classList.add('ready');
      }
      refresh();toast(`${file.name} loaded successfully.${type==='alert'&&state.alertInvalidDates.length?' Check the warning for alerts with unrecognized dates.':''}`);
    }catch(err){toast(`Unable to import ${file.name}: ${err.message}`)}
  }
  for(const [id,area,type] of [['vpgInput','vpgDrop','vpg'],['alertInput','alertDrop','alert']]){
    $(id).addEventListener('change',e=>handleFile(e.target.files[0],type));
    const drop=$(area);
    ['dragenter','dragover'].forEach(event=>drop.addEventListener(event,e=>{e.preventDefault();drop.classList.add('drag')}));
    ['dragleave','drop'].forEach(event=>drop.addEventListener(event,e=>{e.preventDefault();drop.classList.remove('drag')}));
    drop.addEventListener('drop',e=>handleFile(e.dataTransfer.files[0],type));
  }
  $('reportDate').addEventListener('change',markDirty);
  // Keep protection SLA exceptions separate from the color of a VPG alert.
  // A VPG may have a current Yellow/Red alert *and* be out of SLA; both
  // facts are important, and must appear in the recovery-site Status line.
  function slaFlags(protection){
    const value=String(protection||'').trim().replace(/\s+/g,' ');
    return {
      history:/\bhistory\s+not\s+meeting\s+sla\b/i.test(value),
      rpo:/\brpo(?:\s+is)?\s+not\s+meeting\s+sla\b/i.test(value)
    };
  }
  function reportStatus(site){
    const rows=(state.vpgs||[]).filter(v=>v.site===site);
    const normal=rows.filter(r=>/^meeting\s+sla$/i.test(r.protection.trim()));
    const exception=rows.filter(r=>!/^meeting\s+sla$/i.test(r.protection.trim()));
    const nums=normal.map(r=>r.rpo).filter(Number.isFinite);
    const range=nums.length?rpoRange(nums,false):null;
    let text;
    if(normal.length){
      const prefix=!exception.length?'VPGs are':normal.length>exception.length?'Most VPGs are':'Some VPGs are';
      text=`${prefix} meeting SLA${range?' with Actual RPO of approximately '+escapeHtml(range):''}.`;
    }else{
      text='No VPGs are currently listed as meeting SLA in the export.';
    }
    const history=rows.filter(r=>slaFlags(r.protection).history).length;
    const rpo=rows.filter(r=>slaFlags(r.protection).rpo).length;
    if(history)text+=` ${history} VPG${history===1?' is':'s are'} showing <b>History Not Meeting SLA</b>.`;
    if(rpo)text+=` ${rpo} VPG${rpo===1?' is':'s are'} showing <b>RPO Not Meeting SLA</b>.`;
    const currentRed=rows.filter(v=>v.level==='red');
    const currentYellow=rows.filter(v=>v.level==='yellow');
    if(currentRed.length)text+=` ${currentRed.length} VPG${currentRed.length===1?' has a Red Alert':'s have Red Alerts'}.`;
    if(currentYellow.length)text+=` ${currentYellow.length} VPG${currentYellow.length===1?' has a Yellow Alert':'s have Yellow Alerts'}.`;
    // Retain any OTHER unrecognized protection states without pretending they
    // are healthy. Do not duplicate the named History/RPO exceptions.
    for(const row of exception.filter(v=>v.level!=='red'&&v.level!=='yellow'&&!slaFlags(v.protection).history&&!slaFlags(v.protection).rpo)){
      const rpo=Number.isFinite(row.rpo)?` (Actual RPO ${duration(row.rpo)})`:row.rawRpo?` (Actual RPO ${escapeHtml(row.rawRpo)})`:'';
      text+=` ${escapeHtml(row.name)}: ${escapeHtml(row.protection)}${rpo}.`;
    }
    return text;
  }

  // When the current VPG condition has no same-severity alert description,
  // use only the protection state that the VPG export actually provides.
  // Never paste internal file names, parser warnings, or unsupported causes
  // into a formal client email.
  function fallbackAlertDetail(alert){
    const stateText=String(alert.vpg?.protection||'').trim();
    const name=alert.vpgName;
    if(stateText && !/^meeting sla$/i.test(stateText)){
      const rpo=Number.isFinite(alert.vpg?.rpo)?` (Actual RPO ${duration(alert.vpg.rpo)})`:'';
      return `${name}: ${stateText}${rpo}.`;
    }
    return `${name}.`;
  }
  function alertSummaryIssue(alert){
    if(alert.matched)return shortIssue(alert.description);
    const protection=String(alert.vpg?.protection||'').trim();
    if(/^history not meeting sla$/i.test(protection))return 'history not meeting SLA';
    if(protection && !/^meeting sla$/i.test(protection))return protection;
    return ''; // The exported VPG status is known, but no cause is confirmed.
  }
  function shortIssue(description){
    if(/reached its configured limit/i.test(description))return 'journal limit reached';
    if(/journal history is less than 75%/i.test(description))return 'journal history below 75%';
    if(/exceeds configured RPO/i.test(description))return 'RPO not meeting SLA';
    return 'alert reported';
  }
  function reportHtml(){
    let html='<p>Hi Team, Good day.</p><p>Please see below the current status of the Zerto Virtual Machines (VMs) and Virtual Protection Groups (VPGs) for protection.</p>';
    const alerts=currentVpgAlerts();
    for(const site of sites()){
      html+=`<div class="site-block"><p><b>Recovery Site: ${escapeHtml(site)}</b></p><p><b>Status:</b> ${reportStatus(site)}</p>`;
      for(const shot of (state.images[site]||[]))html+=`<p style="margin:8px 0"><img class="report-image" alt="VPG status for ${escapeHtml(site)}" src="${shot.data}" style="display:block;width:100%;max-width:100%;height:auto"></p>`;
      const siteAlerts=alerts.filter(a=>a.site===site);
      if(!siteAlerts.length){html+='<p>Alerts: None</p>'}
      else{
        // Show one color heading per recovery site, followed by a separate
        // line for each affected VPG. Never repeat 'Yellow Alert:' for each VPG.
        for(const level of ['red','yellow']){
          const group=siteAlerts.filter(v=>v.level===level);
          if(!group.length)continue;
          const status=level==='red'?'Red':'Yellow';
          html+=`<p class="alert-line" style="margin:7px 0 5px"><b>${status} Alert:</b></p>`;
          for(const a of group){
            const detail=a.matched?a.description:fallbackAlertDetail(a);
            html+=`<p style="margin:2px 0 5px 14px">${escapeHtml(detail)}</p>`;
          }
        }
      }
      html+='</div>';
    }
    const red=alerts.filter(a=>a.level==='red');
    const yellow=alerts.filter(a=>a.level==='yellow');
    html+=`<p><b>Alert Summary:</b> ${red.length} Red Alert${red.length===1?'':'s'}, ${yellow.length} Yellow Alert${yellow.length===1?'':'s'}.</p>`;
    if(red.length)html+=`<p><b>Red Alert:</b> ${escapeHtml(red.map(a=>`${a.site}: ${conciseVpgName(a)}${alertSummaryIssue(a)?` (${alertSummaryIssue(a)})`:''}`).join('; '))}</p>`;
    if(yellow.length)html+=`<p><b>Yellow Alert:</b> ${escapeHtml(yellow.map(a=>`${a.site}: ${conciseVpgName(a)}${alertSummaryIssue(a)?` (${alertSummaryIssue(a)})`:''}`).join('; '))}</p>`;
    html+='<p><i>Legend – Zerto Alert Indicators</i></p>';
    html+='<table border="1" cellpadding="6" cellspacing="0" style="border-collapse:collapse;width:100%;max-width:570px;border:1px solid #444;font-family:Arial,sans-serif;font-size:12px;background:#fff;color:#222"><thead><tr><th style="border:1px solid #444;text-align:left;padding:6px">Indicator</th><th style="border:1px solid #444;text-align:left;padding:6px">Status Description</th></tr></thead><tbody><tr><td style="border:1px solid #444;padding:6px">🟢 Green</td><td style="border:1px solid #444;padding:6px">Healthy status</td></tr><tr><td style="border:1px solid #444;padding:6px">🟡 Yellow/Orange</td><td style="border:1px solid #444;padding:6px">Warning alert reported</td></tr><tr><td style="border:1px solid #444;padding:6px">🔴 Red</td><td style="border:1px solid #444;padding:6px">Error alert reported</td></tr></tbody></table>';
    html+='<p style="margin-top:16px">For questions or further clarifications regarding this report, please feel free to respond to this email.</p>';
    return html;
  }
  $('generateBtn').addEventListener('click',()=>{
    if(!state.vpgs||!state.alerts){toast('Please upload both Zerto CSV exports.');return}
    const date=$('reportDate').value;
    if(!/^\d{4}-\d{2}-\d{2}$/.test(date)){toast('Please enter the report date.');return}
    if(state.cropBusy||state.cropQueue.length){toast('Wait for screenshot processing to finish before generating.');return;}
    if(state.crops.length&&!applyReviewedCrops()){
      toast('Review the pending screenshot crops, choose their sites and check the confirmation before generating.');
      $('capturePanel').scrollIntoView({behavior:'smooth',block:'start'});return;
    }
    const [yyyy,mm,dd]=date.split('-');
    state.subject=`SANDZ-MSDCO-Monde Nissin-MS-VM Status ${mm}/${dd}/${yyyy}`;
    $('reportSubject').innerHTML=`<b>Subject:</b> ${escapeHtml(state.subject)}`;
    $('reportPreview').innerHTML=reportHtml();
    $('reportPreview').contentEditable='true';$('reportPreview').setAttribute('aria-label','Editable daily report email content');
    const imageCount=$('reportPreview').querySelectorAll('img.report-image').length;
    $('reportHint').textContent=imageCount?`${imageCount} inline screenshot(s) included. Copy full email + images, then paste normally in Zoho (Ctrl+V). Check the pasted images before sending.`:'No screenshots included. You can still add screenshots and generate again.';$('reportCard').hidden=false;
    state.generated=true;['copySubject','copyReport','copyTable'].forEach(id=>$(id).disabled=false);
    $('reportCard').scrollIntoView({behavior:'smooth',block:'start'});
    toast(`Report ready${imageCount?' with '+imageCount+' inline screenshot(s)':''}.`);
  });
  async function copySubjectOnly(){
    const text=state.subject;
    try{await navigator.clipboard.writeText(text);return true}catch(e){
      const input=document.createElement('textarea');input.value=text;
      input.style.position='fixed';input.style.left='-9999px';document.body.appendChild(input);
      input.select();let ok=false;try{ok=document.execCommand('copy')}catch(err){}input.remove();return ok;
    }
  }
  // A plain-text fallback is intentionally NOT used for the email. It would silently
  // turn the three-column/row HTML legend into text when pasted into Zoho Desk.
  // Try HTML clipboard first, then browser rich-selection copy (supports tables).
  async function copyFormattedContent(node){
    const clone=node.cloneNode(true);
    const originals=node.querySelectorAll('img.report-image');
    for(const [i,img] of Array.from(clone.querySelectorAll('img.report-image')).entries()){
      // The PNG is self-contained (not an object URL or remote link). Keep an
      // explicit email-friendly width for editors that discard percentage CSS.
      const original=originals[i];
      if(original?.naturalWidth)img.setAttribute('width',String(Math.min(original.naturalWidth,1000)));
      img.style.cssText='display:block;max-width:100%;height:auto';
    }
    const content=node.tagName==='TABLE'?clone.outerHTML:clone.innerHTML;
    const html=`<html><body><div style="font-family:Arial,Helvetica,sans-serif;font-size:13px;color:#202124;background:#fff">${content}</div></body></html>`;
    const plain=node.innerText;
    if(navigator.clipboard?.write&&window.ClipboardItem){
      try{
        await navigator.clipboard.write([new ClipboardItem({
          'text/html':new Blob([html],{type:'text/html'}),
          'text/plain':new Blob([plain],{type:'text/plain'})
        })]);
        return true;
      }catch(err){/* Use the rich-selection fallback below. */}
    }
    return selectAndCopy(node);
  }
  function selectAndCopy(node){
    const selection=window.getSelection();
    const saved=[];
    for(let i=0;selection&&i<selection.rangeCount;i++)saved.push(selection.getRangeAt(i).cloneRange());
    const range=document.createRange();
    if(node.tagName==='TABLE')range.selectNode(node);else range.selectNodeContents(node);
    node.focus({preventScroll:true});selection.removeAllRanges();selection.addRange(range);
    let ok=false;
    try{ok=document.execCommand('copy')}catch(err){}
    if(ok){selection.removeAllRanges();for(const old of saved)selection.addRange(old)}
    // On failure leave the formatted report selected: user can press Ctrl+C.
    return ok;
  }
  $('copySubject').addEventListener('click',async()=>{
    if(state.generated)toast(await copySubjectOnly()?'Subject copied.':'Select the subject and press Ctrl+C.');
  });
  $('copyReport').addEventListener('click',async()=>{
    if(!state.generated)return;
    const preview=$('reportPreview'),count=preview.querySelectorAll('img.report-image').length;
    const copied=await copyFormattedContent(preview);
    toast(copied?`Full formatted email copied${count?' with '+count+' inline screenshot(s)':''}. Paste normally in Zoho and check images.`:'Email selected. Press Ctrl+C, then paste into Zoho Desk.');
  });
  $('copyTable').addEventListener('click',async()=>{
    if(!state.generated)return;
    const table=$('reportPreview').querySelector('table');
    if(!table){toast('No legend table found.');return;}
    toast(await copyFormattedContent(table)?'Table copied. Paste it into Zoho Desk.':'Table selected. Press Ctrl+C, then paste into Zoho Desk.');
  });
})();
