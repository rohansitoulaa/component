import json
s=open('valley.html',encoding='utf8').read()
def r(a,b):
    global s
    if a not in s: print('MISSING',a[:60])
    s=s.replace(a,b)
r("--bg:light-dark(#ffb9d6,#0c4a2c)","--bg:light-dark(#ffb9d6,#0a3d25)");r("--road:light-dark(#0f7a43,#ff6fae)","--road:light-dark(#0b6236,#ff6fae)")
r("#list{padding-top:0!important}","#list{padding-top:0!important}.hero{min-height:0!important;padding-top:108vw;padding-bottom:8px}")
r("const tar=R(q('[data-s=\"3\"]'))","const off=ph?(()=>{const t=document.createElementNS('http://www.w3.org/2000/svg','path');t.setAttribute('d',p.slice(0,p.lastIndexOf('M')));return t.getTotalLength()})():0;const tar=R(q('[data-s=\"3\"]'))")
r("`0 ${tl+sm*.9} ","`0 ${tl-off+sm*.9} ");r("let da=[0],pos=0;","let da=[0],pos=off;")
open('valley.html','w',encoding='utf8').write(s)
s=open('tide.html',encoding='utf8').read()
r("--sunk:light-dark(#f0567a","--sunk:light-dark(#c92a55")
r("padding-inline:3.4vw 5vw;bottom:92px","padding-inline:3.4vw 5vw;bottom:184px")
r(".low{font-size:17px;bottom:24px;",".st>header .btn{display:none}.pick{position:absolute;z-index:4;left:16px;right:16px;bottom:24px}.low{font-size:17px;bottom:96px;")
r("color:var(--fg)}@media","color:var(--fg)}@media(min-width:701px){.pick{display:none}}@media")
r("<p class=low>","<span class='btn pick'>Pick your nights</span><p class=low>")
r("bottom:64px;display","bottom:70px;display")
open('tide.html','w',encoding='utf8').write(s)
j=json.load(open('sheets.json'))
for f in j['all-four']['rows'][1]:
    if f[2]==375: f[4]=.4;f[0]=f[0] or ' '
json.dump(j,open('sheets.json','w'))
def L(h):
    v=[int(h[i:i+2],16)/255 for i in(1,3,5)];v=[x/12.92 if x<=.03928 else((x+.055)/1.055)**2.4 for x in v];return .2126*v[0]+.7152*v[1]+.0722*v[2]
c=lambda a,b:round((max(L(a),L(b))+.05)/(min(L(a),L(b))+.05),1)
print(c('#ffb9d6','#0b6236'),c('#0a3d25','#ff6fae'),c('#c92a55','#ffe7d6'))
