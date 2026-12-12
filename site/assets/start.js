(() => {
  'use strict';
  const start = document.querySelector('#first-task');
  if (!start) return;
  const one = selector => document.querySelector(selector);
  const all = selector => Array.from(document.querySelectorAll(selector));
  const meta = document.documentElement;
  const languageKey = 'ai-china-content-commerce-handbook/locale';
  const query = new URLSearchParams(location.search);
  const valid = value => ['zh','en'].includes(value) && value;
  let saved;
  try { saved = localStorage.getItem(languageKey); } catch {}
  const preferred = (navigator.languages || [navigator.language]).find(s => /^(en|zh)\b/i.test(s));
  let lang = valid(query.get('lang')) || valid(saved) || (/^zh/i.test(preferred || navigator.language) ? 'zh' : 'en');
  const say = (cn,en) => lang === 'en' ? en : cn;
  const menu = one('.deck-menu');
  document.addEventListener('keydown', e => {
    if(e.key === 'Escape' && menu.open) { menu.open = false; menu.querySelector('summary').focus(); }
  });
  document.addEventListener('click', e => {
    if(!menu.contains(e.target) || e.target.closest('a')) menu.open = false;
  });
  document.addEventListener('focusin', e => { if(!menu.contains(e.target)) menu.open = false; });
  let timer = 0;
  function tell(message) {
    const el = one('#deck-toast');
    el.textContent = message;
    clearTimeout(timer);
    timer = setTimeout(() => { el.textContent = ''; },3200);
  }
  async function copy(value, success) {
    try { await navigator.clipboard.writeText(value); tell(success); return true; }
    catch {
      const modal = one('#deck-copy'), input = modal.querySelector('textarea');
      input.value = value;
      if (!modal.showModal) { window.prompt(say('请手动复制','Copy manually'),value); return; }
      modal.showModal();
      input.focus(); input.select();
    }
  }
  one('[data-copy-id]')?.addEventListener('click',() => copy('AIPMAndy',say('已复制微信号 AIPMAndy','WeChat ID copied · AIPMAndy')));
  const choices = all('[data-pick]');
  const options = ['hook','test','close'];
  let position = Math.max(0,options.indexOf(query.get('shot')));
  function choose(index) {
    position = index;
    start.dataset.step = index;
    choices.forEach((b,i) => b.setAttribute('aria-pressed',String(i === index)));
    all('[data-panel]').forEach(n => n.hidden = Number(n.dataset.panel) !== index);
    paint();
  }
  choices.forEach((el,i) => el.addEventListener('click',() => choose(i)));
  function publicLink(){
    const target = new URL(one('link[rel="canonical"]').href);
    target.searchParams.set('lang',lang);
    target.searchParams.set('via','share');
    if(options[position]) target.searchParams.set('shot',options[position]);

    return target.toString();
  }
  all('[data-share]').forEach(btn => btn.addEventListener('click',() => copy(publicLink(),say('分享链接已复制','Share link copied'))));
  const localized = ['AI 内容电商手册 · 从选品到第一单','China commerce with AI · From sample to sale'];
  function language(){
    meta.lang = say('zh-CN','en');
    document.title = localized[Number(lang==='en')];
    one('meta[name="description"]').content = say('用三镜头分镜表策划产品短视频。查阅 30 章教程、37 个有出处的案例与 AI 提示词，测算自营、达人和服务商的真实成本。','Plan a three-shot product video, compare 37 documented examples and estimate costs for merchants, affiliates or agencies.');
    one('[data-language]').setAttribute('aria-label',say('EN · Switch to English','中文 · 切换至中文'));
    all('[data-english]').forEach(n => {
      if(!n.dataset.chinese) n.dataset.chinese=n.textContent;
      n.textContent = say(n.dataset.chinese,n.dataset.english);
    });
    all('[data-en-placeholder]').forEach(n => {
      if(!n.dataset.zhPlaceholder) n.dataset.zhPlaceholder = n.placeholder;
      n.placeholder = say(n.dataset.zhPlaceholder,n.dataset.enPlaceholder);
    });
    choose(position);
  }
  one('[data-language]').addEventListener('click',() => {
    lang = say('en','zh');
    try { localStorage.setItem(languageKey,lang); } catch {}
    if(query.has('lang') && location.protocol !== 'file:') {
      const url = new URL(location.href);
      url.searchParams.set('lang',lang); history.replaceState(history.state,'',url);
    }
    language();
  });
  function paint() {}
  language();
  // Entries and draft text live in this page only. Event names carry no input values.
  function installWorksheet(config) {
    const panel=one('#worksheet');
    if(!panel)return;
    const by=id=>one('#wk-'+id);
    const inputs=all('#wk-form input');
    const text=v=>Array.isArray(v)?say(...v):v;
    const example=()=>config.example.map(text);
    const form=by('form'), request=by('ask');
    const source=query.get('via')==='share'?'share':!document.referrer?'direct':document.referrer.startsWith(location.origin+'/')?'internal':'referral';
    const events=Object.create(null);
    function record(action){
      events[action]=(events[action]||0)+1;
      panel.dispatchEvent(new CustomEvent('freekit:activity',{bubbles:true,detail:{source,action,count:events[action],tool:config.code}}));
    }
    const invalidLink=query.has('exercise')&&query.get('exercise')!=='1';
    let current=position;
    let usedExample=false, complete=false, changed=false, resultText='';
    const drafts=new Map();
    const labels=()=>Array.isArray(config.form[0][0])?config.form[position]:config.form;
    const label=()=>config.sections?text(config.sections[position]):
      choices[position]?.innerText.replace(/^\d+\s*/,'').trim()||say('单笔成本','Unit costs');
    const choice=()=>text(config.steps[position]);
    const trimValues=()=>inputs.map(input=>input.value.trim());
    function clearError(where){
      by(where===request?'ask-error':'error').textContent='';
      where.querySelectorAll('[aria-invalid]').forEach(el=>el.removeAttribute('aria-invalid'));
    }
    function error(where,input,message){
      by(where===request?'ask-error':'error').textContent=message;
      input.setAttribute('aria-invalid','true');input.focus();
    }
    function check(){
      clearError(form);
      const vals=trimValues();
      for(let n=0;n<vals.length;n++){
        const raw=vals[n], name=text(labels()[n]), kind=inputs[n].inputMode;
        if(!raw)return error(form,inputs[n],say('请填写「'+name+'」。','Enter a value for “'+name+'”.'));
        if(kind==='numeric'&&(!/^\d{1,9}$/.test(raw)||(!n&&Number(raw)===0)))
          return error(form,inputs[n],say(n?'请输入不超过九位的非负整数。':'样本数须为大于零的整数，最多九位。',n?'Use zero or a positive whole number, up to nine digits.':'Use a positive sample size, up to nine digits.'));
        if(kind==='decimal'&&(!/^\d{1,8}(?:\.\d{1,2})?$/.test(raw)||((!n||config.operation==='orders')&&Number(raw)===0)))
          return error(form,inputs[n],say('请检查「'+name+'」。金额最多八位整数、两位小数，售价和单笔贡献须为正。','Check “'+name+'”. Use up to eight digits and two decimals. Sale price and contribution must be positive.'));
        if(kind==='text'&&raw.length<2)
          return error(form,inputs[n],say('请把「'+name+'」写得更具体。','Add a little detail to “'+name+'”.'));
      }
      if(config.operation==='rate'&&Number(vals[1])>Number(vals[0]))
        return error(form,inputs[1],say('第二项应是第一项的子集，不能超过总数。','The second count cannot exceed the first.'));
      return true;
    }
    function outcome(values){
      const [a,b,c]=values, next=choice();
      return [a, b, [
        say('0–3 秒 · 把'+a+'放在使用场景里，直接问「'+b+'」','0–3s · Show '+a+' in use. Ask “'+b+'”'),
        say('3–12 秒 · 在同一画面示范一次，保留条件和真实结果。','3–12s · Show one test, its conditions and the actual result in one take.'),
        say('12–15 秒 · 说出适用限制，邀请观众提出下一个问题。','12–15s · State a limit and ask what to test next.'),
        next
      ]];
    }
    function draw(){
      const vals=complete?trimValues():example();
      const [headline,basis,items]=outcome(vals);
      const kind=complete&&!usedExample?say('本次结果','Your result'):say('教学示例','Worked example');
      by('label').textContent=kind;
      by('head').textContent=headline;
      by('basis').textContent=basis;

      by('list').replaceChildren(...items.map(item=>{
        const li=document.createElement('li');li.textContent=item;return li;
      }));
      by('feedback').textContent=changed?say('输入已改变。重新提交前显示示例。','Inputs changed. Showing the example until you submit again.'):'';
      resultText=[text(config.title),kind+' · '+label(),headline,basis,...items.map((s,i)=>(i+1)+'. '+s),'',say('练习来源','Exercise')+' · '+one('link[rel="canonical"]').href].join('\n');
    }
    function refresh(){
      clearError(form);clearError(request);
      if(current!==position){
        drafts.set(current,{values:trimValues(),usedExample,complete,changed});
        const old=drafts.get(position);current=position;
        usedExample=!!old?.usedExample;complete=!!old?.complete;changed=!!old?.changed;
        inputs.forEach((input,n)=>input.value=old?.values[n]||'');
        resetPreview();
      }
      labels().forEach((name,i)=>{
        by('label-'+i).textContent=text(name);
        inputs[i].placeholder=say('例如，','e.g. ')+example()[i];
        if(usedExample)inputs[i].value=example()[i];
      });
      by('goal').placeholder=text(config.ask);
      by('choice').textContent=label();
      if(query.has('exercise')){
        by('received').hidden=false;
        by('received').textContent=invalidLink?say('这个版本的链接无法识别。可以从当前示例开始。','Unknown link version. Start with the current example.'):
          say('你打开的是公开练习。用下方示例试一次，或直接填自己的信息。','This is a shared exercise. Try the example or use your own inputs.');
      }
      draw();
      if(!by('preview').hidden)draft();
      one('#deck-toast').textContent='';
      const description=one('meta[name="description"]').content;
      const title=document.title;
      for(const [key,value]of Object.entries({'og:title':title,'og:description':description,'og:locale':say('zh_CN','en_US'),'twitter:title':title,'twitter:description':description})){
        const tag=one('meta[property="'+key+'"],meta[name="'+key+'"]');
        if(tag)tag.content=value;
      }
    }
    function show(){
      draw();
      const output=by('output');
      output.focus({preventScroll:true});
      if(output.getBoundingClientRect().bottom>innerHeight-30||output.getBoundingClientRect().top<85)
        output.scrollIntoView({block:'start'});
    }
    form.addEventListener('input',()=>{
      clearError(form);usedExample=false;changed=changed||complete;complete=false;draw();
    });
    form.addEventListener('submit',event=>{
      event.preventDefault();
      if(!check())return;
      complete=true;changed=false;show();
      record(usedExample?'example':'activation');
      if(!usedExample&&source==='share')record('share_activation');
    });
    by('example').addEventListener('click',()=>{
      clearError(form);
      inputs.forEach((input,i)=>input.value=example()[i]);
      usedExample=true;complete=true;changed=false;show();record('example');
    });
    by('copy').addEventListener('click',async()=>{
      if(await copy(resultText,say('结果已复制','Result copied')))record('result_copy');
    });
    by('download').addEventListener('click',()=>{
      const a=document.createElement('a');
      const file=new Blob(['\uFEFF',resultText],{type:'text/plain;charset=utf-8'});
      const url=URL.createObjectURL(file);
      a.href=url;a.download=languageKey.split('/')[0]+'-exercise.txt';
      a.click();setTimeout(()=>URL.revokeObjectURL(url),10000);
      by('feedback').textContent=say('已请求下载。请查看浏览器下载列表。','Download requested. Check your browser downloads.');
      record('result_download_request');
    });
    by('share').addEventListener('click',async()=>{
      const url=new URL(publicLink());
      url.searchParams.set('via','share');
      url.searchParams.set('exercise','1');
      url.hash='worksheet';
      if(await copy(url.href,say('已复制练习链接，未附带输入内容','Exercise link copied without your entries')))record('exercise_link_copied');
    });
    function resetPreview(){
      clearError(request);by('preview').hidden=true;by('text').value='';
    }
    function draft(){
      const time=by('time').selectedOptions[0].textContent.trim();
      by('text').value=[
        say('Andy 你好，我想咨询','Hi Andy, I’d like to discuss ')+text(config.subject)+' · '+label(),
        say('希望解决的问题','My goal')+' — '+by('goal').value.trim(),
        say('希望开始的时间','Preferred start')+' — '+time,
        say('想先确认适合的服务、交付内容、时间与费用。','Could we confirm the scope, deliverables, timing and fees?'),
        say('练习来源','Exercise')+' · '+one('link[rel="canonical"]').href
      ].join('\n');
      by('text').scrollTop=0;
    }
    request.addEventListener('input',resetPreview);
    request.addEventListener('submit',e=>{
      e.preventDefault();resetPreview();
      if(by('goal').value.trim().length<4)
        return error(request,by('goal'),say('请用一句话写下希望解决的问题。','Describe the specific problem in one sentence.'));
      if(!by('time').value)
        return error(request,by('time'),say('请选择希望开始的时间。','Choose a preferred start time.'));
      draft();by('preview').hidden=false;by('text').focus();by('text').setSelectionRange(0,0);by('text').scrollTop=0;record('brief_ready');
    });
    by('copy-request').addEventListener('click',async()=>{
      if(await copy(by('text').value,say('摘要已复制，尚未发送','Request copied, not sent')))record('brief_copied');
    });
    by('copy-id').addEventListener('click',async()=>{
      if(await copy('AIPMAndy',say('微信号已复制','WeChat ID copied')))record('contact_copy');
    });
    by('offer').addEventListener('click',()=>record('service_open'));
    by('service').addEventListener('toggle',()=>{if(by('service').open)record('consult_interest')});
    one('[data-language]').addEventListener('click',refresh);
    new MutationObserver(()=>{if(current!==position)refresh();}).observe(start,{attributes:true,attributeFilter:['data-step']});
    refresh();record('visit');
    if(source==='share')record('share_open');
  }
  installWorksheet({
  "code": "TAKE 01–03",
  "title": [
    "把一句顾客提问拍成 15 秒",
    "Turn a question into a 15-second shoot"
  ],
  "operation": "shots",
  "form": [
    [
      "商品名称",
      "Product"
    ],
    [
      "顾客最想确认什么？",
      "What does the customer want to know?"
    ]
  ],
  "example": [
    [
      "通勤保温杯",
      "Travel mug"
    ],
    [
      "放进包里会漏吗？",
      "Will it leak inside my bag?"
    ]
  ],
  "subject": [
    "短视频拍摄",
    "Product video"
  ],
  "ask": [
    "例如，想核实哪个镜头能带来咨询",
    "Which shot should I test for enquiries?"
  ],
  "steps": [
    [
      "用顾客原话录两版开头，其余镜头不变。",
      "Try two openings with the same demonstration."
    ],
    [
      "镜头不中断，写清测试条件和局限。",
      "Keep the test in one take and show its limits."
    ],
    [
      "只留一个行动邀请，记录真实提问。",
      "End with one invitation and log real questions."
    ]
  ],
  "sections": null
});

})();

