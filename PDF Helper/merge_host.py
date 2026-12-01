"""Local native messaging host. Only reads current MAU RPO downloads, validates PDF contents, merges them. No network."""
import sys, os, struct, json, re, datetime as dt, calendar, tempfile
from pathlib import Path
sys.path.insert(0,str(Path(__file__).parent/'vendor'))
from pypdf import PdfReader,PdfWriter
SITES={'monde-makati','monde-aws','monde-mk2','monde-mk2-2','monde-lenovostr'}
def norm(s):return re.sub(r'\s+','',str(s)).casefold()
def key(e):return tuple(norm(e[k]) for k in ('name','source','site'))
def dates(month):
    if not re.fullmatch(r'\d{4}-(0[1-9]|1[0-2])',month):raise ValueError('Invalid month.')
    y,m=map(int,month.split('-'));first=dt.date(y,m,1);last=dt.date(y,m,calendar.monthrange(y,m)[1]);return first,last,last+dt.timedelta(days=1)
def verify(reader,month,entry):
    if not reader.pages:raise ValueError('Empty PDF')
    flat=re.sub(r'\s+',' ',reader.pages[0].extract_text() or '').strip()
    if not re.search(r'Report Type:\s*RPO\s+History',flat,re.I):raise ValueError('Not a native RPO History PDF')
    header=flat.split('In the selected',1)[0]
    m=re.search(r'(\d{1,2}/\d{1,2}/\d{4})\s+(\d{1,2}:\d{2}:\d{2}\s*[AP]M)\s*[-–]\s*(\d{1,2}/\d{1,2}/\d{4})\s+(\d{1,2}:\d{2}:\d{2}\s*[AP]M)',header,re.I)
    if not m:raise ValueError('Cannot verify reporting dates')
    a,b=[dt.datetime.strptime(m[i]+' '+m[i+1].upper(),'%m/%d/%Y %I:%M:%S %p') for i in (1,3)];first,last,nxt=dates(month)
    if a!=dt.datetime.combine(first,dt.time.min) or not (b==dt.datetime.combine(nxt,dt.time.min) or (b.date()==last and b.time()>=dt.time(23,59))):raise ValueError('Wrong reporting period')
    m=re.search(r'In the selected\s+\d+\s+days?\s+time frame,?\s*VPG\s+(.+?)\s+replicating between\s+(.+?)\s+and\s+(.+?)\s+had an average RPO\b',flat,re.I)
    if not m or tuple(map(norm,m.groups()))!=key(entry):raise ValueError('Wrong VPG or no verifiable RPO data')
    for page in reader.pages[1:]:
        t=page.extract_text() or ''
        if re.search(r'Report Type:\s*RPO\s+History',t,re.I):raise ValueError('Unexpected second report in individual PDF')
        if not re.search(r'Started\s+Ended\s+Duration\s+Max RPO\s+Configured RPO',t,re.I):raise ValueError('Unrecognized continuation page')
def merge(req):
    month=req['month'];first,_,_=dates(month);entries=req['entries'];files=req['files']
    if not 1<=len(entries)<=300 or len(files)>len(entries):raise ValueError('Invalid checklist')
    expected={}
    for i,e in enumerate(entries):
        if not e['name'] or len(e['name'])>500 or not re.fullmatch(r'MONDE-[a-z0-9-]+',e['source'],re.I) or norm(e['site']) not in SITES:raise ValueError('Invalid Monde VPG')
        if key(e) in expected:raise ValueError('Duplicate VPG')
        expected[key(e)]=i
    found={};failures=[];root=None;used=set()
    for e in files:
        k=key(e);i=expected.get(k)
        if i is None or k in found:raise ValueError('Unexpected or duplicate PDF')
        try:
            p=Path(e['path']).resolve(strict=True)
            if not p.is_file() or p.suffix.lower()!='.pdf' or p.parent.name!=f'Monde-{month}-RPO' or p.parent.parent.name!='MAU' or not p.name.startswith(f'{i+1:03d}-') or p in used or p.stat().st_size>100*1024*1024:raise ValueError('Invalid download path')
            if root is None:root=p.parent
            if root!=p.parent:raise ValueError('Downloads are in different folders')
            reader=PdfReader(str(p));verify(reader,month,e);found[k]=reader;used.add(p)
        except Exception as err:failures.append(f"{e['name']}: {err}")
    missing=[i for k,i in expected.items() if k not in found]
    if missing:return {'ok':False,'error':f'{len(found)}/{len(entries)} verified. {len(missing)} report(s) missing or invalid. '+('; '.join(failures)[:350] or 'Click MAU to retry.'),'retry':missing}
    dest=root.parent.parent/f'VPGs Report {calendar.month_name[first.month]} {first.year}.pdf'
    # Never overwrite an unrelated existing report. A repeated successful run may reuse an identical file.
    if dest.exists():
        stem=dest.stem;n=2
        while dest.exists():dest=root.parent.parent/f'{stem} ({n}).pdf';n+=1
    writer=PdfWriter()
    for e in entries:
        start=len(writer.pages)
        for page in found[key(e)].pages:writer.add_page(page)
        writer.add_outline_item(e['site']+' — '+e['name'],start)
    fd,tmp=tempfile.mkstemp(prefix='.mau-rpo-',suffix='.tmp',dir=dest.parent);os.close(fd)
    try:
        writer.write(tmp);page_count=len(writer.pages);writer.close();check=PdfReader(tmp)
        if len(check.pages)!=page_count:raise ValueError('Merged PDF failed page-count verification')
        del check;os.replace(tmp,dest)
    finally:
        if os.path.exists(tmp):os.unlink(tmp)
    return {'ok':True,'filename':dest.name,'reports':len(found),'pages':page_count}
def handle(req):
    if req.get('action')=='ping':return {'ok':True}
    if req.get('action')=='merge':return merge(req)
    raise ValueError('Unknown action')
def main():
    if os.name=='nt':
        import msvcrt
        msvcrt.setmode(sys.stdin.fileno(),os.O_BINARY);msvcrt.setmode(sys.stdout.fileno(),os.O_BINARY)
    inp,out=sys.stdin.buffer,sys.stdout.buffer
    header=inp.read(4)
    if len(header)!=4:return
    length=struct.unpack('<I',header)[0]
    if not 0<length<=2_000_000:return
    try:response=handle(json.loads(inp.read(length)))
    except Exception as err:response={'ok':False,'error':str(err)[:600]}
    b=json.dumps(response,ensure_ascii=True).encode();out.write(struct.pack('<I',len(b))+b);out.flush()
if __name__=='__main__':main()
