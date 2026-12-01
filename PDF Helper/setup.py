import json,sys,re,winreg
from pathlib import Path
base=Path(__file__).resolve().parent
if sys.version_info<(3,11):raise SystemExit('Python 3.11 or newer is required.')
print('Open edge://extensions or chrome://extensions and copy the MAU extension ID.')
identifier=input('MAU extension ID: ').strip().lower()
if not re.fullmatch('[a-p]{32}',identifier):raise SystemExit('Invalid extension ID. Turn on Developer mode and copy the ID.')
# Use the current Python interpreter; no downloads or admin privileges.
launcher=base/'launch-host.cmd'
launcher.write_text('@echo off\n"'+sys.executable+'" "'+str(base/'merge_host.py')+'" %*\n',encoding='utf-8')
manifest=base/'native-host.json'
manifest.write_text(json.dumps({'name':'com.mau.monde_rpo','description':'MAU local RPO PDF merger','path':str(launcher),'type':'stdio','allowed_origins':['chrome-extension://'+identifier+'/']},indent=2),encoding='utf-8')
for browser in (r'Software\Microsoft\Edge',r'Software\Google\Chrome'):
    with winreg.CreateKey(winreg.HKEY_CURRENT_USER,browser+r'\NativeMessagingHosts\com.mau.monde_rpo') as k:winreg.SetValueEx(k,'',0,winreg.REG_SZ,str(manifest))
print('Setup complete. Keep this folder in place. Return to Zerto and click MAU.')