// Original evidence, customer disclosures and source documents stay in Chinese.
(() => {
  const strings = new Map(Object.entries({
  "暂无匹配结果，请换个关键词。": "No matches. Try another keyword.",
  "清除筛选": "Clear filters",
  "按手里的资源选路线": "Choose a route based on what you have",
  "选一个最接近你的角色，查看第一步、门槛和风险。": "Pick your closest match to see the first step, requirements and main risk.",
  "正在加载路径…": "Loading routes…",
  "30 章，一章一个实际交付物": "30 lessons, each with something to make",
  "包括做什么、验证什么、失败怎么办；每章另有独立可访问页面。": "Search by topic or stage. Each link opens the full Chinese lesson.",
  "全部阶段": "All stages",
  "37 个公开案例，拆解可复制动作": "37 documented business cases",
  "来源于平台官方、上市公司披露或媒体采访。收入、GMV 与 AI 因果均分开标注。": "These Chinese case notes distinguish reported sales from net profit and evidence of AI use.",
  "全部平台": "All platforms",
  "只看披露 AI 应用": "Only cases that disclose AI use",
  "注：平台案例可能带营销选择偏差；绝大多数未披露成本、投流、退款与利润。AI“参与”不代表AI造成全部增长。": "Featured cases can be selective. Most omit costs and returns. AI use alone does not establish causation.",
  "利润计算器：赚的是不是自己的钱": "What does each sale contribute?",
  "三种模型分别测算。初始数字均是教学假设，未填写的成本不会当成零，订单/客户数只接受整数。导出 CSV 便于回到真实后台逐项核验。": "Choose a business model. Figures are examples. Fill every cost and enter whole order counts. Download the breakdown for comparison.",
  "商家自营": "Merchant",
  "达人佣金": "Affiliate",
  "B端服务商": "Agency",
  "商家自营模型": "Merchant model",
  "模型是决策演算，不是收入预测。未包含税务、借款利息和平台未明确费用；特殊费用必须额外填入。": "This is a scenario, not a forecast. Add any extra costs. Tax, interest and undisclosed fees are excluded.",
  "复制本次测算": "Copy estimate",
  "下载测算明细 CSV": "Download CSV",
  "压力测试": "Stress test",
  "：商家模式会自动展示退款率翻倍、广告成本增加50%的净贡献变化。净贡献为负时先停止扩大投入。": " · For merchants, double refunds and raise ad costs by 50%. Review any negative result before expanding.",
  "26 个拿来就用的 AI 指令": "26 AI prompts",
  "每个 Prompt 要求输入真实原始资料，AI 不会凭空知道平台佣金、样品质量或用户反馈。": "Use real evidence. Copy the Chinese prompt and add your own fees, product observations and customer feedback.",
  "全部类型": "All types",
  "照着做 30 天，每天留下证据": "30 days of practical work",
  "这里的完成率只记录动作是否完成，不等于赚到了钱。进度仅保存在你的浏览器。": "Completion tracks work only. Progress stays in this browser.",
  "0 / 30 完成": "0 / 30 complete",
  "选择一天查看需要提交的证据。": "Choose a day for the evidence required.",
  "导出打卡 CSV": "Export progress CSV",
  "先拿证据": "Start with evidence",
  "每个动作都要有实物、真实评论、后台数据或授权记录。": "Use real products, customer feedback, order data or permission records.",
  "用 AI 提效": "Where AI helps",
  "AI 帮你研究、编写脚本、整理素材、分析数据，不伪造产品与成交。": "Use AI to organize research, scripts and results. Keep product and sales claims verifiable.",
  "先算钱再放大": "Count costs before scaling",
  "GMV、到账与净利润分开，退货、流量费用、人工都计算进去。": "Separate GMV, receipts and profit. Include returns, acquisition and labor.",
  "官方入口与证据账本": "Rules and original sources",
  "重要规则以官方原文、平台当前后台为准。下方明确显示原始来源台账日期，不代表今天重新核实；历史商业案例只复刻动作，不复制收入数字。": "Check current terms with each platform. Dates indicate when the original records were compiled.",
  "MEET THE AUTHOR · AI 酋长 Andy": "Meet Andy",
  "需要把 AI 内容电商落到自己的业务？": "Want help with your store?",
  "这份开源手册始终免费。如果你正在做抖音、小红书、快手、视频号的内容电商，想用 AI 改进内容生产或找人一起梳理商业路径，欢迎联系我。": "The handbook stays free. Contact Andy for help applying the material to your own commerce operation.",
  "个人微信：": "WeChat",
  "访问个人官网 ↗": "Personal site ↗",
  "访问星觉科技官网 ↗": "Company site ↗",
  "复制微信号 AIPMAndy": "Copy WeChat ID AIPMAndy",
  "查看咨询与陪跑服务 →": "Consulting services →",
  "写个人资源盘点": "List resources",
  "确定1个主平台": "Pick a platform",
  "选择1条商业模型": "Choose a model",
  "收集20条真实需求": "Collect 20 needs",
  "补充10条购买反对理由": "List ten objections",
  "列出10个候选SKU/服务方案": "List ten offers",
  "筛选3个候选，算经济账": "Compare three margins",
  "样品/服务能力验收": "Check samples",
  "建立商品事实卡": "Verify facts",
  "发布第一条真实演示": "Post a demo",
  "制作第二版对比内容": "Test a comparison",
  "发布第三条问题解答": "Answer a question",
  "补充详情页FAQ": "Update the FAQ",
  "设计直播或买手试验": "Plan a live test",
  "首次14天复盘": "Review two weeks",
  "梳理供应商与售后承诺": "Check supplier terms",
  "修复一个漏斗瓶颈": "Fix one bottleneck",
  "测试商品页版本": "Test the listing",
  "提交3位达人/商家合作邀约": "Invite three collaborators",
  "执行一次真实线上答疑": "Host a Q&A",
  "完成第一次成本复核": "Check actual costs",
  "做小预算投放条件判断": "Decide on a small ad test",
  "新内容素材再生产": "Reuse footage",
  "跟踪退货与客户反馈": "Review returns",
  "复盘内容→商品卡数据": "Check product clicks",
  "复盘用户复购可能性": "Look for repeat intent",
  "如果走服务商：交4周提案": "Propose a pilot",
  "建立可复用内容SOP": "Write a repeatable process",
  "进行压力测试与红队复盘": "Run a stress test",
  "给出继续/暂停/转型决定": "Continue, pause or adjust",
  "路径诊断": "Choose a route",
  "平台选择": "Pick a platform",
  "30条购买意图编码": "Classify 30 buying signals",
  "竞品内容拆解": "Study competing content",
  "选品反方评审": "Challenge a product idea",
  "供应商邮件/微信提纲": "Draft a supplier enquiry",
  "商品实拍脚本": "Film a product script",
  "三开头A/B测试": "Test three openings",
  "小红书笔记": "Write a Xiaohongshu post",
  "抖音短视频": "Plan a Douyin clip",
  "快手直播切片": "Edit a Kuaishou highlight",
  "视频号客户问答": "Answer a WeChat question",
  "淘宝详情页答疑": "Explain a Taobao listing",
  "直播60分钟台本": "Run a 60-minute live session",
  "直播反对意见": "Address live objections",
  "商品合规事实检查": "Check product claims",
  "AI标识判断": "Review AI labeling",
  "客服知识库提取": "Build support notes",
  "差评原因分类": "Group negative reviews",
  "周复盘分析": "Review the week",
  "广告测试计划": "Plan an ad test",
  "断货与退货压力测试": "Model stockouts and returns",
  "达人合作邀约": "Invite a creator",
  "B端客户诊断": "Diagnose a business need",
  "服务商试点提案": "Propose a pilot",
  "30天执行教练": "Plan a month of practice",
  "有表达能力、没货": "Creator without inventory",
  "有现成好商品": "Merchant with a product",
  "实体店/老客户": "Shop with existing customers",
  "工厂/产地资源": "Manufacturer or supplier",
  "会AI、会做内容": "AI content provider",
  "已有垂直IP/知识内容": "Specialist or educator",
  "选一个有真实使用证据的商品，输出3条内容并记录商品点击": "Choose a sample you can test. Record one real demonstration before linking a product.",
  "筛3款、买样、算出真实单笔贡献，再发布内容": "Choose one item with a known cost, stock level and return policy. Rehearse the order.",
  "采访10个已同意客户的常见问题，制作1条解决问题的视频": "Ask existing customers what they needed to know before visiting. Answer one question on video.",
  "拍一条原料→工艺→成品→质检的真实视频并上架1个SKU": "Photograph a real sample and document minimum order, lead time and quality limits.",
  "找1家真实商户，用公开信息做诊断+3条样片/脚本，提交4周试点提案": "Create a sample video for one merchant and agree on the scope of a pilot.",
  "收集粉丝真实购买问题，选3个匹配SKU征求反馈": "Start from a frequent audience question. Offer one small, verifiable outcome.",
  "支付订单数": "Paid orders",
  "客单价 ¥": "Order value ¥",
  "每保留订单采购成本 ¥": "Product cost per kept order ¥",
  "每原订单发货成本 ¥": "Shipping per original order ¥",
  "每原订单包材成本 ¥": "Packaging per order ¥",
  "退款比例 %": "Refund rate %",
  "平台费率 %": "Platform fee %",
  "达人/分销佣金 %": "Affiliate commission %",
  "每退款订单额外损耗 ¥": "Loss per returned order ¥",
  "广告总成本 ¥": "Total ad spend ¥",
  "人工成本 ¥": "Labor ¥",
  "其他固定费用 ¥": "Other fixed costs ¥",
  "结佣比例 %": "Commission %",
  "样品成本 ¥": "Sample cost ¥",
  "内容制作成本 ¥": "Production cost ¥",
  "投流成本 ¥": "Promotion ¥",
  "其他费用 ¥": "Other costs ¥",
  "付费客户数": "Paying clients",
  "单客户服务费 ¥": "Fee per client ¥",
  "单客户交付工时": "Hours per client",
  "每小时人工成本 ¥": "Hourly cost ¥",
  "单客户外包成本 ¥": "Outsourcing per client ¥",
  "工具月费 ¥": "Monthly tool fees ¥",
  "客户获客费用 ¥": "Acquisition spend ¥",
  "打开完整实操步骤 →": "Read the lesson →",
  "查看完整拆解 →": "Full analysis →",
  "原始来源 ↗": "Source ↗",
  "复制提示词": "Copy prompt",
  "商家自营：付款、退货、物流、获客全部计入": "Merchant · sales, refunds, logistics and acquisition",
  "达人佣金：退货后结佣，再减掉内容成本": "Affiliate · commissions less production costs",
  "B端内容服务：按客户收费减去真实交付成本": "Agency · fees less service costs",
  "净贡献": "Contribution",
  "模型净贡献（税前）": "Contribution before tax",
  "支付GMV（退款前）": "GMV before refunds",
  "扣退款后收入": "After refunds",
  "商品/物流/平台等变动成本": "Variable costs",
  "扣固定费用前贡献": "Before fixed costs",
  "每原支付订单可承受广告成本（含佣金/退款）": "Ad spend limit per paid order",
  "压力测试净贡献（退款翻倍、广告+50%）": "Stress test · double refunds and 50% higher ads",
  "服务总收入": "Service revenue",
  "可结佣订单金额": "Commissionable orders",
  "实得佣金（扣退款后）": "Net commission",
  "交付工时（小时）": "Delivery hours",
  "标记完成": "Mark complete",
  "撤销完成": "Undo",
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
  "30/90天迭代与规模化": "Review at 30 and 90 days",
  "开始学习 ↗": "Read lesson ↗",
  "打开保姆级步骤": "Read the lesson",
  "复制微信号": "Copy ID",
  "公司官网": "Company",
  "个人官网": "Personal site",
  "微信": "WeChat",
  "作者：AI 酋长 Andy": "By Andy",
  "咨询服务": "Consulting",
  "已复制 ✓": "Copied ✓",
  "不可达到": "Not reachable",
  "已保存到当前浏览器。": "Saved in this browser.",
  "按当前假设每单广告后贡献": "Contribution after advertising",
  "当前假设下每单亏损": "Loss per order",
  "当前假设下每单刚好不亏": "Break-even",
  "这一组假设的单笔贡献为正；下一步核对收款、交付、退货和真实订单成本。": "Positive contribution. Check payment, delivery and returns against actual costs.",
  "当前成本结构不能达到你设定的每单目标利润。": "These costs exceed the target margin.",
  "广告获客费吃掉了贡献：先设损失上限，检查真实报价和渠道转化，不要扩大投放。": "Acquisition exceeds available margin. Check the quotes and actual conversion rate before scaling.",
  "广告前单笔贡献已经不为正：先调整售价、供货、物流或费用结构，广告不能修复负贡献。": "There is no contribution before ads. Review product and delivery costs first.",
  "小红书 / 抖音 / 快手（依当前资质）": "Xiaohongshu, Douyin or Kuaishou, if eligible",
  "抖音 / 小红书 / 快手 / 淘宝": "Douyin, Xiaohongshu, Kuaishou or Taobao",
  "视频号 / 抖音 / 小红书": "WeChat Channels, Douyin or Xiaohongshu",
  "抖音 / 快手 / 淘宝 / 小红书": "Douyin, Kuaishou, Taobao or Xiaohongshu",
  "为抖音 / 小红书 / 视频号商家服务": "Merchants on Douyin, Xiaohongshu or WeChat Channels",
  "小红书 / 视频号 / 抖音": "Xiaohongshu, WeChat Channels or Douyin",
  "达人/买手分销：用内容选品，承担样品与制作成本": "Review products for a commission. Budget for samples and production.",
  "自营小店：货权和售后自己承担，利润上限与库存风险都更高": "Run your own shop. Account for stock, service and refunds.",
  "用老客户的真实需求做第一批内容，冷启动靠信任": "Start with questions your current customers already ask.",
  "工厂实拍和产品源头，是AI无法凭空生成的可信差异点": "Show where the product comes from. Film a real process at the factory.",
  "B端电商内容服务：优先卖诊断与可验收试点，不囤货": "Offer a review or a small pilot with an agreed outcome. You need no stock.",
  "建立长期信任后选择符合人群的实物商品，别随意打乱定位": "Choose a product you can test that fits the needs of your existing audience.",
  "进入门槛：具备合法分销权限、拿到样品和佣金确认。最大风险：佣金不足以覆盖拍摄、样品和退货扣佣。": "Confirm distribution rights, samples and commission. Returns can erase the fee you earn.",
  "进入门槛：资质、质量、供货、退换条款可核实。最大风险：GMV高但退款/快递/投流吃掉利润。": "Verify credentials, quality, supply and returns. Check what remains after refunds, delivery and ads.",
  "进入门槛：商品交付、售后与客户使用授权。最大风险：熟人单不能证明公域规模化。": "Check fulfillment terms, aftercare and permission to tell a customer’s story. A personal network may convert differently from a new audience.",
  "进入门槛：授权、生产/销售资质、供应稳定性。最大风险：低价竞争、库存和品控成本。": "Verify permits, production rights and supply. Allow for price pressure, inventory and quality control.",
  "进入门槛：素材授权、分工、基线、交付验收。最大风险：代运营承诺GMV却控制不了商品与投放。": "Agree on rights, roles, a starting point and acceptance tests. Never promise revenue you cannot control.",
  "进入门槛：粉丝同意、商品体验、商业标识。最大风险：无关带货伤害既有信任。": "Get permission, test the product and disclose sponsorship. An unrelated offer can cost you trust.",
  "接下来读：认清四种赚钱模型 → 平台选择：抖音、小红书、快手、视频号、淘宝 → 需求验证：找真实用户问题 → 选品评分与否决项": "Read next · Compare four business models → Choose a Chinese platform → Verify what shoppers ask → Score products and rule out poor fits",
  "接下来读：认清四种赚钱模型 → 平台选择：抖音、小红书、快手、视频号、淘宝 → 需求验证：找真实用户问题 → SKU经济账：售价不是利润": "Read next · Compare four business models → Choose a Chinese platform → Verify what shoppers ask → Calculate unit costs",
  "接下来读：需求验证：找真实用户问题 → SKU经济账：售价不是利润 → 账号开通与经营资质 → 内容账号定位": "Read next · Verify what shoppers ask → Calculate unit costs → Review account eligibility → Position a creator account",
  "接下来读：平台选择：抖音、小红书、快手、视频号、淘宝 → 需求验证：找真实用户问题 → SKU经济账：售价不是利润 → 选品评分与否决项": "Read next · Choose a Chinese platform → Verify what shoppers ask → Calculate unit costs → Score products and rule out poor fits",
  "接下来读：认清四种赚钱模型 → 平台选择：抖音、小红书、快手、视频号、淘宝 → SKU经济账：售价不是利润 → AI研究素材与事实卡": "Read next · Compare four business models → Choose a Chinese platform → Calculate unit costs → Build a product fact sheet with AI",
  "验收证据：资源表含预算、小时、可用素材、货源；不得含猜测收入": "Log budget, time, materials and stock. Omit speculative revenue.",
  "验收证据：截图官方资格/入驻条件，打分5个平台": "Save the official requirements and rate five platforms.",
  "验收证据：明确谁收钱、谁负责退款与履约": "Identify who takes payment, refunds orders and ships.",
  "验收证据：每条记录问题、来源URL/截图、日期": "Record each question, source link or screenshot, and date.",
  "验收证据：把担忧映射到卖点证据": "Match one piece of evidence to each concern.",
  "验收证据：每项有来源与供货/交付联系人": "Include a source and a contact for supply or delivery.",
  "验收证据：用利润计算器跑正常/高退款两情形": "Compare ordinary and high-return scenarios.",
  "验收证据：至少一项实测作品，收集可验证证据": "Keep proof from at least one real product test.",
  "验收证据：已证实/待确认两栏，不填假评价": "Separate verified details from open questions. Never invent reviews.",
  "验收证据：留草稿、原片、发布链接和标识记录": "Keep the draft, footage, published link and disclosures.",
  "验收证据：只改变一个开头或展示方式": "Change only the opening or the demonstration.",
  "验收证据：收集真实评论与问题": "Collect real comments and questions.",
  "验收证据：把最常见的5个问题写入商品承接页面": "Answer the five most common questions on the product page.",
  "验收证据：资格核验后提交台本/邀约，无法直播则内容替代": "Submit a script or invitation after checking eligibility. Use recorded content if needed.",
  "验收证据：统一口径记录曝光/点击/支付/售后": "Use consistent definitions for views, clicks, payments and service.",
  "验收证据：退货、发货、缺货及赔付责任书面化": "Write down responsibility for returns, delays, stockouts and compensation.",
  "验收证据：曝光低改开头；点击低改货品展示；退款高改预期": "Adjust the opening for low reach, product demo for low clicks or expectations for high returns.",
  "验收证据：改一项标题或规格说明，记录时间窗口": "Change one title or specification and record the comparison period.",
  "验收证据：有回应记录，不制造假合作": "Record actual replies. Never invent a partnership.",
  "验收证据：记录用户问题及标准回复": "Record real questions and standard responses.",
  "验收证据：核对真实佣金、物流与退款": "Reconcile commissions, shipping and refunds.",
  "验收证据：算止损CAC，不能算清则不投": "Calculate an acquisition cost limit before spending.",
  "验收证据：把高频问题改写成两条拍摄脚本": "Write two scripts based on recurring questions.",
  "验收证据：记录退货原因与成本": "Log return reasons and costs.",
  "验收证据：逐条看点击/支付/退款而不是只看播放": "Compare clicks, payments and refunds for each piece.",
  "验收证据：自愿调研5人或用户反馈清单": "Gather voluntary feedback from five people or collate customer comments.",
  "验收证据：对方能看懂范围、价格、验收、边界": "Make scope, price, acceptance and limits clear.",
  "验收证据：模板能交给陌生协作者执行": "Check that a new collaborator can follow the process.",
  "验收证据：流量腰斩、退款翻倍、断货3种情境": "Test half the traffic, double the refunds and a stockout.",
  "验收证据：只根据可查数据做结论，形成90天计划": "Base the decision on records. Draft a 90-day plan.",
  "DAY 1｜写个人资源盘点": "Day 1 · List resources",
  "DAY 2｜确定1个主平台": "Day 2 · Pick a platform",
  "DAY 3｜选择1条商业模型": "Day 3 · Choose a model",
  "DAY 4｜收集20条真实需求": "Day 4 · Collect 20 needs",
  "DAY 5｜补充10条购买反对理由": "Day 5 · List ten objections",
  "DAY 6｜列出10个候选SKU/服务方案": "Day 6 · List ten offers",
  "DAY 7｜筛选3个候选，算经济账": "Day 7 · Compare three margins",
  "DAY 8｜样品/服务能力验收": "Day 8 · Check samples",
  "DAY 9｜建立商品事实卡": "Day 9 · Verify facts",
  "DAY 10｜发布第一条真实演示": "Day 10 · Post a demo",
  "DAY 11｜制作第二版对比内容": "Day 11 · Test a comparison",
  "DAY 12｜发布第三条问题解答": "Day 12 · Answer a question",
  "DAY 13｜补充详情页FAQ": "Day 13 · Update the FAQ",
  "DAY 14｜设计直播或买手试验": "Day 14 · Plan a live test",
  "DAY 15｜首次14天复盘": "Day 15 · Review two weeks",
  "DAY 16｜梳理供应商与售后承诺": "Day 16 · Check supplier terms",
  "DAY 17｜修复一个漏斗瓶颈": "Day 17 · Fix one bottleneck",
  "DAY 18｜测试商品页版本": "Day 18 · Test the listing",
  "DAY 19｜提交3位达人/商家合作邀约": "Day 19 · Invite three collaborators",
  "DAY 20｜执行一次真实线上答疑": "Day 20 · Host a Q&A",
  "DAY 21｜完成第一次成本复核": "Day 21 · Check actual costs",
  "DAY 22｜做小预算投放条件判断": "Day 22 · Decide on a small ad test",
  "DAY 23｜新内容素材再生产": "Day 23 · Reuse footage",
  "DAY 24｜跟踪退货与客户反馈": "Day 24 · Review returns",
  "DAY 25｜复盘内容→商品卡数据": "Day 25 · Check product clicks",
  "DAY 26｜复盘用户复购可能性": "Day 26 · Look for repeat intent",
  "DAY 27｜如果走服务商：交4周提案": "Day 27 · Propose a pilot",
  "DAY 28｜建立可复用内容SOP": "Day 28 · Write a repeatable process",
  "DAY 29｜进行压力测试与红队复盘": "Day 29 · Run a stress test",
  "DAY 30｜给出继续/暂停/转型决定": "Day 30 · Continue, pause or adjust",
  "通关条件：当日有可保存、可检查的真实记录": "Complete when you have a record someone can check.",
  "通关条件：以资质和真实证据为准；当天阻塞需记录替代动作": "Confirm eligibility and keep evidence. If blocked, record an alternative.",
  "查看来源 ↗": "Open source ↗",
  "起步": "Start",
  "算账": "Economics",
  "开店": "Shop setup",
  "内容": "Content",
  "增长": "Growth",
  "服务商": "Agencies",
  "实战": "Practice",
  "战略": "Strategy",
  "研究": "Research",
  "供应链": "Supply",
  "直播": "Live sales",
  "审核": "Review",
  "售后": "Support",
  "数据": "Analytics",
  "投放": "Ads",
  "财务": "Finance",
  "合作": "Partners",
  "服务": "Services",
  "抖音": "Douyin",
  "小红书": "Xiaohongshu",
  "快手": "Kuaishou",
  "视频号/微信小店": "WeChat Shop",
  "淘宝直播": "Taobao Live",
  "P01 · 战略": "P01 · Strategy",
  "P02 · 战略": "P02 · Strategy",
  "P03 · 研究": "P03 · Research",
  "P04 · 研究": "P04 · Research",
  "P05 · 研究": "P05 · Research",
  "P06 · 供应链": "P06 · Supply",
  "P07 · 内容": "P07 · Content",
  "P08 · 内容": "P08 · Content",
  "P09 · 内容": "P09 · Content",
  "P10 · 内容": "P10 · Content",
  "P11 · 内容": "P11 · Content",
  "P12 · 内容": "P12 · Content",
  "P13 · 内容": "P13 · Content",
  "P14 · 直播": "P14 · Live sales",
  "P15 · 直播": "P15 · Live sales",
  "P16 · 审核": "P16 · Review",
  "P17 · 审核": "P17 · Review",
  "P18 · 售后": "P18 · Support",
  "P19 · 售后": "P19 · Support",
  "P20 · 数据": "P20 · Analytics",
  "P21 · 投放": "P21 · Ads",
  "P22 · 财务": "P22 · Finance",
  "P23 · 合作": "P23 · Partnerships",
  "P24 · 服务": "P24 · Services",
  "P25 · 服务": "P25 · Services",
  "P26 · 实战": "P26 · Practice",
  "已保存本机打卡记录。": "Progress saved in this browser.",
  "已同步其他页面的打卡记录。": "Progress updated from another tab.",
  "打卡记录已在其他页面变化，请确认当前状态后再操作。": "Another tab changed your progress. Check it before continuing.",
  "进度暂不可读取": "Progress unavailable",
  "暂不可修改": "Editing unavailable",
  "复制失败，请手动复制": "Select the text and copy it manually."
}));
  const previous = new WeakMap();
  const en = () => document.documentElement.lang === 'en';
  function renderText(node) {
    const value=node.nodeValue.trim();
    if (!value) return;
    if(!en()) {
      if(previous.has(node)) {
        node.nodeValue=previous.get(node);
        previous.delete(node);
      }
      return;
    }
    if (previous.has(node) || !/[\u3400-\u9fff]/.test(value)) return;
    const parent=node.parentElement;
    if(!parent || parent.closest('#worksheet,.deck,.deck-mast,#author-links,#deck-toast,#deck-copy,script,style,textarea,pre,code,dialog')) return;
    let translation=strings.get(value);
    if(!translation) {
      const clean=value
        .replace(/^请填写(.+)，缺失项不能自动当作0$/,(_,label)=>'Enter a value for '+(strings.get(label)||label)+'. A blank is not zero.')
        .replace(/^(.+)的格式不正确$/,(_,label)=>'Check the format of '+(strings.get(label)||label)+'.')
        .replace(/^(\d+)\s*章$/,'$1 lessons').replace(/^第\s*(\d+)\s*章$/,'Lesson $1')
        .replace(/^已完成 (\d+ \/ 30) 天$/,'$1 complete').replace(/^(\d+ \/ \d+) (?:已完成|项已完成|项)$/,'$1 complete')
        .replace(/^(\d+\/\d+) (章|例|个)$/,'$1').replace(/^找到 (.+) 张操作卡$/,'$1 cards')
        .replace(/^(\d+) 单$/,'$1 orders').replace(/^([\d.-]+) 元$/,'CNY $1')
        .replace(/^CHAPTER (\d+).*$/,'Lesson $1').replace(/^CH (\d+) · .+$/,'Lesson $1')
        .replace(/^(\d\d-\d\d) \/ .+$/,'Task $1')
        .replace(/^DAY (\d+) \/ .+$/,'Day $1').replace(/^第 (\d+) 天/,'Day $1')
        .replace(/^(\d+)件样本开卖前预备现金.+$/,'Cash reserve for $1 units. Verify the quotes and payout schedule separately.')
        .replace(/(.+)｜第一步$/,(_,name)=>(strings.get(name)||name)+' · First step')
        .replace(/^(\d+) 个动作 · (\d+) 分钟$/,'$1 actions · $2 min');
      if(clean!==value) translation=clean;
    }
    if (!translation) return;
    if (parent.localName==='option'&&!parent.hasAttribute('value')) parent.value=parent.textContent;
    previous.set(node,node.nodeValue);
    node.nodeValue=node.nodeValue.replace(value,()=>translation);
  }
  function render(tree) {
    if(tree.nodeType===Node.TEXT_NODE){renderText(tree);return;}
    if(tree.nodeType!==Node.ELEMENT_NODE) return;
    const walker=document.createTreeWalker(tree,NodeFilter.SHOW_TEXT);
    while(walker.nextNode()) renderText(walker.currentNode);
  }
  function install() {
    document.querySelectorAll('[data-search]').forEach(a=>{
      const title=a.querySelector('h3')?.textContent;
      if(strings.has(title)) a.dataset.search+=' '+strings.get(title).toLowerCase();
    });
    const placeholders={"chapterSearch": "Search lessons", "caseSearch": "Search cases", "promptSearch": "Search prompts"};
    function refresh(){
      render(document.querySelector('main'));
      document.querySelectorAll('footer,aside.author-strip').forEach(render);
      for(const [key,label] of Object.entries(placeholders)) {
        const input=document.getElementById(key);
        if(!input)continue;
        if(!input.dataset.original)input.dataset.original=input.placeholder;
        input.placeholder=en()?label:input.dataset.original;
      }
    }
    refresh();
    document.querySelector('[data-language]').addEventListener('click',refresh);
    const watch = new MutationObserver(records=>{
      if(!en())return;
      records.forEach(record=>record.addedNodes.forEach(render));
    });
    watch.observe(document.querySelector('main'),{subtree:true,childList:true});
  }
  if(document.readyState==='complete') install();
  else window.addEventListener('DOMContentLoaded',install,{once:true});
})();

