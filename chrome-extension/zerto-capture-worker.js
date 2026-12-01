/* User-triggered, tab-only capture; transient session storage, no network. */
(() => {
  const PREFIX='mauVpgCapture:', META=PREFIX+'meta';
  let running=false, captureTab=null, interrupted=false;
  chrome.tabs.onActivated.addListener(info=>{if(running&&captureTab&&info.tabId!==captureTab.id)interrupted=true;});
  chrome.windows.onFocusChanged.addListener(id=>{if(running&&captureTab&&id!==captureTab.windowId)interrupted=true;});
  const delay=ms=>new Promise(r=>setTimeout(r,ms));
  const setBadge=async (text,title)=>{await chrome.action.setBadgeText({text});await chrome.action.setTitle({title});};
  const sameView=(a,b)=>JSON.stringify([a.header,a.viewport,a.scrollTop,a.rows.map(r=>[r.name,r.site,r.top,r.bottom])])===JSON.stringify([b.header,b.viewport,b.scrollTop,b.rows.map(r=>[r.name,r.site,r.top,r.bottom])]);
  async function call(tabId,method,arg){const result=await chrome.scripting.executeScript({target:{tabId},func:(m,a)=>globalThis.__mauVpgCapture[m](a),args:[method,arg]});return result[0].result;}
  async function active(tab){if(interrupted)throw Error('Tab focus changed during capture. Start again and keep Zerto active.');const now=await chrome.tabs.get(tab.id);const win=await chrome.windows.get(tab.windowId);if(!now.active||!win.focused||now.url!==tab.url)throw Error('Zerto tab changed or lost focus. Return to it and start again.');}
  async function pngUrl(canvas){const blob=await canvas.convertToBlob({type:'image/png'});const bytes=new Uint8Array(await blob.arrayBuffer());let binary='';for(let i=0;i<bytes.length;i+=8192)binary+=String.fromCharCode(...bytes.subarray(i,i+8192));return 'data:image/png;base64,'+btoa(binary);}
  async function cropFrame(data,view){
    const bitmap=await createImageBitmap(await (await fetch(data)).blob());
    try{const sx=bitmap.width/view.viewport.width,sy=bitmap.height/view.viewport.height;
      if(Math.abs(sx-sy)>0.12*Math.max(sx,sy))throw Error('Screenshot size changed during capture.');
      const h=view.header,x=Math.ceil(h.left*sx),right=Math.floor(h.right*sx),y=Math.ceil(h.top*sy),end=Math.floor(Math.max(...view.rows.map(r=>r.bottom))*sy);
      const width=right-x,height=end-y;if(width<100||height<10||width*height>20000000)throw Error('Invalid VPG capture bounds.');
      const c=new OffscreenCanvas(width,height),ctx=c.getContext('2d');ctx.drawImage(bitmap,x,y,width,height,0,0,width,height);
      return {data:await pngUrl(c),width,height,headerHeight:Math.floor(h.bottom*sy)-y,rows:view.rows.map(r=>({name:r.name,site:r.site,position:r.position,top:Math.ceil(r.top*sy)-y,bottom:Math.floor(r.bottom*sy)-y}))};
    }finally{bitmap.close();}
  }
  async function clear(){const items=await chrome.storage.session.get(null);await chrome.storage.session.remove(Object.keys(items).filter(k=>k.startsWith(PREFIX)));}
  chrome.action.onClicked.addListener(async tab=>{
    if(await globalThis.MauRpoStart?.(tab))return;
    if(running)return; if(!tab.id||!/^https:\/\//i.test(tab.url||'')){await setBadge('!','Open the HTTPS Zerto VPG page, then click MAU.');return;}
    running=true;captureTab=tab;interrupted=false;let meta=null,started=false;
    try{
      await setBadge('…','Finding the Zerto VPG table…');await active(tab);
      await chrome.scripting.executeScript({target:{tabId:tab.id},files:['zerto-table-capture.js']});
      // Do not clear a previous valid capture until this tab passes validation.
      started=true;let view=await call(tab.id,'start',null);if(!view)throw Error('Unable to inspect the VPG table.');
      await clear();meta={id:crypto.randomUUID(),status:'running',created:Date.now(),frames:0,rows:0,version:'1.6.3',warnings:[]};await chrome.storage.session.set({[META]:meta});
      let bytes=0,lastCapture=0,previous=-1,steps=0;const seen=new Set();
      while(steps++<60){
        await active(tab);
        if(view.rows.length){
          await delay(Math.max(0,650-(Date.now()-lastCapture)));await active(tab);
          const before=await call(tab.id,'snapshot',null);const screenshot=await chrome.tabs.captureVisibleTab(tab.windowId,{format:'png'});lastCapture=Date.now();await active(tab);
          const after=await call(tab.id,'snapshot',null);
          if(!sameView(before,after)||!before.rows.length)throw Error('The table moved during the screenshot. Try again without scrolling or switching tabs.');
          const frame=await cropFrame(screenshot,before);bytes+=frame.data.length;
          if(bytes>7500000){meta.warnings.push('Capture storage limit reached; import these rows and use manual captures for remaining rows.');break;}
          for(const r of frame.rows)seen.add(r.site+'\u0000'+r.name+'\u0000'+r.position);
          await chrome.storage.session.set({[PREFIX+meta.id+':'+meta.frames]:frame});meta.frames++;meta.rows=seen.size;await chrome.storage.session.set({[META]:meta});await setBadge(String(Math.min(999,meta.rows)),'Capturing VPGs — '+meta.rows+' observed rows. Keep this tab active.');view=after;
        }else if(!meta.frames&&view.maxScroll<=1){throw Error('No full Monde VPG rows detected. Search monde and keep the VPG table visible.');}
        if(view.scrollTop>=view.maxScroll-2)break;
        // Advance by less than the visible height to overlap at least two rows.
        const heights=view.rows.map(r=>r.bottom-r.top),rowH=heights.length?Math.max(...heights):50;
        const advance=Math.max(rowH,view.bodyHeight-2*rowH),next=Math.min(view.maxScroll,view.scrollTop+advance);
        previous=view.scrollTop;view=await call(tab.id,'move',next);
        if(view.scrollTop<=previous+0.5){meta.warnings.push('The table would not scroll farther. Coverage must be checked against the CSV.');break;}
      }
      if(steps>60)meta.warnings.push('Capture step limit reached. Check CSV coverage.');
      if(!meta.frames)throw Error('No complete Monde VPG rows captured.');
      meta.status='ready';await chrome.storage.session.set({[META]:meta});await setBadge('OK','VPG capture ready. Return to MAU Monde Report and click Import captured VPGs.');
    }catch(e){const error=String(e?.message||e);if(meta){meta.status=meta.frames?'partial':'error';meta.error=error;await chrome.storage.session.set({[META]:meta});}else{await chrome.storage.session.set({[PREFIX+'lastError']:error});}await setBadge('!','VPG capture: '+error).catch(()=>{});}
    finally{if(started)await call(tab.id,'restore',null).catch(()=>{});running=false;captureTab=null;}
  });
  function allowed(sender){try{const u=new URL(sender.url||'');return (u.protocol==='https:'&&u.hostname==='dazabb.github.io'&&u.pathname==='/zoho-ticket-assistant/reporting/monde.html')||(['localhost','127.0.0.1'].includes(u.hostname)&&u.port==='3000'&&u.pathname.endsWith('/reporting/monde.html'))||(u.protocol==='file:'&&u.pathname.endsWith('/reporting/monde.html'));}catch(e){return false;}}
  chrome.runtime.onMessage.addListener((message,sender,reply)=>{
    if(!allowed(sender)||!['mauVpgCaptureStatus','mauVpgCaptureFrame','mauVpgCaptureClear'].includes(message?.type))return;
    (async()=>{const s=await chrome.storage.session.get([META,PREFIX+'lastError']),meta=s[META];
      if(message.type==='mauVpgCaptureStatus')return {ok:true,meta:meta||null,lastError:s[PREFIX+'lastError']||'',version:chrome.runtime.getManifest().version};
      if(message.type==='mauVpgCaptureClear'){if(running)throw Error('Capture is still running.');if(meta&&message.id!==meta.id)throw Error('Capture changed.');await clear();await setBadge('','MAU: click on Zerto VPG tab to capture all rows');return {ok:true};}
      if(!meta||meta.id!==message.id||!['ready','partial'].includes(meta.status)||!Number.isInteger(message.index)||message.index<0||message.index>=meta.frames)throw Error('Capture is not ready or changed.');
      const key=PREFIX+meta.id+':'+message.index,frame=(await chrome.storage.session.get(key))[key];if(!frame)throw Error('Capture frame missing. Capture again.');return {ok:true,frame};
    })().then(reply,e=>reply({ok:false,error:String(e?.message||e)}));return true;
  });
})();
