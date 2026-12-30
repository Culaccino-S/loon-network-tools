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
  if (path === "/" && method === "GET") return send(200, __PAGE__, true);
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
