# Wraps preview.html in an inbox frame -> mockup.html  (python3 mockup.py, after node preview.cjs)
import re,os
d=os.path.dirname(os.path.abspath(__file__))
body=open(d+'/preview.html').read()
inner=re.search(r'<body[^>]*>(.*)</body>',body,re.S).group(1)
style=re.search(r'<style>(.*?)</style>',body,re.S).group(1)
open(d+'/mockup.html','w').write(f'''<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Second Exit email mockup</title><meta name="claude:search" content="An inbox-style mockup of a fundraising announcement email about a second exit for a community center. Clean white layout with a photo hero, donor recognition cards, a progress bar and a donate button.">
<link href="https://fonts.googleapis.com/css2?family=Inter+Tight:wght@400;600;800&display=swap" rel="stylesheet">
<style>{style}
body{{margin:0;background:#E6E9EC}}
.win{{max-width:760px;margin:24px auto;background:#fff;border-radius:12px;box-shadow:0 10px 40px rgba(0,0,0,.18);overflow:hidden}}
.bar{{background:#F3F4F6;padding:10px 14px;display:flex;gap:7px;border-bottom:1px solid #E1E4E8}}.bar i{{width:12px;height:12px;border-radius:50%;display:block}}
.hd{{padding:18px 24px 14px;border-bottom:1px solid #E6E8EB}}.sub{{font-size:21px;color:#111;font-weight:bold;margin-bottom:12px}}
.row{{display:flex;align-items:center;gap:12px}}.av{{width:40px;height:40px;border-radius:50%;background:#006D85;color:#fff;display:flex;align-items:center;justify-content:center;font-weight:bold}}
.fr{{font-size:14px;color:#111}}.fr span{{color:#666}}.to{{font-size:13px;color:#666;margin-top:2px}}.dt{{margin-left:auto;font-size:13px;color:#666}}
</style></head><body><div class="win"><div class="bar"><i style="background:#FF5F57"></i><i style="background:#FEBC2E"></i><i style="background:#28C840"></i></div>
<div class="hd"><div class="sub">MAJOR NEWS: The Second Exit is happening!</div><div class="row"><div class="av">M</div><div><div class="fr"><b>MARJCC</b> <span>&lt;info@marjcc.org&gt;</span></div><div class="to">to me</div></div><div class="dt">10:00 AM</div></div></div>
{inner}</div></body></html>''')
