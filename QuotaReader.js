// Read quota labels only. Never fetch, log, or persist a subscription body or URL.
(function () {
  const original = typeof $resource === "string" ? $resource : "";
  const decode = s => {try {return decodeURIComponent(s)} catch (_) {return s}};
  function base64(s) {
    const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
    let buf=0, bits=0, result="";
    for (const ch of s.replace(/-/g,"+").replace(/_/g,"/").replace(/\s/g,"")) {
      if (ch==="=") break;
      const v=chars.indexOf(ch);
      if (v<0) return "";
      buf=(buf<<6)|v; bits+=6;
      if (bits>=8) {bits-=8; result+="%"+((buf>>bits)&255).toString(16).padStart(2,"0");}
    }
    return decode(result);
  }
  function labels(raw) {
    let body=raw.trim();
    if (!body || body.length>4000000) return "";
    if (/^[a-z0-9+/_=\s-]+$/i.test(body)) body=base64(body);
    const found=[];
    for (const line of body.split(/\r?\n/)) {
      let s=line.trim(), name="";
      if (/^vmess:\/\//i.test(s)) {
        try {name=JSON.parse(base64(s.slice(8).split(/[?#]/)[0])).ps||"";} catch (_) {}
      }
      if (!name && s.includes("#")) name=decode(s.slice(s.indexOf("#")+1));
      if (!name && s.includes("=")) name=s.split("=")[0];
      if (!name && s.length<160) name=s;
      if (typeof name==="string" && /流量|重置|到期|过期/.test(name)) found.push(name.slice(0,160));
    }
    return found.join("\n");
  }
  function today(t) {
    const d=new Date(t);
    return Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/86400000;
  }
  function update() {
    if(typeof $resourceType!=="undefined" && Number($resourceType)!==1) return;
    const text=labels(original);
    const left=text.match(/(?:剩余流量|流量剩余|可用流量)[\s:：]*([0-9]+(?:\.[0-9]+)?)\s*([KMGT]i?B)/i);
    if(!left) return;
    const expiry=text.match(/(?:套餐到期|到期时间|过期时间|订阅到期)[\s:：]*(\d{4})[-/.年](\d{1,2})[-/.月](\d{1,2})/);
    const permanent=/(?:长期有效|永久|永不到期|无限期)/.test(text);
    const reset=text.match(/(?:距离下次重置剩余|下次重置|重置剩余|流量重置)[\s:：]*(\d{1,4})\s*天/);
    let arg=typeof $argument==="undefined" ? "" : $argument;
    if(typeof arg==="string" && arg.startsWith("{")){try{arg=JSON.parse(arg)}catch(_){}}
    const pref=String(arg?.slot||arg||"");
    const slot=/^[12]$/.test(pref)?pref:permanent?"2":(reset||expiry)?"1":"";
    if(!slot)return;
    const key="loonboard.usage.v14."+slot;
    let prev={};
    try{prev=JSON.parse($persistentStore.read(key)||"{}")||{}}catch(_){}
    const now=Date.now(), day=today(now);
    const unit=left[2].toUpperCase().replace("IB","iB");
    const item={left:Number(left[1]),unit,time:now,permanent,fromNode:true};
    if(!Number.isFinite(item.left))return;
    if(expiry)item.expiry=expiry[1]+"-"+expiry[2].padStart(2,"0")+"-"+expiry[3].padStart(2,"0");
    if(reset)item.resetDay=day+Number(reset[1]);
    const total=text.match(/(?:总流量|流量总量)[\s:：]*(\d+(?:\.\d+)?)\s*([KMGT]i?B)/i);
    if(total && total[2].toUpperCase()===unit.toUpperCase() && Number(total[1])>=item.left)item.total=Number(total[1]);
    const points=Array.isArray(prev.points)&&prev.unit===unit?prev.points.filter(p=>p.day>=day-7&&p.day<=day):[];
    let p=points[points.length-1];
    if(!p || p.day!==day){
      const continuous=p&&p.day===day-1;
      const start=continuous?p.last:item.left;
      const since=continuous?p.time:now;
      p={day,since,start,last:start,used:0,count:0};
      points.push(p);
    }
    if(item.left>p.last) {p.changed=true;p.since=now;p.start=item.left;}
    else p.used+=p.last-item.left;
    p.count++;p.time=now;p.last=item.left;
    item.points=points;
    $persistentStore.write(JSON.stringify(item),key);
  }
  try{update()}catch(_){}
  $done(original);
})();
