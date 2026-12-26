import json,re
def ed(f,*r):
    s=open(f,encoding='utf8').read()
    for a,b in r:
        if a not in s: print('MISSING',f,a[:70])
        s=s.replace(a,b)
    open(f,'w',encoding='utf8').write(s)
ed('tide.html',
 ("bottom:.02em;display:flex;justify-content:space-between","bottom:64px;display:flex;justify-content:space-between"),
 ("min(37vw,80svh)/.9","min(37vw,74svh)/.86"),
 (".d{font-size:min(64vw,33svh);display:block;padding-inline:3vw;line-height:.8;bottom:-.02em}.d .c{position:absolute;right:5vw;top:.02em;height:calc(100% - .06em);width:.26em}.d .c u{width:.26em;height:.26em}.d .c u:first-child{top:.2em}.d .c u:last-child{bottom:.2em}",
  ".d{font-size:min(46.5vw,30svh);padding-inline:3.4vw 5vw;bottom:92px}.d .c{width:.17em;margin-inline:.02em .03em}.d .c u{width:.17em;height:.17em}.d .c u:first-child{top:.08em}.d .c u:last-child{bottom:.03em}.say{max-width:none}"),
 ("a=ph?5:7","a=ph?4:7"),
 ("</style>",".low{position:absolute;z-index:4;left:clamp(16px,2.3vw,32px);bottom:22px;font-size:18px;font-weight:600;color:var(--fg)}@media(max-width:700px){.low{font-size:17px;bottom:24px;max-width:24ch;line-height:1.35}h1{font-size:34px}.say p{font-size:17px}}</style>"),
 ("<svg width=0","<p class=low>Low tide at Saltreath today. High again at 22:30.</p><svg width=0"))
ed('thackle.html',("--soft:light-dark(#50544c,#b9bfb2);--r:8px","--soft:light-dark(#50544c,#b9bfb2);--r:16px"),(".wren{--bg",".wren{--r:22px;--bg"),
 (".hero{padding-bottom:16px}",".hero{padding-bottom:32px;min-height:0;gap:24px}"),
 ("x0=ph?o.width-(W?8:12)","bt=R($('header .btn')),x0=W?bt.r-(ph?24:26):ph?o.width-7"),
 ("let p=`M${x0} 0`","if(W){cl.setAttribute('x',x0-(ph?15:23));cl.setAttribute('y',bt.b-2);cl.setAttribute('width',ph?30:46);cl.setAttribute('height',ph?12:16)}let p=`M${x0} ${W?bt.b:0}`"),
 ("<circle class=drop id=st />","<circle class=drop id=st />${W?'<rect class=drop id=cl rx=5 />':''}"))
ed('leftnote.html',("--r:10px","--r:14px"),
 ("</style>",""".normal .hot,.long .hot{background:var(--mut);color:var(--fg)}.normal .hot .btn:not(.o),.long .hot .btn:not(.o){background:var(--fg);color:var(--bg)}.normal .hot .o,.long .hot .o{color:var(--fg)}.normal .night u,.long .night u{box-shadow:inset 0 0 0 2px currentColor}.normal .night u.n,.long .night u.n{background:currentColor}.normal .hot{min-height:300px}.normal h1{font-size:min(5.4vw,76px);line-height:1;letter-spacing:-.04em;max-width:none}.long h1{font-size:min(4.1vw,58px);line-height:1.06;letter-spacing:-.035em;max-width:19em}@media(max-width:700px){.normal h1{font-size:10.6vw}.long h1{font-size:8.6vw;line-height:1.1}.normal .hot{min-height:0}}</style>"""),
 ("if(Q.get('s')=='quiet')document.documentElement.classList.add('quiet');const q=Q.get('s')=='quiet';","const sx=Q.get('s')||'';if(sx)document.documentElement.classList.add(sx);const q=sx=='quiet',N=sx=='normal',G=sx=='long';"),
 ("'Freezer two is acting up again.'}</h1>","N?'The school wants 40 rolls, not 30.':G?'The driver left the rye flour at the back door again and the bottom two sacks are wet through, so there may not be enough for Wednesday.':'Freezer two is acting up again.'}</h1>"),
 ("'<p>It was 28°F","N?'<p>By 07:30. Tomas: they rang at nine. It’s on the board.</p>':G?'<p>Odile, for you. Written at 23:40.</p>':'<p>It was 28°F"),
 ("'<span class=btn>Ring Reyes</span><span class=\"btn o\">Got it</span>'","N||G?'<span class=btn>Got it</span>':'<span class=btn>Ring Reyes</span><span class=\"btn o\">Got it</span>'"),
 ("Odile. You read it at 22:20.']].map","Odile. You read it at 22:20.']].filter((r,i)=>!(N&&!i)).map((r,i)=>N?[r[0],r[1],r[2],i+1]:[...r,i]).map"),
 ("(([t,h,p],i)=>","(([t,h,p,i])=>"))
