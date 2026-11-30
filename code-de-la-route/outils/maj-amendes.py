# Télécharge le texte des pages officielles de securite-routiere.gouv.fr via leur API JSON (?_format=json).
# Usage : python3 outils/maj-amendes.py URL [URL...]  — puis comparer avec js/amendes.js
import json,re,html,sys,subprocess,datetime
for u in sys.argv[1:]:
    r=subprocess.run(['curl','-sL','-m','30','-A','Mozilla/5.0',u+'?_format=json'],capture_output=True,text=True)
    try: d=json.loads(r.stdout)
    except Exception: print('!!',u); continue
    ch=d.get('infos',{}).get('changed'); 
    print('\n#####',d.get('title'),'|',u,'| modifié',datetime.date.fromtimestamp(ch) if ch else '?')
    txt=json.dumps({k:d.get(k) for k in ('introduction','modularContent')},ensure_ascii=False)
    for m in re.finditer(r'"(?:pgTitle|wysiwygTxt|introduction|title|text|txt|description)": "((?:[^"\\]|\\.)*)"',txt):
        s=html.unescape(re.sub(r'<[^>]+>|\\n|\\r|\\t',' ',m.group(1))); s=re.sub(r'\s+',' ',s).strip()
        if s: print('-',s)
