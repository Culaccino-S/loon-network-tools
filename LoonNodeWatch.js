// Compare the combined subscription pool on this device. Never refresh subscriptions.
(function(){
  const key="loonboard.watch.V7.names.1", group="手动选择";
  let ended=false;
  function finish(result){if(!ended){ended=true;$done(result||{});}}
  setTimeout(()=>finish({state:"timeout"}),6500);
  const cfg=JSON.parse($config.getConfig()||"{}");
  if(!(cfg.all_policy_groups||[]).includes(group))return finish({state:"group-missing"});
  $config.getSubPolicies(group,raw=>{
    if(ended)return;
    let list;
    try{list=JSON.parse(raw);}catch(_){return finish({state:"invalid"});}
    if(!Array.isArray(list)||!list.length)return finish({state:"empty"});
    const names=list.map(v=>typeof v==="string"?v:v.name).filter(n=>typeof n==="string"&&n.trim()&&n!=="DIRECT"&&n!=="REJECT").sort();
    if(!names.length)return finish({state:"empty"});
    let old={};
    try{old=JSON.parse($persistentStore.read(key)||"{}")||{};}catch(_){}
    const serialize=a=>JSON.stringify(a);
    const store=obj=>$persistentStore.write(serialize(obj),key);
    if(!Array.isArray(old.names)||!old.names.length){
      return finish({state:store({names})?"started":"storage-error",count:names.length});
    }
    if(serialize(old.names)===serialize(names)){
      if(old.pending)store({names});
      return finish({state:"unchanged",count:names.length});
    }
    const diff=(a,b)=>{const bag=b.slice();return a.filter(n=>{const i=bag.indexOf(n);if(i<0)return true;bag.splice(i,1);return false;});};
    const added=diff(names,old.names), removed=diff(old.names,names);
    // Require two consecutive readings for a large drop during a subscription reload.
    if(names.length<old.names.length*0.7&&serialize(old.pending)!==serialize(names)){
      return finish({state:store({names:old.names,pending:names})?"confirm-next":"storage-error"});
    }
    if(!store({names}))return finish({state:"storage-error"});
    const display=rows=>rows.slice(0,3).map(n=>n.replace(/[\r\n]/g," ").slice(0,30)).join("、")+(rows.length>3?" 等 "+rows.length+" 个":"");
    const lines=[];
    if(added.length)lines.push("新增 "+display(added));
    if(removed.length)lines.push("移除 "+display(removed));
    $notification.post("订阅节点变化",old.names.length+" → "+names.length+" 个节点",lines.join("\n"));
    finish({state:"changed",count:names.length,added:added.length,removed:removed.length});
  });
})();