ed('valley-b.html',("--r:14px","--r:18px"),(".k{font-size:46vw}",".k{font-size:46vw}.k small{display:none}"))
s=open('valley.html',encoding='utf8').read()
def r(a,b):
    global s
    if a not in s: print('MISSING valley',a[:70])
    s=s.replace(a,b)
r("--r:14px","--r:18px")
r('<div class=foot><p>The bus starts at the station, passes every door and turns round at the top. Resi has all the keys.</p><span class=btn>See the houses</span></div>','<div class=foot><p>The bus starts at the station, passes every door and turns round at the top. Resi has all the keys.</p></div>')
r('<svg class=rd aria-hidden=true>','<form id=se onsubmit="return false"><label><span>Arrive</span><b>Any day</b></label><label><span>Leave</span><b>Any day</b></label><label class=pp><span>People</span><b>2</b></label><span class=btn>Show houses</span></form><svg class=rd aria-hidden=true>')
r('<div class="n num">${h[0]}</div>','<div class=nn><div class="n num">${h[0]}</div><small>${h[0]==4?"minutes by bus":"minutes"}</small></div>')
r(".h:nth-child(odd) .n{text-align:right}",".h:nth-child(odd) .nn{text-align:right}.nn{position:relative;z-index:3}.nn small{display:block;font:600 18px/1.3 Geist;margin-top:14px}")
r(".n,.h:nth-child(odd) .n{font-size:38vw;text-align:left;margin-bottom:-.12em;z-index:4}",".nn,.h:nth-child(odd) .nn{text-align:left;display:flex;align-items:baseline;gap:10px;z-index:4}.n{font-size:34vw}.nn small{margin:0;font-size:16px}")
s=s.replace("</style>","""#se{position:absolute;z-index:4;background:var(--bus);color:#0b3d25;border-radius:26px;padding:10px 12px;display:flex;gap:10px;align-items:stretch;transform:translateY(-50%)}#se label{background:#fffbe0;border-radius:16px;padding:9px 18px;flex:1;min-width:0;display:block}#se label span{display:block;font-size:14px;line-height:1.3}#se label b{font-size:18px;line-height:1.3;font-weight:600;white-space:nowrap}#se .pp{flex:.6}#se .btn{background:#0b3d25;color:#ffe9f0;border-radius:16px;min-height:56px;padding:0 26px}
@media(max-width:700px){#se{border-radius:22px;padding:7px;gap:6px}#se label{padding:6px 10px;border-radius:15px}#se label:nth-child(2){display:none}#se label b{font-size:16px}#se .btn{min-height:52px;border-radius:15px;padding:0 16px}.foot{padding-left:62px}#list{padding-top:0!important}}</style>""",1)
# geometry
r("const big=ph?W*.178:","const big=ph?W*.232:"); r("fs=big*.86,","fs=big*(ph?.8:.86),")
r("p=`M${-big} ${y0+lift*1.6}`,y=y0;const tp=[];","p=ph?'':`M${-big} ${y0+lift*1.6}`,y=y0;const tp=[];let y4;")
r("for(let i=0;i<n;i++){const right","if(ph){const st=big*1.13;texts.forEach((t,i)=>{const Y=y0+st*i,d=`M-60 ${Y+4}C${W*.2} ${Y+4} ${W*.25} ${Y-7} ${W*.5} ${Y}S${W*.8} ${Y+3} ${W+60} ${Y}`;p+=d;tp.push([d,t,16+60-big])});y4=y0+st*3}else for(let i=0;i<n;i++){const right")
r("startOffset=\"${i?0:x+big}\"","startOffset=\"${ph?74:i?0:x+big}\"")
r("{const w=xr-xl;p+=`C${xr-w*.16} ${y} ${xr-w*.3} ${y+lift} ${xr-w/2} ${y}S${xl+w*.16} ${y} ${xl} ${y}`}","{y4=y;p+=`L${xl} ${y}`}")
a=s.index("p+=ph?`C${W+big*2}");b=s.index("let first=true;")
s=s[:a]+"p+=ph?`M${W+60} ${y4}L${big*.9} ${y4}C30 ${y4} 28 ${y4+30} 28 ${y4+big*1.1}`:`C${W*.7} ${y} ${W*.66} ${h.b+20} ${W*.5} ${h.b+30}`;px=ph?28:W*.5;py=ph?y4+big*1.1:h.b+30;const sf=q('#se');sf.style.top=y4+'px';sf.style.left=(ph?12:xl-10)+'px';sf.style.width=(ph?W-24:xr-xl+20)+'px';\n "+s[b:]
r("p+=first?`C","p+=first&&!ph?`C")
r("at(h.b-(ph?4:big*.4),L*.02)","at(ph?y4+big*.8:h.b-big*.4,L*.02)")
r("from=ph?hs-60:","from=ph?hs-W*.32:").__class__
r("to=from+(ph?60:W*.45)","to=from+(ph?W*.36:W*.45)")
r("const A=[],B=[];","let A=[],B=[],out='',prev=null;const flush=()=>{if(A.length)out+='M'+A.join('L')+'L'+B.reverse().join('L')+'Z';A=[];B=[]};")
r("v=Math.hypot(d.x-c.x,d.y-c.y)||1,","v=Math.hypot(d.x-c.x,d.y-c.y)||1;if((prev&&Math.hypot(c.x-prev.x,c.y-prev.y)>60)||v>30){flush();prev=null;if(v>30)continue}prev=c;const ")
r("rb.setAttribute('d','M'+A.join('L')+'L'+B.reverse().join('L')+'Z')","flush();rb.setAttribute('d',out)")
r("free=a>hs||S.some(Y=>Math.abs(c.y-Y)<lift+4&&c.x>xl-2&&c.x<xr+2)","free=a>hs+(ph?20:0)")
a=s.index("window.b0=(");b=s.index("window.bs=big/sm}");s=s[:a]+s[b:]
r("if(scrollY<innerHeight*.35)a=b0+(hs-b0)*Math.pow(scrollY/(innerHeight*.35),1.4);else{","{")
r("scale(${(a<hs?1.5:1)*(ph?.5:1)})`)","scale(${ph?.5:1})`);bus.style.opacity=a>hs+40?1:0")
s=s.replace("hi=L;for(let i=0;i<24;i++){const x=(lo+hi)/2;g1.getPointAtLength(x).y<line?lo=x:hi=x}a=lo","hi=L;for(let i=0;i<24;i++){const x=(lo+hi)/2;g1.getPointAtLength(x).y<line?lo=x:hi=x}a=lo")
open('valley.html','w',encoding='utf8').write(s)
j=json.load(open('sheets.json'))
for k,v in j.items():
    for w in v['rows']:
        if len(w)==4 and w[0][4]==.4:
            for f in w: f[4]=.45 if f[2]==375 else .36
