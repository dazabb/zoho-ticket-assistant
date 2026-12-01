/* Runs only after the user clicks the extension on a VPG tab (activeTab). */
(() => {
  if (globalThis.__mauVpgCapture) return;
  const sites=['MONDE-MAKATI','MONDE-AWS','MONDE-MK2','MONDE-MK2-2','MONDE-LenovoSTR'];
  const clean=s=>String(s||'').replace(/\s+/g,' ').trim();
  const canon=s=>sites.find(x=>x.toLowerCase()===clean(s).toLowerCase());
  const rect=e=>e.getBoundingClientRect();
  const visible=e=>{const r=rect(e);return r.width>0&&r.height>0&&r.bottom>0&&r.top<innerHeight&&r.right>0&&r.left<innerWidth&&getComputedStyle(e).visibility!=='hidden';};
  const leaves=()=>Array.from(document.querySelectorAll('body *')).filter(e=>{if(!visible(e))return false;const t=clean(e.textContent);return t&&t.length<90&&!Array.from(e.children).some(c=>clean(c.textContent)===t);});
  const sleep=ms=>new Promise(r=>setTimeout(r,ms));
  const simpleRect=r=>({left:r.left,top:r.top,right:r.right,bottom:r.bottom});
  let job=null;
  function headerCell(e){let best=e;for(let p=e.parentElement;p&&p!==document.body;p=p.parentElement){const r=rect(p);if(r.width>innerWidth*.35||r.height>Math.max(90,innerHeight*.13))break;if(clean(p.textContent).toLowerCase().includes(clean(e.textContent).toLowerCase()))best=p;else break;}return best;}
  function locate(){
    const els=leaves(), exact=t=>els.filter(e=>clean(e.textContent).toLowerCase()===t.toLowerCase());
    const recovery=exact('Recovery Site'), names=exact('VPG Name'), rpos=exact('Actual RPO'), prot=exact('Protection Status');
    let found=null;
    for(const r of recovery)for(const n of names){const rr=rect(r),nr=rect(n);if(rr.left<=nr.left||Math.abs(rr.top-nr.top)>22)continue;const rp=rpos.find(e=>Math.abs(rect(e).top-rr.top)<22&&rect(e).left>rr.left),ps=prot.find(e=>Math.abs(rect(e).top-rr.top)<22);if(rp&&ps){found={r,n,rp,ps};break;}}
    if(!found)throw Error('VPG table not detected. Open Zerto VPGs, search monde, and keep VPG Name, Protection Status, Recovery Site and Actual RPO visible.');
    const rc=headerCell(found.r),nc=headerCell(found.n),pc=headerCell(found.rp), sc=exact('Status').find(e=>Math.abs(rect(e).top-rect(found.r).top)<22&&rect(e).left<rect(found.n).left);
    const hdr=[rc,nc,pc,headerCell(found.ps),...(sc?[headerCell(sc)]:[])].map(rect);
    const header={left:Math.max(0,Math.floor(Math.min(...hdr.map(r=>r.left)))),top:Math.max(0,Math.ceil(Math.min(...hdr.map(r=>r.top)))),right:Math.min(innerWidth,Math.floor(Math.max(...hdr.map(r=>r.right)))),bottom:Math.min(innerHeight,Math.ceil(Math.max(...hdr.map(r=>r.bottom))))};
    if(header.right-header.left<innerWidth*.35||header.bottom-header.top>110)throw Error('VPG column header layout is not supported. Keep the standard table columns visible.');
    const rr=rect(rc),nr=rect(nc);
    // Locate the real nested scrollport, not window scrolling. Candidates must
    // occupy the Recovery Site column and start near the table header.
    const candidates=[];const x=Math.min(innerWidth-2,Math.max(1,rr.left+rr.width*.4));
    for(const e of document.querySelectorAll('body *')){const b=rect(e);if(!visible(e)||b.height<70||b.width<100||x<b.left||x>b.right||b.bottom<=header.bottom+45||b.top>header.bottom+55)continue;
      if(/(auto|scroll|overlay)/.test(getComputedStyle(e).overflowY))candidates.push(e);
    }
    // Prefer a wide scrollport encompassing the name AND recovery columns.
    const wide=candidates.filter(e=>rect(e).left<=nr.left+8&&rect(e).right>=rr.right-8);
    const scrollable=wide.filter(e=>e.scrollHeight-e.clientHeight>3);const pool=scrollable.length?scrollable:wide.length?wide:candidates;
    pool.sort((a,b)=>{const ra=rect(a),rb=rect(b);return Math.abs(ra.top-header.bottom)-Math.abs(rb.top-header.bottom)||ra.height-rb.height;});
    let scroll=pool[0];
    if(!scroll){ // A table with all rows visible is valid; no page-wide scroll.
      const y=Math.min(innerHeight-2,header.bottom+30);
      const hit=document.elementsFromPoint(x,y).find(e=>{const b=rect(e);return b.width>=header.right-header.left-30&&b.bottom>header.bottom+35;});
      scroll=hit||document.documentElement;
      if(scroll===document.documentElement)throw Error('Could not identify the VPG table scroll container. Use manual screenshot capture.');
    }
    const ps=exact("Protected Site").find(e=>Math.abs(rect(e).top-rr.top)<22&&rect(e).left<rr.left); return {header,rc,nc,scroll,sourceCell:ps?headerCell(ps):null};
  }
  function nameFromRow(row, nc, y){
    const n=rect(nc);let list=Array.from(row.querySelectorAll('a, [role="link"], [title], [aria-label], span, div, td')).filter(e=>{const b=rect(e);return visible(e)&&b.left>=n.left-5&&b.left<n.right-4&&(e.matches('a,[role="link"]')||b.right<=n.right+12)&&b.top<=y+5&&b.bottom>=y-5&&clean(e.textContent);});
    list.sort((a,b)=>Number(b.matches('a,[role="link"]'))-Number(a.matches('a,[role="link"]'))||rect(a).width-rect(b).width);
    for(const e of list){let text=clean(e.textContent),title=clean(e.getAttribute('title')||e.getAttribute('aria-label'));if(title&&title.length>=text.length&&title.toLowerCase().startsWith(text.replace(/[.…]+$/,'').toLowerCase()))text=title;if(text)return text;}
    return '';
  }
  function snapshot(){
    if(!job||!job.scroll.isConnected)throw Error('The VPG table changed. Start a new capture.');
    const {header,rc,nc,sourceCell}=locate();const b=rect(job.scroll),r=rect(rc);const top=Math.max(header.bottom,b.top,0),bottom=Math.min(innerHeight,b.bottom-((job.scroll.offsetHeight-job.scroll.clientHeight)>4?2:0));
    const rows=[];for(const e of leaves()){
      const site=canon(e.textContent);if(!site)continue;const q=rect(e);if(q.left<r.left-4||q.left>=r.right-4||q.right>r.right+6||q.bottom<=top||q.top>=bottom)continue;
      const y=(q.top+q.bottom)/2;let row=null;
      for(let p=e.parentElement;p&&p!==document.body;p=p.parentElement){const z=rect(p);if(z.height>Math.max(115,innerHeight*.18))break;
        if(z.height>=q.height-1&&z.left<=rect(nc).left+10&&z.right>=r.right-8&&z.width>=header.right-header.left-40){row=p;break;}}
      if(!row)continue;
      const rb=rect(row);if(rb.top<top-0.6||rb.bottom>bottom+0.6)continue;
      const name=nameFromRow(row,nc,y);if(!name)continue;
      const source=sourceCell ? leaves().filter(el=>row.contains(el)&&/^monde-[a-z0-9-]+$/i.test(clean(el.textContent))).find(el=>{const z=rect(el),c=rect(sourceCell);return z.left>=c.left-4&&z.left<c.right-4&&z.right<=c.right+6;}) : null;
      const entry={name,site,source:source?clean(source.textContent):'',top:Math.max(top,rb.top),bottom:Math.min(bottom,rb.bottom),position:Math.round(job.scroll.scrollTop+rb.top-b.top)};
      if(!rows.some(x=>Math.abs(x.top-entry.top)<2&&x.site===site))rows.push(entry);
    }
    rows.sort((a,b)=>a.top-b.top);
    return {header,rows,viewport:{width:innerWidth,height:innerHeight},scrollTop:job.scroll.scrollTop,maxScroll:Math.max(0,job.scroll.scrollHeight-job.scroll.clientHeight),bodyHeight:bottom-top};
  }
  globalThis.__mauVpgCapture={
    async start(){if(job)throw Error('Another capture is already running.');const l=locate();job={scroll:l.scroll,original:l.scroll.scrollTop,behavior:l.scroll.style.scrollBehavior};l.scroll.style.scrollBehavior='auto';l.scroll.scrollTop=0;await sleep(450);return snapshot();},
    async move(position){if(!job)throw Error('Capture not started.');job.scroll.scrollTop=position;await sleep(450);return snapshot();},
    snapshot,
    restore(){if(job){job.scroll.scrollTop=job.original;job.scroll.style.scrollBehavior=job.behavior;job=null;}return true;}
  };
})();