// Keep large catalogues scannable. Searching or filtering always reveals all matches.
(() => {
  const groups = ["chapterGrid", "caseGrid", "promptGrid"];
  const setup = () => {
    for (const selector of groups) {
      const target = document.querySelector('#'+selector);
      if (!target) continue;
      const list = selector.includes(' ') ? target.parentElement : target;
      const section = list.closest('section');
      const expand = document.createElement('button');
      const limit = 6;
      expand.type = 'button';
      expand.className='browse-catalog';
      list.after(expand);
      if (!list.id) list.id=section.id+'-library';
      expand.setAttribute('aria-controls',list.id);
      let open = false;
      function update() {
        const active = section.querySelector('input[type="search"],input[type="text"]')?.value.trim()
          || Array.from(section.querySelectorAll('select')).some(e => e.selectedIndex>0)
          || section.querySelector('.filters button.active:not(:first-child), .case-pill.active:not(:first-child), .stage-pill.active:not(:first-child), .toolbar input:checked, #cardUnfinished:checked');
        const n = list.children.length;
        const full = !!active || n<=limit || open;
        list.classList.toggle('catalog-condensed',!full);
        expand.hidden=!!active || n<=limit;
        expand.setAttribute('aria-expanded',String(full));
        const en=document.documentElement.lang==='en';
        expand.textContent = full ? (en?'Show fewer ↑':'收起列表 ↑') : (en?'Show all '+n+' ↓':'展开全部 '+n+' 项 ↓');
      }
      expand.addEventListener('click',() => {
        open = !open;
        update();
        if(open) {
          const child = list.children[limit];
          if(child){child.tabIndex=-1; child.focus({preventScroll:true}); child.scrollIntoView({block:'start'});}
        } else {list.scrollIntoView({block:'start'});}
      });
      new MutationObserver(update).observe(list,{childList:true});
      section.addEventListener('input',update);
      section.addEventListener('change',update);
      section.addEventListener('click',e => {if(e.target!==expand)queueMicrotask(update);});
      document.querySelector('[data-language]').addEventListener('click',update);
      update();
    }
  };
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',setup);
  else {window.addEventListener('DOMContentLoaded',setup,{once:true});}
})();
