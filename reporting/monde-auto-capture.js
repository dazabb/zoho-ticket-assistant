/* Assemble actual, captured VPG row pixels; do not synthesize rows from CSV. */
(function(root){
  'use strict';
  const normalize=s=>String(s||'').replace(/\s+/g,' ').trim().toLowerCase();
  function match(row,expected){
    const name=normalize(row.name),site=normalize(row.site);
    if(!name||!site)return -1;
    const candidates=expected.map((v,i)=>({v,i})).filter(({v})=>normalize(v.site)===site);
    const exact=candidates.filter(({v})=>normalize(v.name)===name);
    if(exact.length===1)return exact[0].i;if(exact.length>1)return -1;
    // A name truncated in the DOM may be accepted only when its prefix uniquely
    // identifies one CSV VPG in the same recovery site. No fuzzy guesses.
    if(!/(?:\.\.\.|…)$/.test(name))return -1;
    const prefix=name.replace(/(?:\.\.\.|…)$/,'').trimEnd();if(prefix.length<12)return -1;
    const matches=candidates.filter(({v})=>normalize(v.name).startsWith(prefix));return matches.length===1?matches[0].i:-1;
  }
  function plan(frames,expected){
    const seen=new Map(),unmatched=[],duplicates=[];
    for(const [fi,frame] of frames.entries()){
      if(!/^data:image\/png;base64,[A-Za-z0-9+/=]+$/.test(frame.data)||!Number.isInteger(frame.width)||!Number.isInteger(frame.height)||!Number.isInteger(frame.headerHeight)||frame.width<100||frame.height>12000||frame.width*frame.height>20000000||frame.headerHeight<2||frame.headerHeight>=frame.height)throw Error('Invalid capture frame. Capture again.');
      for(const row of frame.rows){
        if(!Number.isInteger(row.top)||!Number.isInteger(row.bottom)||row.top<frame.headerHeight-1||row.bottom>frame.height||row.bottom-row.top<3){unmatched.push(row);continue;}
        const idx=match(row,expected);if(idx<0){unmatched.push(row);continue;}
        if(seen.has(idx)){duplicates.push(idx);continue;}
        seen.set(idx,{frame:fi,top:row.top,bottom:row.bottom,site:expected[idx].site,index:idx,name:expected[idx].name});
      }
    }
    const missing=expected.map((v,i)=>({v,i})).filter(x=>!seen.has(x.i)).map(x=>x.v);
    const groups=[];for(const row of seen.values()){
      // Preserve order within each Recovery Site; split long images into pages.
      let group=groups.find(g=>g.site===row.site&&g.rows.length<16&&g.width===frames[row.frame].width);
      if(!group){group={site:row.site,width:frames[row.frame].width,rows:[]};groups.push(group);}group.rows.push(row);
    }
    return {groups,missing,unmatched,duplicateCount:duplicates.length,matched:seen.size};
  }
  async function assemble(frames,expected){
    const p=plan(frames,expected),images=[];
    for(const frame of frames){const image=new Image();image.src=frame.data;await image.decode();if(image.naturalWidth!==frame.width||image.naturalHeight!==frame.height)throw Error('Capture size mismatch.');images.push(image);}
    const crops=p.groups.map(group=>{
      const first=frames[group.rows[0].frame],c=document.createElement('canvas');c.width=group.width;c.height=first.headerHeight+group.rows.reduce((n,r)=>n+r.bottom-r.top,0);const ctx=c.getContext('2d');ctx.fillStyle='#fff';ctx.fillRect(0,0,c.width,c.height);
      ctx.drawImage(images[group.rows[0].frame],0,0,c.width,first.headerHeight,0,0,c.width,first.headerHeight);let y=first.headerHeight;
      for(const r of group.rows){const h=r.bottom-r.top;ctx.drawImage(images[r.frame],0,r.top,c.width,h,0,y,c.width,h);y+=h;}
      return {site:group.site,count:group.rows.length,data:c.toDataURL('image/png'),file:'Auto Scroll & Capture · CSV-matched VPGs',matchedNames:group.rows.map(r=>r.name)};
    });return {...p,crops};
  }
  root.MondeAutoCapture={match,plan,assemble};
})(window);
