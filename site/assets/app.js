(function(){'use strict';
const taskTitles = {
  "认清四种赚钱模型": "Compare four business models",
  "内容电商成交公式": "Map the order journey",
  "平台选择：抖音、小红书、快手、视频号、淘宝": "Choose a Chinese platform",
  "需求验证：找真实用户问题": "Verify what shoppers ask",
  "SKU经济账：售价不是利润": "Calculate unit costs",
  "选品评分与否决项": "Score products and rule out poor fits",
  "供应商与样品验收": "Check suppliers and samples",
  "账号开通与经营资质": "Review account eligibility",
  "商品详情页与卖点证据": "Back product claims with evidence",
  "内容账号定位": "Position a creator account",
  "AI研究素材与事实卡": "Build a product fact sheet with AI",
  "AI短视频脚本：一题三拍": "Write three shots for one question",
  "手机拍摄：真实感优先": "Film a hands-on test",
  "AI图片、剪辑与字幕": "Review AI images, edits and captions",
  "小红书图文商品笔记": "Write a Xiaohongshu product note",
  "抖音短视频带货链路": "Connect a Douyin clip to a sale",
  "快手：信任和连续开播": "Plan a Kuaishou live session",
  "视频号：把已有用户带入交易": "Bring existing customers to WeChat Channels",
  "淘宝直播：内容+货架": "Pair Taobao Live with listings",
  "达人带货/买手合作": "Work with creators and buyers",
  "直播首场：60分钟脚本": "Run your first 60-minute livestream",
  "AI客服与售后知识库": "Create a support knowledge base",
  "付费推广：先算止损线": "Set an ad spending limit",
  "指标复盘：从播放到净贡献": "Track views through to contribution",
  "退货、库存和现金流": "Plan cash for returns and inventory",
  "复购与用户价值": "Assess repeat purchases",
  "B端服务：AI电商内容代运营": "Offer content services to merchants",
  "B端交付验收与续约": "Review delivery before renewal",
  "7天完成第一单演练": "Rehearse one order in seven days",
  "30/90天迭代与规模化": "Review at 30 and 90 days"
};
const d=window.HANDBOOK_DATA;const $=q=>document.querySelector(q),el=(tag,cls,txt)=>{let x=document.createElement(tag);if(cls)x.className=cls;if(txt!==undefined)x.textContent=String(txt);return x};const money=n=>(Number(n)||0).toLocaleString('zh-CN',{style:'currency',currency:'CNY',maximumFractionDigits:2});const source=id=>d.sources.find(s=>s.id===id);let selectedRoute='service',calcMode='merchant',calcValues={},lastCalc=null;
const progressKey='china-commerce-progress-v1';
const validDays=new Set(d.plan30.map(day=>day.day));
function readProgress(){
 try{
  const raw=localStorage.getItem(progressKey);
  const values=raw===null?[]:JSON.parse(raw);
  if(!Array.isArray(values)||values.some(day=>!validDays.has(day))||new Set(values).size!==values.length)throw new Error('invalid progress');
  return {ok:true,days:new Set(values)};
 }catch{return {ok:false};}
}
const done=new Set();
function replaceProgress(days){done.clear();days.forEach(day=>done.add(day))}
function anchor(href,text,cls=''){const x=el('a',cls,text);x.href=href;return x}
function asCard(){return el('div','card')}
function renderRoutes(){const box=$('#routeGrid');d.routes.forEach(r=>{const b=el('button','card card-button'+(r.id===selectedRoute?' selected':''));b.type='button';const meta=el('div','meta',r.platform);const t=el('h3','',r.title);const p=el('p','',r.intro);const f=el('div','foot',r.buyer);b.append(meta,t,p,f);b.addEventListener('click',()=>{selectedRoute=r.id;box.querySelectorAll('button').forEach(x=>x.classList.remove('selected'));b.classList.add('selected');renderRouteGuide()});box.append(b)});renderRouteGuide()}
function renderRouteGuide(){const r=d.routes.find(x=>x.id===selectedRoute);const v=$('#routeGuide');v.textContent='';v.append(el('strong','',r.title+'｜第一步'));v.append(el('p','',r.first));v.append(el('p','',`进入门槛：${r.gate}。最大风险：${r.danger}。`));v.append(anchor('#chapters','接下来读：'+r.chapters.slice(0,4).map(id=>d.chapters.find(c=>c.id===id)?.title).join(' → '),'small-link'))}
function filterMap(node,items,fn){
 node.textContent='';
 if(items.length){items.forEach(item=>node.append(fn(item)));return}
 const box=el('div','empty'),message=el('p','','暂无匹配结果，请换个关键词。');
 message.setAttribute('role','status');
 const reset=el('button','btn small','清除筛选');
 reset.type='button';
 reset.addEventListener('click',()=>{
   const section=node.closest('section');
   const input=section.querySelector('input[type="search"]');
   section.querySelector('select').selectedIndex=0;
   const checked=section.querySelector('input[type="checkbox"]');
   if(checked)checked.checked=false;
   input.value='';
   input.dispatchEvent(new Event('input',{bubbles:true}));
   input.focus();
 });
 box.append(message,reset);node.append(box);
}
function renderChapters(){let phase=$('#chapterPhase'),phases=[...new Set(d.chapters.map(x=>x.phase))];phases.forEach(p=>{const o=el('option','',p);o.value=p;phase.append(o)});function go(){const q=$('#chapterSearch').value.toLowerCase(),p=phase.value;const rows=d.chapters.filter(c=>(!p||c.phase===p)&&[taskTitles[c.title],c.title,c.goal,c.core,c.steps.join(' ')].join(' ').toLowerCase().includes(q));$('#chapterCount').textContent=`${rows.length}/${d.chapters.length} 章`;filterMap($('#chapterGrid'),rows,c=>{let a=el('article','card list-card'),top=el('div');top.append(el('div','meta',`CHAPTER ${c.id} · ${c.phase} · ${c.time}`),el('h3','',c.title),el('p','',c.goal),el('div','mini',c.steps[0]));a.append(top);let foot=el('div','foot');foot.append(anchor('chapters/'+c.id+'.html','打开完整实操步骤 →'));a.append(foot);return a})}$('#chapterSearch').addEventListener('input',go);phase.addEventListener('change',go);go()}
function renderCases(){const ps=$('#casePlatform'),platforms=[...new Set(d.cases.map(c=>c.platform))];platforms.forEach(p=>{const o=el('option','',p);o.value=p;ps.append(o)});function go(){const q=$('#caseSearch').value.toLowerCase(),p=ps.value,ai=$('#aiOnly').checked;const rows=d.cases.filter(c=>(!p||c.platform===p)&&(!ai||c.ai_disclosed)&&[c.name,c.play,c.result,c.takeaway].join(' ').toLowerCase().includes(q));$('#caseCount').textContent=`${rows.length}/${d.cases.length} 例`;filterMap($('#caseGrid'),rows,c=>{const s=source(c.source),a=el('article','card list-card case-card'),top=el('div');top.append(el('div','meta',`${c.id} · ${c.platform} · ${c.period}`),el('h3','',c.name),el('div','result',c.result),el('p','mini',c.play),el('p','',`AI：${c.ai}`));a.append(top);let foot=el('div','foot');foot.append(anchor('cases/'+c.id+'.html','查看完整拆解 →'));const link=anchor(s.url,'原始来源 ↗');link.target='_blank';link.rel='noopener noreferrer';foot.append(link);a.append(foot);return a})}[$('#caseSearch'),ps,$('#aiOnly')].forEach(x=>x.addEventListener(x.type==='checkbox'?'change':x.tagName==='INPUT'?'input':'change',go));go()}
async function showCopy(btn,text){
 const previous=btn.textContent;btn.disabled=true;let ok=false;
 try{if(navigator.clipboard&&window.isSecureContext){await navigator.clipboard.writeText(text);ok=true}}catch{}
 if(!ok){const area=document.createElement('textarea');area.value=text;area.setAttribute('readonly','');area.style.position='fixed';area.style.left='-9999px';document.body.append(area);area.select();try{ok=document.execCommand('copy')}catch{}area.remove()}
 btn.textContent=ok?'已复制 ✓':'复制失败，请手动复制';btn.setAttribute('aria-live','polite');
 setTimeout(()=>{btn.textContent=previous;btn.disabled=false},1600);
}
function renderPrompts(){let stage=$('#promptStage');[...new Set(d.prompts.map(x=>x.stage))].forEach(p=>{let o=el('option','',p);o.value=p;stage.append(o)});function go(){const q=$('#promptSearch').value.toLowerCase(),p=stage.value;let rows=d.prompts.filter(x=>(!p||x.stage===p)&&[x.title,x.text].join(' ').toLowerCase().includes(q));$('#promptCount').textContent=`${rows.length}/${d.prompts.length} 个`;filterMap($('#promptGrid'),rows,p=>{let x=asCard();x.append(el('div','meta',`${p.id} · ${p.stage}`),el('h3','',p.title),el('p','',p.text.slice(p.text.indexOf('\n\n')+2,p.text.indexOf('\n\n')+95)+'…'));let btn=el('button','btn small','复制提示词');btn.type='button';btn.style.marginTop='14px';btn.addEventListener('click',()=>showCopy(btn,p.text));x.append(btn);return x})}[$('#promptSearch'),stage].forEach(x=>x.addEventListener(x.tagName==='INPUT'?'input':'change',go));go()}
function renderPlan(){
 const box=$('#planGrid'),detail=$('#dayDetail'),exportBtn=$('#exportProgress');
 const status=el('p','progress-status');status.setAttribute('role','status');status.style.marginTop='12px';box.after(status);
 let selected=d.plan30[0],known=false,action=null;
 d.plan30.forEach(day=>{
  const b=el('button','day');b.type='button';b.append(el('strong'),el('span','',day.title));
  b.onclick=()=>showDay(day);box.append(b);
 });
 function update(){
  $('#progressText').textContent=known?done.size+' / '+d.plan30.length+' 已完成':'进度暂不可读取';
  $('#progressFill').style.width=(known?done.size/d.plan30.length*100:0)+'%';
  [...box.children].forEach((b,i)=>{
   const day=d.plan30[i].day,checked=known&&done.has(day);
   b.classList.toggle('done',checked);b.firstChild.textContent='DAY '+String(day).padStart(2,'0')+(checked?' ✓':'');
   b.setAttribute('aria-pressed',String(day===selected.day));
  });
  if(action){action.disabled=!known;action.textContent=known?(done.has(selected.day)?'撤销完成':'标记完成'):'暂不可修改'}
  exportBtn.disabled=!known;
 }
 function refresh(message=''){
  const state=readProgress();known=state.ok;
  if(known)replaceProgress(state.days);
  status.textContent=known?message:'无法读取打卡记录。原数据未被覆盖；请检查浏览器存储权限或备份后修复记录。';
  update();return state;
 }
 function showDay(day){
  selected=day;detail.textContent='';
  detail.append(el('strong','','DAY '+day.day+'｜'+day.title),el('p','','验收证据：'+day.proof),el('p','','通关条件：'+day.gate));
  action=el('button','btn small');action.type='button';
  action.onclick=()=>{
   const previouslyKnown=known,wasDone=done.has(day.day);
   const current=refresh();
   if(!current.ok)return;
   if(!previouslyKnown||wasDone!==done.has(day.day)){status.textContent='打卡记录已在其他页面变化，请确认当前状态后再操作。';return}
   const next=new Set(done);wasDone?next.delete(day.day):next.add(day.day);
   try{localStorage.setItem(progressKey,JSON.stringify([...next]));}
   catch{status.textContent='保存失败，未标记完成或撤销；请检查存储空间及权限后重试。';return}
   refresh('已保存本机打卡记录。');
  };
  detail.append(action);update();
 }
 showDay(selected);refresh();
 window.addEventListener('storage',event=>{if(event.key===progressKey||event.key===null)refresh('已同步其他页面的打卡记录。')});
 exportBtn.onclick=()=>{
  if(!refresh().ok)return;
  const csv=[['天数','任务','验收证据','完成情况'],...d.plan30.map(day=>[day.day,day.title,day.proof,done.has(day.day)?'完成':'未完成'])];
  downloadCSV('30天执行打卡.csv',csv);
 };
}
function downloadCSV(name,rows){const escapeCell=x=>'"'+String(x??'').replace(/"/g,'""').replace(/^[=+@\-]/,m=>"'"+m)+'"';const csv='\ufeff'+rows.map(r=>r.map(escapeCell).join(',')).join('\r\n');const u=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8'})),a=document.createElement('a');a.href=u;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),500)}
const MODELS={merchant:{name:'商家自营：付款、退货、物流、获客全部计入',fields:[['orders','支付订单数',100],['price','客单价 ¥',99],['cost','每保留订单采购成本 ¥',40],['shipping','每原订单发货成本 ¥',7],['packaging','每原订单包材成本 ¥',1],['refundRate','退款比例 %',12],['platformRate','平台费率 %',4],['affiliateRate','达人/分销佣金 %',0],['returnLoss','每退款订单额外损耗 ¥',5],['ads','广告总成本 ¥',800],['labor','人工成本 ¥',300],['fixed','其他固定费用 ¥',100]]},creator:{name:'达人佣金：退货后结佣，再减掉内容成本',fields:[['orders','支付订单数',60],['price','客单价 ¥',120],['refundRate','退款比例 %',15],['commissionRate','结佣比例 %',15],['samples','样品成本 ¥',150],['content','内容制作成本 ¥',300],['ads','投流成本 ¥',0],['other','其他费用 ¥',50]]},service:{name:'B端内容服务：按客户收费减去真实交付成本',fields:[['clients','付费客户数',2],['fee','单客户服务费 ¥',4500],['hours','单客户交付工时',25],['hourly','每小时人工成本 ¥',80],['outsourcing','单客户外包成本 ¥',600],['tools','工具月费 ¥',300],['acquisition','客户获客费用 ¥',500],['other','其他固定费用 ¥',200]]}};
function calc(){
 const def=MODELS[calcMode],v=$('#calcResults');v.textContent='';v.dataset.copy='';lastCalc=null;
 const copy=$('#copyCalc'),exportBtn=$('#exportCalc');copy.disabled=true;exportBtn.disabled=true;
 try{
  const args={};def.fields.forEach(([id,label])=>{const input=$('#f-'+id),raw=input.value.trim();if(raw==='')throw new RangeError('请填写'+label+'，缺失项不能自动当作0');if(!input.validity.valid)throw new RangeError(label+'的格式不正确');args[id]=Number(raw)});
  const out=window.CommerceModel[calcMode](args);
  const metric=(name,value,cls='')=>{let m=el('div','metric '+cls);m.append(el('span','',name),el('b','',money(value)));return m};
  v.append(metric(calcMode==='service'?'服务总收入':'支付GMV（退款前）',out.gmv),metric(calcMode==='creator'?'可结佣订单金额':'扣退款后收入',out.netRevenue));
  if(calcMode==='merchant'){
   v.append(metric('商品/物流/平台等变动成本',out.variableCost),metric('扣固定费用前贡献',out.contribution));
   v.append(metric('每原支付订单可承受广告成本（含佣金/退款）',out.maxAdPerOrder));
   const stress={...args,refundRate:Math.min(100,args.refundRate*2),ads:args.ads*1.5},result=window.CommerceModel.merchant(stress);
   v.append(metric('压力测试净贡献（退款翻倍、广告+50%）',result.net,result.net>=0?'net':'loss'));
  }
  if(calcMode==='creator')v.append(metric('实得佣金（扣退款后）',out.gross));
  if(calcMode==='service')v.append(metric('交付工时（小时）',out.hours));
  v.append(metric('模型净贡献（税前）',out.net,out.net>=0?'net':'loss'));
  v.dataset.copy=`模型：${def.name}\n输入：${JSON.stringify(args)}\n结果：${JSON.stringify(out)}\n教学假设/用户自填，未经独立核验，不代表真实收入、盈利预测或保证。`;
  lastCalc={mode:def.name,inputs:args,results:out};
  copy.disabled=false;exportBtn.disabled=false;
 }catch(err){v.append(el('p','bad',err.message));}
}
function renderCalc(){const holder=$('#calcFields'),tabs=$('#calcTabs');function mode(next){calcMode=next;tabs.querySelectorAll('button').forEach(b=>b.classList.toggle('active',b.dataset.mode===next));const data=MODELS[next];$('#calcName').textContent=data.name;holder.textContent='';data.fields.forEach(([id,label,def])=>{let field=el('div','field'),l=el('label','',label),x=el('input');l.htmlFor='f-'+id;x.id='f-'+id;x.type='number';x.min='0';x.step=(id==='orders'||id==='clients')?'1':'any';x.value=calcValues[next]?.[id]??def;x.addEventListener('input',()=>{calcValues[next]??={};calcValues[next][id]=x.value;calc()});field.append(l,x);holder.append(field)});calc()}tabs.querySelectorAll('button').forEach(b=>b.onclick=()=>mode(b.dataset.mode));$('#copyCalc').onclick=()=>{if(lastCalc)showCopy($('#copyCalc'),$('#calcResults').dataset.copy)};
 $('#exportCalc').onclick=()=>{if(!lastCalc)return;const rows=[['字段','项目','值'],['说明','数据性质','教学假设/用户自填；非已审计财务数据'],['说明','适用限制','未包含税务、借款利息、未知平台费用，不保证盈利'],['模型','经营模式',lastCalc.mode],...Object.entries(lastCalc.inputs).map(([key,val])=>['输入',key,val]),...Object.entries(lastCalc.results).filter(([,val])=>typeof val==='number').map(([key,val])=>['结果',key,val])];downloadCSV('内容电商经济账-教学测算.csv',rows)};
 mode('merchant')}
function renderSources(){const v=$('#sourceGrid');d.sources.forEach(s=>{const r=el('div','resource'),left=el('div');left.append(el('b','',s.title),el('p','',`${s.id} · 来源台账日期 ${s.date}（非实时核验） · ${s.kind} · ${s.limits}`));const a=anchor(s.url,'查看来源 ↗');a.target='_blank';a.rel='noopener noreferrer';r.append(left,a);v.append(r)})}
$('#statLessons').textContent=d.chapters.length;$('#statCases').textContent=d.cases.length;$('#statPrompts').textContent=d.prompts.length;renderRoutes();renderChapters();renderCases();renderPrompts();renderPlan();renderCalc();renderSources();
// file:// 离线阅读时不让 README 相对路径误导：用户在 GitHub 项目页打开 README。

})();