for w in j['small-hotel']['rows'][2]:
    if '&t=dark' not in w[1]: w[1]+='&t=dark'
R=j['places-to-stay']['rows']
for f in R[4]:
    if f[2]==375: f[1]=f[1].replace('off=80','off=400')
R[1]=[[f[0],f[1].replace('%23h6&off=150','%23h4&off=170'),*f[2:]] for f in R[1]]
R[2]=[["The road gets narrow and becomes the list","valley.html?y=430",1440,900,.36],["The small bus shows how far up you have read","valley.html?to=%23h6&off=200",1440,900,.36],["Minute 29: the tarmac ends","valley.html?to=%23h31&off=250",1440,900,.36],["Phone","valley.html?to=%23h31&off=250",375,812,.45]]
r0=j['dashboard']['rows'][0]
def st(cap,q): return [[(cap if i==0 else f[0]),f[1].replace('a=1','s='+q),*f[2:]] for i,f in enumerate(r0)]
r0[0][0]="Only when a note is marked: it can't wait"
j['dashboard']['rows']=[r0,st('A normal morning','normal'),st('All read','quiet'),st('A very long first sentence, never cut','long')]
json.dump(j,open('sheets.json','w'))
def L(h):
    v=[int(h[i:i+2],16)/255 for i in(1,3,5)];v=[x/12.92 if x<=.03928 else((x+.055)/1.055)**2.4 for x in v];return .2126*v[0]+.7152*v[1]+.0722*v[2]
def c(a,b):
    x,y=sorted((L(a),L(b)));return round((y+.05)/(x+.05),1)
print([(n,c(a,b)) for n,a,b in [('thackle','#e2f51f','#14171a'),('thackle soft light','#50544c','#fffef2'),('thackle soft dark','#b9bfb2','#22272c'),('wren','#74e6d0','#052b2a'),('wren soft l','#9fcfc6','#052b2a'),('wren soft d','#1d5550','#a9f5e6'),('hotel sky top','#2a0f52','#8fb4ff'),('hotel at .4','#2a0f52','#e6a8d6'),('hotel dark at .35','#ffe9d2','#7a1c7c'),('hotel soft l','#6b4a74','#ffe7d6'),('hotel soft d','#c3aede','#170b38'),('sunk l','#f0567a','#ffe7d6'),('sunk d','#ff7a59','#170b38'),('road words l','#ffb9d6','#0f7a43'),('road words d','#0c4a2c','#ff6fae'),('varn text l','#0b3d25','#ffb9d6'),('varn text d','#ffd9e8','#0c4a2c'),('bus','#0b3d25','#ffd400'),('left hot','#1b0703','#ff4f2b'),('row p','#66311f','#ffddd3'),('row p d','#e2b7a9','#3f1a10')]])
