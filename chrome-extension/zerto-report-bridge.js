/* Only the Monde report frame can request the temporary, user-captured images. */
(()=>{
  const allowed=new Set(['mauVpgCaptureStatus','mauVpgCaptureFrame','mauVpgCaptureClear']);
  window.addEventListener('message',e=>{
    const d=e.data;if(e.source!==window||e.origin!==location.origin||d?.type!=='mau:vpg-request'||typeof d.id!=='string'||!allowed.has(d.action))return;
    chrome.runtime.sendMessage({type:d.action,id:d.captureId,index:d.index},response=>{
      const error=chrome.runtime.lastError?.message;window.postMessage({type:'mau:vpg-response',id:d.id,response:error?{ok:false,error}:response},location.origin==='null'?'*':location.origin);
    });
  });
})();
