/* Local screenshot splitter for the standard Zerto VPG table. No network calls. */
(function(root){
  'use strict';
  const CANON=['MONDE-MAKATI','MONDE-AWS','MONDE-MK2','MONDE-MK2-2','MONDE-LenovoSTR'];
  const clamp=(n,a,b)=>Math.min(b,Math.max(a,n));
  function canvas(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;return c;}
  function spans(xs){const out=[];for(const n of xs){const last=out[out.length-1];if(last&&n===last[1]+1)last[1]=n;else out.push([n,n]);}return out;}
  function median(xs){const a=xs.slice().sort((a,b)=>a-b);return a[Math.floor(a.length/2)];}
  function layout(c){
    const w=c.width,h=c.height;if(w<650||h<100)throw Error('Capture the full-width VPG table with column headers visible.');
    const p=c.getContext('2d',{willReadFrequently:true}).getImageData(0,0,w,h).data;
    const isLine=(x,y)=>{const i=(y*w+x)*4;return p[i]>195&&p[i]<249&&p[i+1]>=p[i]&&p[i+2]>=p[i]+2;};
    const bands=[];for(let y=0;y<h;y++){let n=0,total=0;for(let x=Math.round(w*.04);x<w*.96;x+=Math.max(2,Math.floor(w/450))){total++;if(isLine(x,y))n++;}if(n/total>.88)bands.push(y);}
    const lines=spans(bands).map(([a,b])=>({a,b}));
    let header=null;
    for(let j=0;j<lines.length-1;j++){
      const a=lines[j],b=lines[j+1];if(a.b>Math.min(h*.5,450))break;
      const gap=b.a-a.b;if(gap<12||gap>Math.min(100,w*.07))continue;
      const mid=Math.round((a.b+b.a)/2), xs=[];
      for(let x=Math.floor(w*.025);x<w*.99;x++){
        let count=0,tot=0;for(let y=a.b+2;y<b.a-1;y+=2){tot++;if(isLine(x,y))count++;}
        if(tot&&count/tot>.83)xs.push(x);
      }
      const cols=spans(xs).filter(([l,r])=>r-l<Math.max(4,w*.004)).map(([l,r])=>Math.round((l+r)/2));
      // Standard 10-column view: Status, VPG Name, #VMs, Protection Status,
      // State, Protected Site, Recovery Site, ZORG, Journal History, Actual RPO.
      // The last right edge may also be detected; use the first nine separators.
      if(cols.length<9||cols.length>12)continue;
      const recL=cols[5],recR=cols[6];
      if(recL<w*.45||recL>w*.68||recR-recL<w*.045||recR-recL>w*.22)continue;
      const plausible=cols[0]<w*.12&&cols[1]>w*.11&&cols[1]<w*.27&&cols[8]>w*.76;
      if(!plausible)continue;
      header={top:a.a,bottom:b.b+1,left:0,right:Math.min(w,cols[9]||Math.round(w*.98)),recL,recR,cols};break;
    }
    if(!header)throw Error('Could not locate the standard VPG header. Keep all 10 columns visible, including Recovery Site, or use manual site screenshots.');
    const bodyLines=lines.filter(l=>l.a>=header.bottom-1).map(l=>l.b-l.a<6?l.b+1:l.a);
    if(bodyLines[0]!==header.bottom)bodyLines.unshift(header.bottom);
    const diffs=bodyLines.slice(1).map((v,i)=>v-bodyLines[i]).filter(d=>d>=Math.max(18,w*.012)&&d<=Math.max(85,w*.065));
    if(!diffs.length)throw Error('No complete VPG rows found. Capture the table with visible rows.');
    // Use the densest row-height cluster, rather than partial top/bottom rows.
    const counts=new Map();for(const d of diffs)counts.set(d,(counts.get(d)||0)+1);let mode=diffs[0],max=-1;for(const [d] of counts){let n=0;for(let k=-2;k<=2;k++)n+=counts.get(d+k)||0;if(n>max){max=n;mode=d;}}const step=median(diffs.filter(d=>Math.abs(d-mode)<=3));
    const rows=[];let partial=0;
    for(let i=1;i<bodyLines.length;i++){
      const top=bodyLines[i-1],bottom=bodyLines[i],d=bottom-top;
      if(d>=step*.83&&d<=step*1.19)rows.push({top,bottom});else if(d<step*.83&&d>step*.2)partial++;
    }
    if(!rows.length)throw Error('No complete rows found. Try a capture with the full table and header.');
    return {header,rows,partial,p,w,h};
  }
  // Extract only dark, nearly neutral pixels from the recovery-site text, not
  // its colored icon. Use a tiny closed vocabulary, not general OCR.
  function mask(p,w,h,x0,y0,x1,y1){
    x0=clamp(Math.floor(x0),0,w);x1=clamp(Math.ceil(x1),0,w);y0=clamp(Math.floor(y0),0,h);y1=clamp(Math.ceil(y1),0,h);
    let l=x1,r=x0,t=y1,b=y0;const pts=[];
    for(let y=y0;y<y1;y++)for(let x=x0;x<x1;x++){
      const i=(y*w+x)*4,a=p[i],g=p[i+1],v=p[i+2],m=(a+g+v)/3;
      if(m<195&&Math.max(a,g,v)-Math.min(a,g,v)<50){l=Math.min(l,x);r=Math.max(r,x);t=Math.min(t,y);b=Math.max(b,y);pts.push([x,y,Math.min(1,(255-m)/180)]);}
    }
    if(pts.length<8||r-l<5||b-t<3)return null;
    const ww=r-l+1,hh=b-t+1,data=new Float32Array(ww*hh);
    for(const [x,y,v] of pts)data[(y-t)*ww+x-l]=v;
    // Resample by area at fixed dimensions, retaining the original aspect ratio.
    const W=96,H=18,out=new Float32Array(W*H);
    for(let y=0;y<H;y++)for(let x=0;x<W;x++){
      const sx=(x+.5)*ww/W-.5,sy=(y+.5)*hh/H-.5,ix=Math.floor(sx),iy=Math.floor(sy);let v=0;
      for(let dy=0;dy<2;dy++)for(let dx=0;dx<2;dx++){const xx=ix+dx,yy=iy+dy;if(xx>=0&&xx<ww&&yy>=0&&yy<hh)v+=data[yy*ww+xx]*(1-Math.abs(sx-xx))*(1-Math.abs(sy-yy));}
      out[y*W+x]=v;
    }
    return {aspect:ww/hh,data:out};
  }
  function distance(a,b){if(!a||!b)return 9;let cross=0,aa=0,bb=0;for(let i=0;i<a.data.length;i++){const x=a.data[i],y=b.data[i];cross+=x*y;aa+=x*x;bb+=y*y;}return 1-cross/Math.sqrt(aa*bb)+.48*Math.abs(Math.log(a.aspect/b.aspect));}
  function templates(names){
    const c=canvas(340,55),ctx=c.getContext('2d',{willReadFrequently:true}),out=[];
    for(const site of names)for(const font of ['Arial','Segoe UI','Verdana','Tahoma','Roboto','sans-serif','monospace'])for(const size of [8,9,10,11,12,14,16]){
      ctx.fillStyle='#fff';ctx.fillRect(0,0,c.width,c.height);ctx.fillStyle='#444';ctx.font=`${size}px ${font.includes(' ')?'"'+font+'"':font}`;ctx.fillText(site,5,30);
      const m=mask(ctx.getImageData(0,0,c.width,c.height).data,c.width,c.height,0,0,c.width,c.height);if(m)out.push({site,m});
    }return out;
  }
  function identify(m,ts){
    if(!m)return {site:'',score:9,margin:0};const best={};for(const t of ts){const d=distance(m,t.m);best[t.site]=Math.min(best[t.site]??9,d);}
    const ranked=Object.entries(best).sort((a,b)=>a[1]-b[1]);if(!ranked.length)return {site:'',score:9,margin:0};
    const [site,score]=ranked[0],margin=(ranked[1]?.[1]??9)-score;return {site:score<.53&&margin>.035?site:'',candidate:site,score,margin};
  }
  function split(c,names=CANON){
    const {header,rows,partial,p,w,h}=layout(c),ts=templates([...new Set([...CANON,...names])]);
    const groups=[];for(const row of rows){
      const colW=header.recR-header.recL;
      const m=mask(p,w,h,header.recL+colW*.145,row.top+2,header.recR-3,row.bottom-2);
      const result=identify(m,ts);const last=groups[groups.length-1];
      // Group visually identical site labels even if recognition is uncertain.
      // Never merge two distinct recognized site labels.
      if(last&&last.bottom===row.top&&m&&last.mask&&distance(m,last.mask)<.17&&(!last.site||!result.site||last.site===result.site)){
        last.bottom=row.bottom;last.count++;last.votes.push(result);if(!last.site&&result.site)last.site=result.site;
      }else groups.push({top:row.top,bottom:row.bottom,count:1,mask:m,site:result.site,votes:[result]});
    }
    const out=[];for(const g of groups){
      // All high-confidence labels must agree. Uncertain assignments remain
      // editable and require explicit user confirmation in the review UI.
      const known=g.votes.filter(v=>v.site);const votes=new Set(known.map(v=>v.site));
      const site=votes.size===1&&known.length>=Math.ceil(g.count*.5)?known[0].site:'';
      const x=header.left,right=header.right,crop=canvas(right-x,header.bottom-header.top+g.bottom-g.top),ctx=crop.getContext('2d');
      ctx.drawImage(c,x,header.top,right-x,header.bottom-header.top,0,0,right-x,header.bottom-header.top);
      ctx.drawImage(c,x,g.top,right-x,g.bottom-g.top,0,header.bottom-header.top,right-x,g.bottom-g.top);
      out.push({site,count:g.count,data:crop.toDataURL('image/png'),candidate:g.votes[0]?.candidate||'',score:g.votes[0]?.score,margin:g.votes[0]?.margin});
    }
    return {groups:out,partial,rows:rows.length,header};
  }
  root.MondeScreenshot={split,layout};
})(window);
