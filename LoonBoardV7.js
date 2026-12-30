// Loon request handler. The optional local data stays on this device.
(function (request) {
  "use strict";
  const match = String(request.url).match(/^http:\/\/(loonboard\.test|192\.0\.2\.77)(?::80)?(\/[^?#]*)/i);
  if (!match) return $done({});
  const origin = "http://"+match[1].toLowerCase();
  const path = match[2];
  const method = String(request.method || "GET").toUpperCase();
  const headers = {};
  Object.keys(request.headers || {}).forEach(k => { headers[k.toLowerCase()] = String(request.headers[k]); });
  let finished = false;
  function send(status, value, html) {
    if (finished) return;
    finished = true;
    $done({response:{status, headers:{
      "Content-Type":(html ? "text/html" : "application/json") + "; charset=utf-8",
      "Cache-Control":"no-store", "X-Content-Type-Options":"nosniff",
      "X-Frame-Options":"DENY", "Referrer-Policy":"no-referrer",
      "Content-Security-Policy":"default-src 'none'; connect-src 'self'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data:; frame-ancestors 'none'; base-uri 'none'; form-action 'none'"
    },body:html ? value : JSON.stringify(value)}});
  }
  if (path === "/" && method === "GET") return send(200, String.raw`<!doctype html>
<html lang="zh-CN">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-title" content="网络看板">
<meta name="color-scheme" content="light dark">
<title>网络看板</title>
<style>

#board .phone{--paper:light-dark(#f1f4f7,#13181f);--sheet:light-dark(#fff,#222931);--ink:light-dark(#102231,#f1f5f8);--dim:light-dark(#586977,#afbbc8);--line:light-dark(#e4eaef,#35404c);--sea:light-dark(#006f70,#66e3d0);--mint:light-dark(#e0f5f0,#183d3a);--bar:light-dark(#149d90,#57d9be);--warn:light-dark(#975406,#ffc271);--r:19px;margin:auto;max-width:404px;background:var(--paper);color:var(--ink);border:1px solid var(--line);border-radius:31px;box-shadow:0 6px 22px #00162c13;padding:18px 14px 12px;font:14px/1.4 -apple-system,BlinkMacSystemFont,"PingFang SC","Microsoft YaHei",sans-serif;font-variant-numeric:tabular-nums}
#board .phone *{box-sizing:border-box}
#board [hidden]{display:none!important}
#board button{border:0;background:none;color:inherit;font:inherit;padding:0;cursor:pointer}
#board button:active{opacity:.73}
#board :is(h2,h3){color:inherit;margin:0;font-weight:650;line-height:1.36}
#board h2{font-size:21px;letter-spacing:.2px}
#board h3{font-size:15px}
#board .flex,#board .row{display:flex;align-items:center;gap:8px}
#board .row{justify-content:space-between}
#board header{margin:0 5px 14px}
#board small{font-size:12px;line-height:1.5;font-weight:400;color:var(--dim)}
#board .mark{background:var(--sea);color:var(--paper);width:29px;height:29px;border-radius:10px;display:grid;place-items:center}
#board .hero{position:relative;isolation:isolate;overflow:hidden;background:linear-gradient(115deg,#072c43,#0a5968 78%,#10877f);color:#f3ffff;border-radius:var(--r);padding:18px 18px 0}
#board .sky{position:absolute;width:100%;height:100%;inset:0;z-index:-1}
#board .caption{color:#bcdfdf;font-size:12px}
#board .dot{display:inline-block;width:6px;height:6px;background:#62f1c7;border-radius:50%;box-shadow:0 0 0 3px #44ead422;margin:0 3px}
#board .city{font-size:30px;font-weight:620;letter-spacing:1px;line-height:1.25;margin:6px 0 3px}
#board .reading{font-size:13px;color:#e3f9f9;gap:6px}
#board .metrics{display:grid;grid-template-columns:1fr 1fr 1fr;background:#082b40c9;margin:18px -18px 0;padding:11px 0 12px;border-top:1px solid #c0f5ff2b}
#board .metrics>div{text-align:center;font-size:16px;font-weight:550}
#board .metrics>div+div{border-left:1px solid #c0f5ff2b}
#board .metrics .caption{font-weight:400;display:block;margin-bottom:2px}
#board nav{display:grid;grid-template-columns:repeat(4,1fr);margin:10px 0;padding:3px;background:light-dark(#e2e8ed,#0e131a);border-radius:15px}
#board nav button{border-radius:12px;min-height:40px;color:var(--dim);font-size:13px;display:flex;align-items:center;justify-content:center;gap:5px}
#board nav button[aria-pressed=true]{background:var(--sheet);color:var(--sea);font-weight:600;box-shadow:0 1px 4px #0000000d}
#board .box{background:var(--sheet);padding:15px 16px;border-radius:var(--r)}
#board .box+.box{margin-top:10px}
#board .sub{margin-top:13px;font-size:13px}
#board .bar{height:6px;border-radius:6px;background:var(--line);margin:6px 0}
#board .bar div{height:100%;background:var(--bar);border-radius:inherit}
#board .line{padding:11px 0;min-height:48px}
#board .line+.line{border-top:1px solid var(--line)}
#board .line:last-child{padding-bottom:2px}
#board .right{flex:none;text-align:right;color:var(--sea);font-weight:550;font-size:13px}
#board .aux{display:block;font-size:12px;color:var(--dim);margin-top:3px}
#board .choice{display:flex;align-items:center;gap:4px;color:var(--sea);background:var(--mint);padding:0 11px;min-height:32px;border-radius:20px;font-size:12px;font-weight:550}
#board .action{width:100%;border-radius:13px;background:var(--sea);color:var(--paper);min-height:44px;font-weight:600;margin-top:14px}
#board .action:disabled{opacity:.7;cursor:wait}
#board .notice{margin-top:13px;background:var(--mint);color:var(--sea);padding:12px 13px;border-radius:13px;font-size:13px}
#board .switch{appearance:none;flex:none;position:relative;margin:0;background:light-dark(#cdd5dd,#515b65);width:44px;height:26px;border-radius:22px;cursor:pointer}
#board .switch:checked{background:light-dark(#008a75,#168673)}
#board .switch:before{content:"";display:block;width:22px;height:22px;background:white;border-radius:50%;position:absolute;top:2px;left:2px;box-shadow:0 1px 4px #0002}
#board .switch:checked:before{left:20px}
#board footer{font-size:11.5px;color:var(--dim);text-align:center;margin:12px 0 0}
#board .warn{color:var(--warn)}
@container (max-width:350px){
#board .phone{padding:14px 9px 10px}
#board .box{padding:13px 12px}
#board .hero{padding-left:13px}
#board .metrics{margin-left:-13px}
#board nav button{gap:3px;font-size:12px}
}
@media(pointer:coarse){#board nav button,#board .choice{min-height:44px}}

html{background:#f1f4f7;color-scheme:light dark}
body{margin:0}
#board .phone{--paper:#f1f4f7;--sheet:#fff;--ink:#102231;--dim:#586977;--line:#e4eaef;--sea:#006f70;--mint:#e0f5f0;--bar:#149d90;--warn:#975406;box-sizing:border-box;max-width:540px;border:none;box-shadow:none;padding:calc(16px + env(safe-area-inset-top)) 14px calc(20px + env(safe-area-inset-bottom));border-radius:0;font-family:-apple-system,BlinkMacSystemFont,"PingFang SC",sans-serif}
#board nav{background:#e2e8ed}
@media(prefers-color-scheme:dark){
 html{background:#13181f}
 #board .phone{--paper:#13181f;--sheet:#222931;--ink:#f1f5f8;--dim:#afbbc8;--line:#35404c;--sea:#66e3d0;--mint:#183d3a;--bar:#57d9be;--warn:#ffc271}
 #board nav{background:#0e131a}
}
#board .reading{max-width:76%;overflow-wrap:anywhere;color:#fff;text-shadow:0 1px 4px #083c4c}
#board .reading,#board .city{width:fit-content;background:linear-gradient(90deg,#082d4460,transparent)}
#board .val.warn{color:var(--warn)}
#board .score{display:flex;gap:4px;height:8px;overflow:hidden;border-radius:8px;margin:14px 0 6px}
#board .score span{background:var(--bar)}
#board .score span:nth-child(2){background:#dda344}
#board .score span:nth-child(3){background:#cd6564}
#board .summary{font-size:12px;line-height:1.6;color:var(--dim)}
#board .samples{display:flex;gap:6px;flex:none}
#board .samples span{display:inline-block;min-width:30px;text-align:center;font-size:12px;color:var(--sea)}
#board .samples span.miss{color:var(--warn)}
#board .history .row{border-top:1px solid var(--line);padding:10px 0;font-size:13px}
#board .history .row>div:first-child{overflow-wrap:anywhere}
#board #routes .val{font-size:13px}
#board .final{display:block;margin-top:2px;font-size:12px;color:var(--dim)}
#board .expander{display:flex;justify-content:center;align-items:center;min-height:42px;color:var(--sea);width:100%;font-size:13px}
#board .choice svg{height:15px;width:15px}
#board .city{font-size:25px;max-width:78%;overflow-wrap:anywhere}
#board .choice{min-height:40px}
#board nav button{min-height:42px;font-size:14px}
#board .muted{color:var(--dim);font-size:12px;line-height:1.6;margin-top:8px}
#board .val{max-width:60%;overflow-wrap:anywhere;text-align:right;font-size:13px;color:var(--sea)}
#board button,#board summary{touch-action:manipulation}
#board summary{padding:12px 0;color:var(--sea);font-weight:550}
#board input:not(.switch){display:block;min-width:0;width:100%;font:16px inherit;font-size:16px;border:1px solid var(--line);border-radius:9px;color:var(--ink);background:var(--paper);padding:8px;margin-top:5px;height:41px}
#board form label{flex:1;min-width:0;font-size:13px;display:block}
#board form .flex{margin:4px 0 10px}
#board .notice{margin:10px 0}
#board .notice:empty,#board .muted:empty{display:none}
#board .note{padding-top:8px;font-size:13px;line-height:1.6;overflow-wrap:anywhere}
#board .line:last-child{padding-bottom:6px}
#board .action{margin-top:10px}
#board .mark svg{width:21px;height:21px}
#board .switch{background:#a1aab4;-webkit-appearance:none}
#board .switch:checked{background:#008a75}
#board .details{margin-top:9px;font-size:12px;line-height:1.6;color:var(--dim)}
#board .details b{font-size:14px;color:var(--ink)}
#board .plain{color:var(--sea);padding:7px 0}
#board .box{overflow-wrap:anywhere}
#board .metrics>div{font-size:15px}
#board .alert{background:var(--sheet);color:var(--warn)}
#board .row>div{min-width:0}
#board .navhead{gap:4px}
@media(max-width:360px){#board .phone{padding-left:9px;padding-right:9px}#board .box{padding:13px}#board .hero{padding-top:15px}}
</style>
<body id="board">
<main class="phone">
 <header class="row navhead">
  <div class="flex"><span class="mark"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linejoin="round" stroke-width="2"><path d="M1 12H6L10 3L14 21L18 12H23"/></svg></span><h2>网络看板</h2></div>
  <button class="choice" id="refresh">刷新策略</button>
 </header>
 <div class="hero">
  <svg class="sky" viewBox="0 0 380 180" preserveAspectRatio="none" aria-hidden="true">
   <defs>
    <radialGradient id="lh-glow"><stop stop-color="#fbeba7" stop-opacity=".83"/><stop offset=".53" stop-color="#66e7c7" stop-opacity=".38"/><stop offset="1" stop-color="#79ffef" stop-opacity="0"/></radialGradient>
    <linearGradient id="lh-water" x2="0" y2="1"><stop stop-color="#2d9eaa"/><stop offset="1" stop-color="#0b425c"/></linearGradient>
    <linearGradient id="lh-fog"><stop stop-color="#072c43"/><stop offset=".48" stop-color="#072c43" stop-opacity="0"/></linearGradient>
    <pattern id="lh-window" width="5" height="6" patternUnits="userSpaceOnUse"><rect width="2" height="1.4" fill="#ffdc99"/></pattern>
   </defs>
   <ellipse cx="284" cy="60" rx="135" ry="111" fill="url(#lh-glow)"/>
   <circle cx="280" cy="50" r="18" fill="#ffefbc"/>
   <path d="M77 108L151 83 179 67 187 69 208 60 228 73 245 72 267 81 301 63 319 69 348 46 367 54 385 47V119H80Z" fill="#3b989c"/>
   <path d="M95 111L167 78 179 82 198 75 231 87 272 76 304 85 340 68 359 71 380 61V118H93Z" fill="#257886"/>
   <path d="M140 112V95H159V88H166V94H173V83H183V89H191V71H204V95H211V82H218V74H223V77H230V89H244V74H252V85H266V80H277V88H291V69H301V81H312V91H344V82H350V76H365V65H374V73H382V113Z" fill="#14576c"/>
   <path d="M150 111V102H175V90H184V97H200V80H210V99H218V87H226V94H234V50L242 57V67L250 74V104H257V87H265V97H277V90H284V98H293V84H308V100H314L315 55 318 41 321 36H326L329 41 332 55 333 101H340V81H349V96H358V86H368V98H380V113Z" fill="#093c55"/>
   <path d="M234 102V50L250 74V104M234 51V40M242 59V45M234 52L250 101 234 86 249 73M318 97V54L321 39M328 97V54L325 39" fill="none" stroke="#9bebda" stroke-width=".9"/>
   <path d="M176 93H183V108H176ZM201 80H208V97H201ZM258 89H264V107H258ZM294 86H305V108H294ZM342 85H348V106H342ZM359 88H367V108H359Z" fill="url(#lh-window)"/>
   <path fill="url(#lh-water)" d="M95 110H380V157H95Z"/>
   <path stroke="#ffeeac" stroke-width="1.2" opacity=".84" d="M266 111h27m-22 2h16m-20 3h13m4 0h6m-13 3h8m28-7h18m-13 3h9m-6 3h5m-96-6h15m-10 3h6m105-3h12"/>
   <path d="M292 108h23l-5 4h-13Z" fill="#082e41"/><path d="M303 105h-10l10-18ZM305 105h8l-8-14Z" fill="#f69262"/>
   <path d="M162 70Q220 -2 315 25" fill="none" stroke="#b3ffee" stroke-dasharray="3 4" opacity=".8"/>
   <g fill="#b3ffee"><circle cx="315" cy="25" r="3"/><circle cx="315" cy="25" r="7" opacity=".25"/><circle cx="162" cy="70" r="3"/></g>
   <path fill="url(#lh-fog)" d="M0 0H380V180H0Z"/>
  </svg>
  <div class="flex caption"><span class="dot"></span>默认代理 · <span id="mode">读取中</span></div>
  <div class="city" id="group">正在连接 Loon</div>
  <div class="reading" id="node">读取策略组…</div>
  <div class="metrics"><div><span class="caption">全局候选</span><span id="pool">—</span></div><div><span class="caption">全部节点</span><span id="all">—</span></div><div><span class="caption">读取时间</span><span id="clock">—</span></div></div>
 </div>
 <nav aria-label="看板分区">
  <button aria-pressed="true">概览</button><button aria-pressed="false">节点</button><button aria-pressed="false">检测</button><button aria-pressed="false">提醒</button>
 </nav>
 <div id="error" class="notice alert" role="alert"></div>
 <div id="alerts" class="notice alert" aria-live="polite"></div>
 <section>
  <div class="box">
   <div class="row"><h3>服务分流</h3><small>V7 · 策略选择</small></div>
   <div id="routes"></div>
   <button class="expander" id="more" aria-expanded="false">展开其他服务 ↓</button>
   <div class="muted" id="hint" hidden>未手动指定时按 V7 的首选策略显示。实际出口以检测为准。</div>
   <button data-test="exit" class="action">查询默认代理的出口 IP</button>
   <div id="exit" aria-live="polite"></div>
   <div class="muted">点击后向 Cloudflare 查询，IP 只在本页显示。</div>
  </div>
  <div class="box">
   <div class="row"><h3>订阅剩余流量</h3><small>快照 · 非实时</small></div>
   <div id="quotas"></div>
   <div class="muted">刷新策略不会更新用量。未提供总量时仅显示余量，不计算百分比。</div>
  </div>
 </section>
 <section hidden>
  <div class="box">
   <div class="row"><h3>常用策略测速</h3><small>按需检测</small></div>
   <button class="action" data-test="nodes">测速常用 5 组</button>
   <div class="muted">向 Cloudflare 发送 HTTPS HEAD 请求，显示当次响应耗时。不会修改测速周期或策略。</div>
   <div id="speed" aria-live="polite"></div>
  </div>
  <div class="box">
   <div class="row"><h3>三轮测速记录</h3><small id="stamp"></small></div>
   <div id="history"></div>
  </div>
  <div class="box">
   <div class="row"><h3>当前策略组</h3><small>候选数 / 已选节点</small></div>
   <div id="nodes"></div>
  </div>
 </section>
 <section hidden>
  <div class="box">
   <div class="row"><h3>AI 服务</h3><small>AI服务策略组</small></div>
   <div class="muted">ChatGPT、Gemini、Claude 首页。响应状态只代表网页连通性，不能确认账号或模型可用。</div>
   <button class="action" data-test="ai">检测 3 项服务</button>
   <div id="ai" aria-live="polite"></div>
  </div>
  <div class="box">
   <div class="row"><h3>办公直连</h3><small>手动检测 · DIRECT</small></div>
   <div class="muted">只向所选地址发送 HTTP HEAD 请求，不带登录信息，不跟随跳转。非 HTTP 端口可能没有响应。</div>
   <button class="action" data-test="oa" hidden>检测 OA 门户</button>
   <div id="oa" aria-live="polite"></div>
   <button class="action" data-test="office" hidden>检测办公服务器</button>
   <div id="office" aria-live="polite"></div>
  </div>
  <div class="box">
   <div class="row"><h3>分流核对记录</h3><small id="routeTime"></small></div>
   <div class="notice" id="audit"></div>
   <div class="muted">记录来自上次规则模拟，不代表服务当前在线。</div>
  </div>
 </section>
 <section hidden>
  <div class="box">
   <div class="row"><h3>页内提醒</h3><small>仅打开看板时</small></div>
   <label class="line row"><span>流量不足<span class="aux">最近录入的余量低于 20%</span></span><input class="switch" type="checkbox" id="low"></label>
   <label class="line row"><span>订阅到期<span class="aux">到期前 3 天起提示</span></span><input class="switch" type="checkbox" id="due"></label>
   <label class="line row"><span>AI 服务无响应<span class="aux">同一服务连续 3 次手动检测无响应</span></span><input class="switch" type="checkbox" id="fail"></label>
   <div class="muted">提示显示在看板顶部。不会后台轮询或发送系统推送。</div>
  </div>
 </section>
 <footer>Loon · V7 &nbsp; / &nbsp; 本机看板 · 1.3</footer>
</main>
<script>
'use strict';
const q=s=>document.querySelector(s), all=s=>Array.from(document.querySelectorAll(s));
const show=(id,v)=>{q('#'+id).textContent=v};
const el=(tag,cls,value)=>{const e=document.createElement(tag);e.className=cls;e.textContent=value;return e};
const time=t=>new Date(t).toLocaleTimeString('zh-CN',{hour:'2-digit',minute:'2-digit',second:'2-digit',hour12:false});
let data, subs=[], prefs={low:true,due:true,fail:false,errors:{},manual:{}};
try{Object.assign(prefs,JSON.parse(localStorage.getItem('loonboard.v1')||'{}'))}catch(_){}
function save(){try{localStorage.setItem('loonboard.v1',JSON.stringify(prefs))}catch(_){show('error','此窗口不允许保存设置，关闭后会重置。')}}
async function api(path){
 const r=await fetch('/'+path,{method:'POST',headers:{'X-Loon-Board':'v7'},cache:'no-store',credentials:'omit',redirect:'error'});
 if(!r.ok) throw Error('HTTP '+r.status);
 return r.json();
}
function row(parent,a,b,bad){
 const r=el('div','line row','');r.append(el('div','',a),el('span',bad?'val warn':'val',b));parent.append(r);
}
const tabs=all('nav button');
tabs.forEach((b,i)=>b.onclick=()=>{
 tabs.forEach((t,j)=>t.setAttribute('aria-pressed',String(i===j)));
 all('section').forEach((s,j)=>s.hidden=i!==j);
});
function alertList(){
 const list=[];
 subs.forEach(s=>{
  if(prefs.low&&s.total>0&&s.left/s.total<.2)list.push(s.name+' 的余量快照低于 20%');
  if(prefs.due&&s.expiry){
   const d=new Date(s.expiry+'T23:59:59').getTime()-Date.now();
   if(d<3*86400000)list.push(s.name+(d<0?' 已到期':' 将于 '+s.expiry+' 到期'));
  }
 });
 if(prefs.fail)Object.keys(prefs.errors).forEach(k=>{if(prefs.errors[k]>=3)list.push(k+' 连续 '+prefs.errors[k]+' 次无响应')});
 show('alerts',list.join(' · '));
}
all('.switch').forEach(e=>{e.checked=!!prefs[e.id];e.onchange=()=>{prefs[e.id]=e.checked;save();alertList()}});
function quotas(){
 const parent=q('#quotas');parent.replaceChildren();
 subs=[data.snapshot,{...(data.secondaryInfo||{}),name:data.secondary}].map((base,i)=>{
  const s=prefs.manual[i]&&prefs.manual[i].time>=(base.time||0)?prefs.manual[i]:base;
  const wrap=el('div','sub',''),heading=el('div','row','');
  const unit=s.unit||'GiB';
  const balance=s.total?s.left.toFixed(2)+' / '+s.total+' '+unit:Number.isFinite(s.left)?s.left+' '+unit:'未提供余量';
  heading.append(el('b','',s.name),el('span','',balance));
  wrap.append(heading);
  if(s.total){
   const pct=Math.max(0,Math.min(100,100*s.left/s.total));
   const bar=el('div','bar',''),fill=el('div','','');fill.style.width=pct+'%';
   if(pct<20)fill.style.background='#df9541';bar.append(fill);wrap.append(bar);
  }
  if(s.time)wrap.append(el('div','muted',(s.manual?'手动更新':s.fromNode?'订阅节点快照':'订阅快照')+' · '+new Date(s.time).toLocaleString('zh-CN',{hour12:false})+(s.expiry?' · '+s.expiry+' 到期':s.permanent?' · 长期有效':'')));
  const detail=document.createElement('details'),form=document.createElement('form');
  detail.append(el('summary','','手动更新'));
  form.innerHTML='<div class="flex"><label>剩余 GiB<input name="left" type="number" min="0" step="any" inputmode="decimal" required></label><label>总量 GiB<input name="total" type="number" min="0.001" step="any" inputmode="decimal" required></label></div><label>到期日（可选）<input type="date" name="expiry"></label><div class="note warn" role="alert"></div><button class="action">保存到本机</button>';
  form.elements.total.required=false;
  form.elements.total.placeholder='可选';
  form.elements.total.parentElement.firstChild.nodeValue='总量 '+unit;
  form.elements.left.parentElement.firstChild.nodeValue='剩余 '+unit;
  if(Number.isFinite(s.left))form.elements.left.value=String(+s.left.toFixed(3));
  if(s.total)form.elements.total.value=s.total;
  form.elements.expiry.value=s.expiry||'';
  form.onsubmit=event=>{
   event.preventDefault();const f=form.elements, total=+f.total.value,left=+f.left.value;
   if((total&&left>total)||left<0){form.querySelector('.warn').textContent='请检查余量与总量';return}
   prefs.manual[i]={name:s.name,total,left,unit,expiry:f.expiry.value,permanent:!f.expiry.value&&!!base.permanent,time:Date.now(),manual:true};save();quotas();
  };
  detail.append(form);
  if(prefs.manual[i]){
   const reset=el('button','plain','清除手动记录');reset.onclick=()=>{delete prefs.manual[i];save();quotas()};detail.append(reset);
  }
  wrap.append(detail);parent.append(wrap);return s;
 });
 alertList();
}
function historyView(c){
 const container=q('#history');container.replaceChildren();
 container.parentElement.hidden=!c?.tests?.length;
 q('#audit').parentElement.hidden=!c?.routed;
 if(!c?.tests?.length)return;
 const when=new Date(c.time).toLocaleDateString('zh-CN');
 show('stamp',when+' · 快照');show('routeTime',when);
 show('audit',c.routed+' 项分流模拟全部符合预期');
 const count=t=>t.slice(2).filter(Boolean).length;
 const parts=[c.tests.filter(t=>count(t)===3),c.tests.filter(t=>[1,2].includes(count(t))),c.tests.filter(t=>!count(t))];
 const bar=el('div','score','');
 parts.forEach(a=>{const segment=el('span','','');segment.style.flex=a.length;bar.append(segment)});
 container.append(bar,el('div','summary','三轮成功 '+parts[0].length+' · 有波动 '+parts[1].length+' · 均超时 '+parts[2].length));
 container.append(el('div','muted',c.tests.filter(t=>t[1]).length+' 个出口地区已核对。三列为三次响应耗时（ms），横线表示未获得读数。'));
 for(const i of [2,1,0]){
  const section=el('details','history','');section.open=i===2;
  section.append(el('summary','',['三轮均成功','有波动','三轮均超时'][i]+' · '+parts[i].length));
  for(const t of parts[i]){
   const r=el('div','row',''),a=el('div','',t[0]);
   if(t[1])a.append(el('small','final','出口 '+t[1]));
   const s=el('div','samples','');
   for(const v of t.slice(2))s.append(el('span',v?'':'miss',v||'—'));
   r.append(a,s);section.append(r);
  }
  container.append(section);
 }
}
function services(){
 if(!data)return;
 const more=q('#more').getAttribute('aria-expanded')==='true';
 const rows=[['AI 服务',data.ai],['Telegram',data.telegram],['Spotify',data.spotify],['Google',data.google],['YouTube',data.youtube]];
 show('routes','');
 for(const [label,key] of rows.slice(0,more?5:3)){
  const g=data.groups.find(x=>x.name===(key==='默认代理'?data.normal:key));
  row(q('#routes'),label,key);
  if(g?.node)q('#routes').lastElementChild.lastElementChild.append(el('span','final',g.node));
 }
 q('#hint').hidden=!more;show('more',more?'收起 ↑':'展开其他服务 ↓');
}
q('#more').onclick=()=>{const b=q('#more');b.setAttribute('aria-expanded',String(b.getAttribute('aria-expanded')!=='true'));services()};
async function refresh(){
 const b=q('#refresh');b.disabled=true;b.textContent='读取中';show('error','');
 try{
  data=await api('state');
  const group=n=>data.groups.find(g=>g.name===n);
  const count=n=>group(n)?.count??'—';
  show('mode',['全局直连','规则分流','全局代理'][data.mode]||'未知模式');
  show('group',data.normal);show('node',group(data.normal)?.node||(data.normal==='DIRECT'?'直连':'暂未返回所选节点'));
  show('pool',count('全局自动优选'));show('all',count('手动选择'));show('clock',time(data.time));
  for(const [key,label,ports] of [['oa','OA 门户',data.portalPorts],['office','办公服务器',data.officePorts]]){
   const control=q('[data-test="'+key+'"]');
   control.hidden=!ports;control.textContent='检测 '+label+' · '+(ports||'');
  }
  q('#office').parentElement.hidden=!data.portalPorts&&!data.officePorts;
  services();historyView(data.checks);show('nodes','');
  data.groups.forEach(g=>row(q('#nodes'),g.name+' · '+(g.count??'—'),g.node||(g.count===0?'无候选':'未返回选择')));
  ['exit','speed','oa','office','ai'].forEach(id=>show(id,''));
  quotas();
 }catch(_){show('error','未能读取策略。请确认 Loon 已连接，脚本已开启，再点刷新。');if(!data){show('group','连接失败');show('node','等待重试')}}
 finally{b.disabled=false;b.textContent='刷新策略'}
}
q('#refresh').onclick=refresh;
function label(status){
 if(!status)return '无 HTTP 响应';
 if(status===403||status===401)return status+' · 访问受限';
 if(status===429)return '429 · 请求受限';
 if(status>=300&&status<400)return status+' · 重定向';
 return 'HTTP '+status;
}
all('[data-test]').forEach(b=>b.onclick=async()=>{
 const path=b.dataset.test, out=q('#'+(path==='nodes'?'speed':path)), original=b.textContent;
 b.disabled=true;b.textContent='检测中…';out.replaceChildren();
 try{
  const results=await api(path);
  if(path==='exit'){
   const x=results[0];
   if(x.region){
    row(out,'地区 / 请求耗时',x.region+' · '+x.ms+' ms');
    if(x.ip)row(out,'出口 IP',x.ip);
   }else row(out,'未取得出口信息',label(x.status),true);
  }else results.forEach(x=>{
   const ok=x.status>=200&&x.status<400;
   row(out,x.name,(x.reason||label(x.status))+(x.status?' · '+x.ms+' ms':''),!ok);
   if(path==='ai')prefs.errors[x.name]=x.status?0:(prefs.errors[x.name]||0)+1;
  });
  if(path==='ai')save();
  out.append(el('div','muted','本次检测 · '+time(Date.now())));alertList();
 }catch(_){out.append(el('div','note warn','检测未完成，请检查 Loon 连接后重试。'))}
 finally{b.disabled=false;b.textContent=original}
});
refresh();
window.addEventListener('pageshow',e=>{if(e.persisted)refresh()});
</script>
</body>
</html>

`, true);
  if (method !== "POST" || headers["x-loon-board"] !== "v7" ||
      (headers.origin && headers.origin !== origin) ||
      (headers["sec-fetch-site"] && headers["sec-fetch-site"] !== "same-origin"))
    return send(403, {error:"仅限本机看板"});
  const groups = ["全局自动优选","香港优选","美国优选","日本优选","新加坡优选","台湾优选","韩国优选","加拿大优选","欧洲优选","澳洲优选","其他地区","手动选择"];
  const cfg = JSON.parse($config.getConfig() || "{}");
  const names = cfg.all_policy_groups || [];
  let local = {};
  try { local = JSON.parse($persistentStore.read("loonboard.v7.local.1") || "{}") || {}; } catch (_) {}
  function targets(key) {
    const rows = local[key];
    if (!Array.isArray(rows)) return [];
    return rows.slice(0,2).filter(r=>r && typeof r.host==="string" && /^[a-z0-9.-]+$/i.test(r.host) &&
      Number.isInteger(r.port) && r.port>0 && r.port<65536);
  }
  const oa = targets("portal"), office = targets("office");
  const ports = list => list.map(r=>r.port).join(" / ");
  function selected(key) {
    return $config.getSelectedPolicy(key) || (cfg.policy_select || {})[key] || "";
  }
  if (path === "/state") {
    const state = {time:Date.now(), mode:Number(cfg.running_model), groups:[],
      normal:selected("默认代理") || "全局自动优选", ai:selected("AI服务") || "美国优选",
      telegram:selected("Telegram") || "日本优选", spotify:selected("Spotify") || "香港优选",
      google:selected("Google") || "全局自动优选", youtube:selected("YouTube") || "默认代理",
      checks:local.checks || null, snapshot:local.snapshot || {name:"订阅一"},
      secondary:local.secondary || "订阅二", secondaryInfo:local.secondaryInfo || null,
      portalPorts:ports(oa), officePorts:ports(office)};
    const available = groups.filter(n => names.indexOf(n) >= 0);
    let left = available.length;
    if (!left) return send(200, state);
    setTimeout(() => send(200, state), 1600);
    available.forEach(n => {
      const item = {name:n, node:selected(n), count:null};
      state.groups.push(item);
      $config.getSubPolicies(n, text => {
        try {
          const a = JSON.parse(text);
          if (Array.isArray(a)) {
            item.count = a.length;
            if (item.node && !a.some(v => (v.name || v) === item.node)) item.node = "";
            if (!item.node && a.length === 1) item.node = a[0].name || a[0];
          }
        } catch (_) {}
        if (--left === 0) send(200, state);
      });
    });
    return;
  }
  // All targets are fixed. Neither a URL nor a proxy is accepted from the browser.
  const endpoints = {
    "/exit":[["默认代理","https://www.cloudflare.com/cdn-cgi/trace","默认代理"]],
    "/ai":[["ChatGPT","https://chatgpt.com/","AI服务"],["Gemini","https://gemini.google.com/","AI服务"],["Claude","https://claude.ai/","AI服务"]],
    "/oa":oa.map(r=>["OA 门户 · "+r.port,"http://"+r.host+":"+r.port+"/","DIRECT"]),
    "/office":office.map(r=>["办公服务器 · "+r.port,"http://"+r.host+":"+r.port+"/","DIRECT"]),
    "/nodes":groups.slice(0,5).filter(n => names.indexOf(n)>=0).map(n => [n,"https://cp.cloudflare.com/generate_204",n])
  };
  const jobs = endpoints[path];
  if (!jobs || !jobs.length) return send(404,{error:"未找到检测项目"});
  const results = jobs.map(j => ({name:j[0],status:0,ms:null}));
  let left = jobs.length;
  setTimeout(() => send(200, results), 8500);
  jobs.forEach((job,i) => {
    const start = Date.now(), exit = path === "/exit";
    const opts = {url:job[1], node:job[2], timeout:6500, insecure:false,
      "auto-redirect":false, "auto-cookie":false, headers:{"Cache-Control":"no-cache"}};
    function done(err,response,data) {
      const item = results[i];
      item.ms = Date.now()-start;
      item.status = Number(response && response.status) || 0;
      if(!item.status) item.reason=/tls|ssl|certificate/i.test(String(err))?"TLS 连接失败":/timed out|timeout/i.test(String(err))?"请求超时":"无 HTTP 响应";
      if (exit && item.status === 200 && typeof data === "string") {
        const match = data.match(/^loc=([A-Z]{2})\s*$/m), ip = data.match(/^ip=([0-9a-f.:]+)\s*$/im);
        if (match) item.region = match[1];
        if (ip) item.ip = ip[1];
      }
      if (!--left) send(200,results);
    }
    if (exit || path === "/ai") $httpClient.get(opts,done);
    else $httpClient.head(opts,done);
  });
})($request);
