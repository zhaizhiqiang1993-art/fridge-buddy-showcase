(() => {
  'use strict';
  // Presentation prototype: all interactions use temporary, in-memory demo content.
  const $ = (s, root=document) => root.querySelector(s);
  const esc = value => String(value ?? '').replace(/[&<>"']/g, c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const paths = {
    fridge:'<rect x="5" y="2.5" width="14" height="19" rx="3"/><path d="M5 10h14M8.5 6v1m0 7v3"/>',
    list:'<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 3h6v3H9zM9 11h6m-6 5h6"/>',
    plus:'<path d="M12 5v14M5 12h14"/>',minus:'<path d="M5 12h14"/>',
    circlePlus:'<circle cx="12" cy="12" r="9.5"/><path d="M12 7v10M7 12h10"/>',
    back:'<path d="m15 5-7 7 7 7"/>',right:'<path d="m9 6 6 6-6 6"/>',
    camera:'<path d="M8 5 9.5 3h5L16 5h3a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2z"/><circle cx="12" cy="12" r="4"/>',
    voice:'<circle cx="12" cy="12" r="9.5"/><path d="M10 9q3 3 0 6m4-9q6 6 0 12"/><circle cx="7" cy="12" r=".8" fill="currentColor" stroke="none"/>',
    mic:'<rect x="8" y="2" width="8" height="13" rx="4"/><path d="M5 11v1a7 7 0 0 0 14 0v-1M12 19v3m-3 0h6"/>',
    bell:'<path d="M5 16h14l-2-3V9a5 5 0 0 0-10 0v4zM10 20q2 2 4 0M12 2v2"/>',
    check:'<path d="m5 12 4 4L19 6"/>',close:'<path d="m6 6 12 12M6 18 18 6"/>',
    more:'<circle cx="5" cy="12" r="1" fill="currentColor"/><circle cx="12" cy="12" r="1" fill="currentColor"/><circle cx="19" cy="12" r="1" fill="currentColor"/>',
    menu:'<path d="M5 6h14M5 12h14M5 18h14"/>',
    leaf:'<path d="M20 4C7 1 1 10 7 17s16-1 13-13ZM6 20 16 9"/>',
    snow:'<path d="M12 2v20M3.3 7l17.4 10M3.3 17 20.7 7M9 4l3 3 3-3M9 20l3-3 3 3M4 10l1-4 4 1m6 10 4 1 1-4M4 14l1 4 4-1m6-10 4-1 1 4"/>',
    box:'<path d="m3 7 9-4 9 4v12l-9 3-9-3zM3 7l9 4 9-4M12 11v11M8 5l9 4"/>',
    lock:'<rect x="6" y="10" width="12" height="11" rx="2"/><path d="M8 10V6a4 4 0 0 1 8 0v4m-4 4v3"/>',
    send:'<path d="M12 19V5m-6 6 6-6 6 6"/>',
    image:'<rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="8" cy="8" r="1.5"/><path d="m3 17 6-6 4 4 3-3 5 5"/>',
    reset:'<path d="M4 11a8 8 0 1 1 1 6M4 4v7h7"/>',
    settings:'<path d="M4 7h16M4 17h16"/><circle cx="9" cy="7" r="3" fill="currentColor" stroke="none"/><circle cx="16" cy="17" r="3" fill="currentColor" stroke="none"/>'
  };
  const icon = (name,cls='') => `<svg class="icon ${cls}" viewBox="0 0 24 24" aria-hidden="true">${paths[name] || paths.fridge}</svg>`;
  const foods = {
    tomato:{name:'番茄',unit:'个',emoji:'🍅',days:4},berry:{name:'草莓',unit:'盒',image:'berry.webp',days:3},
    milk:{name:'鲜牛奶',unit:'瓶',image:'milk.webp',days:5},broccoli:{name:'西兰花',unit:'颗',image:'broccoli.webp',days:4},
    cheese:{name:'芝士',unit:'盒',image:'cheese.webp',days:12},yogurt:{name:'原味酸奶',unit:'瓶',image:'yogurt.webp',days:7},
    lemon:{name:'柠檬',unit:'个',image:'lemon.webp',days:10},egg:{name:'鸡蛋',unit:'个',emoji:'🥚',days:12},
    shrimp:{name:'虾仁',unit:'盒',emoji:'🍤',days:30,zone:'frozen'},dumpling:{name:'水饺',unit:'袋',emoji:'🥟',days:30,zone:'frozen'}
  };
  const commonKeys=['milk','egg','tomato','broccoli','shrimp','dumpling'];
  const date = (offset=0) => {const d=new Date();d.setDate(d.getDate()+offset);return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;};
  const left = r => Math.round((Date.parse(r.expiry+'T00:00:00Z')-Date.parse(date()+'T00:00:00Z'))/86400000);
  const status = r => left(r)<0?'expired':left(r)<=2?'soon':'fresh';
  const timeLabel = r => {const n=left(r);return n<0?`过期 ${-n} 天`:n===0?'今天到期':n===1?'明天到期':`剩 ${n} 天`;};
  const zoneName = zone => zone==='frozen'?'冷冻':'冷藏';
  const foodName = r => r.name || foods[r.kind]?.name || '新食材';
  const art = (kind,cls='') => foods[kind]?.image?`<img class="food-art ${cls}" src="assets/${foods[kind].image}" alt="" draggable="false">`:`<span class="food-emoji ${cls}" aria-hidden="true">${foods[kind]?.emoji || '🥬'}</span>`;
  let serial=0;
  const draft = (kind,qty=1) => ({id:`demo-${++serial}`,kind,qty,unit:foods[kind]?.unit||'份',zone:foods[kind]?.zone||'cold',expiry:date(foods[kind]?.days||3)});
  const seed = () => [['berry',1,1],['milk',1,2],['broccoli',1,4],['cheese',1,12],['yogurt',2,-1],['egg',6,10],['shrimp',1,12],['dumpling',1,20]].map(([k,q,n])=>({...draft(k,q),expiry:date(n)}));
  let records=seed(),consumed=0,capacityFull=false,toastTimer={};
  const panels = {};
  function panel(id,page){return panels[id]={id,page,filter:'all',zone:'all',open:false,sheet:null,selected:[],messages:[],input:'',reminderQuiet:false,toast:null};}
  panel('primary','home');panel('chat-preview','chat');panel('list-preview','list');panel('reminder-preview','reminder');
  panels['chat-preview'].messages=[{type:'user',text:'3 个番茄，1 瓶牛奶'},{type:'draft',items:[draft('tomato',3),draft('milk',1)]}];
  let overview=true;
  const statusbar=`<div class="statusbar" aria-hidden="true"><span>9:41</span><span class="signals"><svg viewBox="0 0 17 12" fill="currentColor"><rect y="8" width="3" height="4" rx=".7"/><rect x="4.5" y="6" width="3" height="6" rx=".7"/><rect x="9" y="3" width="3" height="9" rx=".7"/><rect x="13.5" width="3" height="12" rx=".7"/></svg><svg viewBox="0 0 18 13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M2 4q7-5 14 0M5 7q4-3 8 0m-5 3q1-1 2 0"/></svg><svg viewBox="0 0 25 12" fill="currentColor"><rect x=".5" y=".5" width="21" height="11" rx="3" fill="none" stroke="currentColor"/><rect x="2.5" y="2.5" width="17" height="7" rx="1.4"/><path d="M23 4q3 2 0 4"/></svg></span></div>`;
  const mark = () => `<span class="brand-mark">${icon('fridge')}</span>`;
  function button(action,label,cls='',content='',attrs=''){return `<button type="button" data-action="${action}" class="${cls}" aria-label="${esc(label)}" ${attrs}>${content||esc(label)}</button>`;}
  function header(p,title){
    if(p.page==='home')return `<header class="app-head"><span class="brand">${mark()}冰箱搭子</span>${button('more','打开菜单','menu-btn',icon('menu'),'aria-haspopup="dialog"')}</header>`;
    const back=p.page==='list'?'':button('home','返回首页','round-btn',icon('back'));
    return `<header class="app-head"><div class="head-left">${back}<h1 class="head-title">${title}</h1></div>${button(p.page==='list'?'add':'more',p.page==='list'?'添加食材':'更多','round-btn',icon(p.page==='list'?'plus':'more'))}</header>`;
  }
  function dock(p){return `<nav class="dock" aria-label="主导航">${button('home','首页',`dock-link ${p.page==='home'?'active':''}`,icon('fridge')+'<span>首页</span>',p.page==='home'?'aria-current="page"':'')}${button('add','添加食材','add-orb',icon('plus'))}${button('list','清单',`dock-link ${p.page==='list'?'active':''}`,icon('list')+'<span>清单</span>',p.page==='list'?'aria-current="page"':'')}</nav>`;}
  const due = () => records.filter(r=>status(r)==='soon').sort((a,b)=>a.expiry.localeCompare(b.expiry));
  function home(p){
    return `${header(p)}<div class="home-date"><span>今天也有好好吃饭。</span><span><i class="dot"></i>一起留住新鲜</span></div><div class="fridge-stage ${p.open?'is-open':''}">
      ${button('toggle-fridge',p.open?'关闭冰箱':'打开冰箱','fridge-toggle',`<img class="fridge-art" src="assets/fridge-${p.open?'open':'closed'}.png" alt="${p.open?'银白冰箱打开，冷藏和冷冻区整齐摆放着食材':'带番茄照片和可爱冰箱贴的银白冰箱'}" draggable="false">`)}
      ${p.open?'':'<span class="fridge-hint">轻点，打开冰箱</span>'}</div>
      <section class="fridge-summary"><div><h2>我家的冰箱</h2><p>共 ${records.length} 样食材</p></div>${button('toggle-fridge',p.open?'关上冰箱':'打开看看','fridge-control')}</section>
      ${capacityFull?button('capacity','查看容量提醒','capacity-alert',icon('box')+' 冰箱有点满，先吃再买吧'):''}
      <div class="insight-row">${button('reminder','查看临期提醒','insight',icon('bell')+`<span><strong>${due().length} 样优先吃</strong><small>让新鲜不被忘记</small></span>`)}${button('capacity','查看冰箱容量',`insight ${capacityFull?'warn':''}`,icon('box')+`<span><strong>${capacityFull?'冰箱快满了':'空间刚刚好'}</strong><small>${consumed?`已吃完 ${consumed} 份食材`:'为下一顿留点余地'}</small></span>`)}</div>${dock(p)}`;
  }
  function list(p){
    const rows=records.filter(r=>(p.filter==='all'||status(r)===p.filter)&&(p.zone==='all'||r.zone===p.zone));
    return `${header(p,'食材清单')}<div class="content-scroll"><p class="page-sub">每一份新鲜，都在这里。</p><div class="filter-tabs" role="group" aria-label="按保质期筛选">${[['all','全部'],['soon','临期'],['expired','已过期']].map(([k,t])=>button('filter',t,p.filter===k?'active':'',`${t}<small>${records.filter(r=>k==='all'||status(r)===k).length}</small>`,`data-filter="${k}" aria-pressed="${p.filter===k}"`)).join('')}</div>
      <div class="list-toolbar"><span>${rows.length} 样食材</span>${button('cycle-zone','切换储存位置','',`${p.zone==='all'?'全部分区':zoneName(p.zone)} ${icon('settings')}`)}</div>
      <div class="food-list">${rows.map(r=>button('detail',`查看${foodName(r)}详情`,'food-row',art(r.kind)+`<span class="food-copy"><strong>${esc(foodName(r))}</strong><small>${r.qty} ${esc(r.unit)} · ${zoneName(r.zone)}</small></span><span class="expiry ${status(r)}">${timeLabel(r)}</span>${icon('right','row-chevron')}`,`data-id="${r.id}"`)).join('')||`<div class="empty">${icon('leaf')}<strong>这里清清爽爽</strong>暂时没有${p.filter==='soon'?'临期':p.filter==='expired'?'过期':''}食材${button('add','添加食材','text-btn')}</div>`}</div></div>${dock(p)}`;
  }
  function chatMessage(m,index){
    if(m.type==='user')return `<div class="message user-message"><div class="user-bubble">${esc(m.text)}</div></div>`;
    if(m.type==='photo')return `<div class="message user-message"><div class="photo-demo"><div class="photo-foods">${art('tomato')}${art('milk')}${art('broccoli')}</div><span>拍照示例</span></div></div>`;
    let content='';
    if(m.type==='draft')content=`<div class="assistant-bubble"><h3>看看是不是这些？</h3>${m.items.map((r,i)=>button('edit-draft',`修改${foodName(r)}`,'draft-row',art(r.kind)+`<span><strong>${esc(foodName(r))}</strong><small>${r.qty} ${esc(r.unit)} · ${zoneName(r.zone)}</small></span><span class="row-detail">修改</span>${icon('right')}`,`data-message="${index}" data-item="${i}"`)).join('')}<div class="draft-footer"><p class="meta">数量、位置和到期日都可以修改</p>${button('confirm-draft','确认入库','primary-btn',`确认入库 · ${m.items.length} 样`,`data-message="${index}"`)}</div></div>`;
    if(m.type==='success')content=`<div class="assistant-bubble success-card"><div class="success-head"><span class="success-check">${icon('check')}</span>${m.items.length} 样食材已入库</div><p class="meta">${m.items.map(foodName).map(esc).join('、')}</p><div class="success-actions">${button('list','查看清单','','查看清单')}${button('undo-add','撤销入库','','撤销',`data-message="${index}"`)}</div></div>`;
    if(m.type==='undone')content='<div class="assistant-bubble"><span class="muted">这次入库已撤销</span></div>';
    if(m.type==='text')content=`<div class="assistant-bubble">${esc(m.text)}</div>`;
    return `<div class="message"><div class="assistant-label">${mark()}冰箱搭子</div>${content}</div>`;
  }
  function chat(p){return `${header(p,'对话入库')}<div class="chat-flow" aria-live="polite">${p.messages.length?`<div class="chat-time">今天 09:41</div>${p.messages.map(chatMessage).join('')}`:`<div class="chat-welcome"><div class="welcome-art">${art('berry')}${art('milk')}${art('broccoli')}</div><h2>新鲜，顺手记。</h2><p>拍一张，说一句，都可以。</p>${button('sample-text','体验文字入库','example-chip',icon('plus')+' 3 个番茄，1 瓶牛奶')}</div>`}</div>
      <div class="composer-wrap"><form class="composer" aria-label="食材输入">${button('photo','拍照添加','',icon('camera'))}<input name="message" aria-label="输入食材和数量" placeholder="发消息..." autocomplete="off" enterkeyhint="send" value="${esc(p.input)}"><button type="button" data-action="${p.input.trim()?'send':'voice'}" class="${p.input.trim()?'send-btn':'voice-btn'}" aria-label="${p.input.trim()?'发送':'语音输入'}">${icon(p.input.trim()?'send':'voice')}</button>${button('common','常用食材','',icon('circlePlus'))}</form></div>`;}
  function reminder(p){
    const list=due();
    return `<div class="lock-top">${icon('lock')}<div class="lock-date">12月3日 星期四</div><div class="lock-time">09:41</div></div><div class="reminder-center"><section class="notification" aria-label="临期提醒"><div class="notify-title">${mark()}<h2>临期提醒</h2><span class="count">${list.length} 项</span><span class="timed">定时提醒</span></div>${p.reminderQuiet?`<div class="quiet-card">${icon('check')}<strong>本次提醒已收起</strong><p>记得照顾好这些新鲜。</p>${button('show-reminder','再次查看','secondary-btn')}</div>`:`<div class="due-list">${list.map(r=>`<div class="due-row">${art(r.kind)}<span class="food-copy"><strong>${esc(foodName(r))}</strong><small>${r.qty} ${esc(r.unit)} · ${timeLabel(r)}</small></span>${button('finish','标记'+foodName(r)+'吃完了','finish-btn',icon('check')+' 吃完了',`data-id="${r.id}"`)}</div>`).join('')||`<div class="empty">${icon('leaf')}<strong>都好好吃掉了</strong>目前没有临期食材</div>`}</div>${button('ack','我知道了','primary-btn')}`}</section></div><div class="lock-footer">${button('home','返回冰箱','unlock',icon('fridge')+' 返回冰箱')}<p>锁屏提醒展示</p></div>`;
  }
  function sheet(p){
    if(!p.sheet)return '';
    let title='',content='';const type=p.sheet.type;
    if(type==='more'){
      title='我的冰箱';content=`<div class="sheet-menu">${button('reminder','临期提醒','menu-item',icon('bell')+'临期提醒'+icon('right','row-chevron'))}${button('capacity','容量提醒','menu-item',icon('box')+'容量提醒'+icon('right','row-chevron'))}${button('common','常用食材','menu-item',icon('plus')+'常用食材'+icon('right','row-chevron'))}</div><p class="meta">展示原型 · 使用预设内容体验交互</p>`;
    }
    if(type==='common'){
      title='常用食材';content=`<p class="sheet-description">常买的，点一下就记好。</p><div class="common-grid">${commonKeys.map(k=>button('select-food',foods[k].name,`common-card ${p.selected.includes(k)?'selected':''}`,`<span class="selection-mark">${p.selected.includes(k)?'✓':'+'}</span>${art(k)}<span>${foods[k].name}</span>`,`data-kind="${k}" aria-pressed="${p.selected.includes(k)}"`)).join('')}</div>${button('add-selected','添加所选食材','primary-btn',`添加${p.selected.length?' · '+p.selected.length+' 样':''}`,p.selected.length?'':'disabled')}`;
    }
    if(type==='photo'){
      title='拍照入库';content=`<p class="sheet-description">用一张照片，记下刚买的新鲜。</p><div class="sample-photo-stage">${art('tomato')}${art('milk')}${art('broccoli')}<div class="scan-corner tl"></div><div class="scan-corner tr"></div><div class="scan-corner bl"></div><div class="scan-corner br"></div></div><p class="meta" style="text-align:center;margin:15px 0 22px">拍照识别效果演示</p>${button('sample-photo','使用这张示例照片','primary-btn',icon('camera')+' 使用示例照片')}`;
    }
    if(type==='voice'){
      title='语音入库';content=`<div class="voice-art">${icon('mic')}</div><div class="voice-demo-wave" aria-hidden="true">${'<i></i>'.repeat(16)}</div><p class="sheet-description" style="text-align:center;margin:18px 0 24px">“三个番茄，一瓶牛奶”</p>${button('sample-voice','体验语音入库','primary-btn','体验这段语音')}<p class="meta" style="text-align:center;margin-top:12px">语音交互示例</p>`;
    }
    if(type==='capacity'){
      title='冰箱容量';content=`<div class="capacity-hero">${icon('box')}<h3>${capacityFull?'冰箱有点满了':'还有刚刚好的空间'}</h3><p>${capacityFull?'先吃掉已有的，再迎接下一份新鲜。':'每一份食材，都值得被好好看见。'}</p></div><div class="capacity-meter ${capacityFull?'full':''}"><span style="width:${capacityFull?94:62}%"></span></div><div class="list-toolbar"><span>冷藏与冷冻</span><span>${capacityFull?'94%':'62%'}</span></div>${button('soon','看看先吃什么','primary-btn')}<div class="settings-row" style="margin:22px 0 0"><span>体验「冰箱塞满」提醒</span>${button('toggle-full','切换塞满状态','switch',' ',`role="switch" aria-checked="${capacityFull}"`)}</div>`;
    }
    if(type==='edit'){
      const r=p.sheet.item;title=p.sheet.draft?'确认食材':'食材详情';
      content=`<form class="detail-form"><div class="sheet-food">${art(r.kind)}<div><strong>${esc(foodName(r))}</strong><p>${zoneName(r.zone)} · ${timeLabel(r)}</p></div></div><div class="fields"><div class="field-row"><label for="qty-${p.id}">数量</label><div class="stepper">${button('minus','减少数量','',icon('minus'))}<input id="qty-${p.id}" name="qty" type="number" min="1" max="99" value="${r.qty}" required><span class="unit">${esc(r.unit)}</span>${button('plus','增加数量','',icon('plus'))}</div></div><div class="field-row"><span>存放位置</span><div class="mini-segment"><label><input type="radio" name="zone" value="cold" ${r.zone==='cold'?'checked':''}><span>冷藏</span></label><label><input type="radio" name="zone" value="frozen" ${r.zone==='frozen'?'checked':''}><span>冷冻</span></label></div></div><div class="field-row"><label for="expiry-${p.id}">到期日</label><input id="expiry-${p.id}" name="expiry" type="date" value="${r.expiry}" required></div></div><p class="date-help">可按包装标注修改</p><p class="form-error" role="alert"></p><button type="submit" class="primary-btn">${p.sheet.draft?'保存':'保存修改'}</button>${p.sheet.draft?'':`<div class="detail-actions">${button('finish','标记吃完了','secondary-btn',icon('check')+' 吃完了',`data-id="${r.id}"`)}</div>`}</form>`;
    }
    if(type==='reset'){
      title='重新体验';content=`<div class="reset-confirm"><p>将四个页面恢复到最初的展示状态。</p>${button('confirm-reset','重置演示','primary-btn')}${button('close-sheet','继续体验','secondary-btn')}</div>`;
    }
    return `<div class="sheet-layer" data-backdrop="true"><section class="sheet" role="dialog" aria-modal="true" aria-label="${title}"><div class="sheet-handle" aria-hidden="true"></div><div class="sheet-head"><h2>${title}</h2>${button('close-sheet','关闭','round-btn',icon('close'))}</div>${content}</section></div>`;
  }
  const views={home,list,chat,reminder};
  function paint(p){
    const root=$('#'+p.id+' .screen'),scrollTop=$('.content-scroll',root)?.scrollTop||0;
    root.className='screen '+(p.page==='reminder'?'reminder':p.page==='home'?'home':'');root.dataset.page=p.page;
    root.innerHTML=statusbar+`<div class="app-content">${views[p.page](p)}</div><div class="home-indicator" aria-hidden="true"></div>${sheet(p)}${p.toast?`<div class="toast" role="status"><span class="toast-text">${esc(p.toast.text)}</span>${p.toast.undo?button('undo-finish','撤销','','撤销'):''}</div>`:''}`;
    if(p.page==='list'&&$('.content-scroll',root))$('.content-scroll',root).scrollTop=scrollTop;
    if(p.page==='chat'){$('.chat-flow',root).scrollTop=$('.chat-flow',root).scrollHeight;}
  }
  function paintAll(){Object.values(panels).forEach(paint);}
  function go(p,page){p.page=page;p.sheet=null;p.toast=null;paint(p);}
  function openSheet(p,type,extra={}){p.sheet={type,...extra};paint(p);requestAnimationFrame(()=>$('#'+p.id+' .sheet [data-action="close-sheet"]')?.focus({preventScroll:true}));}
  function toast(p,text,undo=null){clearTimeout(toastTimer[p.id]);p.toast={text,undo};paint(p);toastTimer[p.id]=setTimeout(()=>{p.toast=null;paint(p)},4000);}
  function send(p,text){
    const input=text.trim();if(!input)return;
    let result=[];const counts={'一':1,'两':2,'二':2,'三':3,'四':4,'五':5,'六':6,'七':7,'八':8,'九':9,'十':10};
    for(const [kind,f] of Object.entries(foods)){
      const names=[f.name,...(kind==='milk'?['牛奶']:kind==='tomato'?['西红柿']:[])];
      const name=names.find(n=>input.includes(n));if(!name)continue;
      const at=input.indexOf(name),before=input.slice(0,at),after=input.slice(at+name.length);
      const match=before.match(/([0-9一两二三四五六七八九十]+)\s*(?:个|瓶|盒|颗|袋|把|包|份)?\s*$/)||after.match(/^\s*([0-9一两二三四五六七八九十]+)/);
      const qty=Math.min(99,Math.max(1,match?(counts[match[1]]||Number(match[1])||1):1));result.push(draft(kind,qty));
    }
    p.messages.push({type:'user',text:input});p.input='';
    p.messages.push(result.length?{type:'draft',items:result}:{type:'text',text:'可以试试「3 个番茄，1 瓶牛奶」，或点 + 选择常用食材。'});
    go(p,'chat');
  }
  function reset(){
    records=seed();consumed=0;capacityFull=false;
    Object.entries(panels).forEach(([id,p])=>{clearTimeout(toastTimer[id]);Object.assign(p,{page:id==='primary'?'home':id==='chat-preview'?'chat':id==='list-preview'?'list':'reminder',filter:'all',zone:'all',open:false,sheet:null,messages:[],input:'',selected:[],toast:null,reminderQuiet:false});});
    panels['chat-preview'].messages=[{type:'user',text:'3 个番茄，1 瓶牛奶'},{type:'draft',items:[draft('tomato',3),draft('milk',1)]}];paintAll();
  }
  function invoke(p,b){
    const a=b.dataset.action;
    if(a==='home'){go(p,'home');return;}
    if(a==='list'){p.filter='all';p.zone='all';go(p,'list');return;}
    if(a==='add'){go(p,'chat');return;}
    if(a==='reminder'){p.reminderQuiet=false;go(p,'reminder');return;}
    if(a==='ack'){p.reminderQuiet=true;paint(p);return;}
    if(a==='show-reminder'){p.reminderQuiet=false;paint(p);return;}
    if(a==='toggle-fridge'){p.open=!p.open;p.zone='all';paint(p);return;}
    if(a==='filter'){p.filter=b.dataset.filter;paint(p);return;}
    if(a==='cycle-zone'){p.zone=p.zone==='all'?'cold':p.zone==='cold'?'frozen':'all';paint(p);return;}
    if(a==='soon'){p.filter='soon';p.zone='all';go(p,'list');return;}
    if(['more','photo','voice','common','capacity'].includes(a)){if(a==='common')p.selected=[];openSheet(p,a);return;}
    if(a==='close-sheet'){p.sheet=null;paint(p);return;}
    if(a==='sample-text'||a==='sample-voice'){send(p,a==='sample-voice'?'三个番茄，一瓶牛奶':'3 个番茄，1 瓶牛奶');return;}
    if(a==='sample-photo'){p.messages.push({type:'photo'},{type:'draft',items:[draft('tomato',3),draft('milk'),draft('broccoli')]});go(p,'chat');return;}
    if(a==='send'){send(p,p.input);return;}
    if(a==='select-food'){const k=b.dataset.kind;p.selected=p.selected.includes(k)?p.selected.filter(v=>v!==k):[...p.selected,k];paint(p);return;}
    if(a==='add-selected'){if(!p.selected.length)return;p.messages.push({type:'user',text:p.selected.map(k=>foods[k].name).join('、')},{type:'draft',items:p.selected.map(k=>draft(k))});p.selected=[];go(p,'chat');return;}
    if(a==='confirm-draft'){const m=p.messages[Number(b.dataset.message)];if(m?.type!=='draft')return;const items=m.items.map(r=>({...r,id:`demo-${++serial}`}));records.push(...items);m.type='success';m.items=items;paintAll();return;}
    if(a==='undo-add'){const m=p.messages[Number(b.dataset.message)];if(m?.type!=='success')return;const ids=new Set(m.items.map(r=>r.id));records=records.filter(r=>!ids.has(r.id));m.type='undone';paintAll();return;}
    if(a==='edit-draft'){const mi=Number(b.dataset.message),ri=Number(b.dataset.item);const r=p.messages[mi]?.items[ri];if(r)openSheet(p,'edit',{item:{...r},draft:true,message:mi,index:ri});return;}
    if(a==='detail'){const r=records.find(r=>r.id===b.dataset.id);if(r)openSheet(p,'edit',{item:{...r}});return;}
    if(a==='plus'||a==='minus'){const input=$('#'+p.id+' [name=qty]');input.value=Math.min(99,Math.max(1,(Number(input.value)||1)+(a==='plus'?1:-1)));return;}
    if(a==='finish'){
      const i=records.findIndex(r=>r.id===b.dataset.id);if(i<0)return;const r=records.splice(i,1)[0];consumed++;p.sheet=null;paintAll();toast(p,`${foodName(r)}吃完啦，少浪费一份新鲜。`,{item:r,index:i});return;
    }
    if(a==='undo-finish'){const u=p.toast?.undo;if(u){records.splice(u.index,0,u.item);consumed=Math.max(0,consumed-1);p.toast=null;paintAll();}return;}
    if(a==='toggle-full'){capacityFull=!capacityFull;paintAll();return;}
    if(a==='confirm-reset'){reset();return;}
  }
  document.addEventListener('click',e=>{
    const device=e.target.closest('.device');if(!device)return;const p=panels[device.id];
    if(e.target.matches('.sheet-layer')){p.sheet=null;paint(p);return;}
    const b=e.target.closest('[data-action]');if(b&&!b.disabled)invoke(p,b);
  });
  document.addEventListener('input',e=>{
    if(e.target.name!=='message')return;const p=panels[e.target.closest('.device').id];p.input=e.target.value;
    const b=$('[data-action=voice],[data-action=send]',e.target.form),has=p.input.trim().length>0;
    b.dataset.action=has?'send':'voice';b.className=has?'send-btn':'voice-btn';b.setAttribute('aria-label',has?'发送':'语音输入');b.innerHTML=icon(has?'send':'voice');
  });
  document.addEventListener('submit',e=>{
    if(!e.target.closest('.device'))return;e.preventDefault();const p=panels[e.target.closest('.device').id];
    if(e.target.matches('.composer')){send(p,p.input);return;}
    if(e.target.matches('.detail-form')){
      const f=new FormData(e.target),qty=Number(f.get('qty')),expiry=f.get('expiry');
      if(!Number.isInteger(qty)||qty<1||qty>99||!/^\d{4}-\d{2}-\d{2}$/.test(expiry)){$('.form-error',e.target).textContent='请核对数量和日期';return;}
      const item={...p.sheet.item,qty,expiry,zone:f.get('zone')};
      if(p.sheet.draft)p.messages[p.sheet.message].items[p.sheet.index]=item;else records=records.map(r=>r.id===item.id?item:r);
      p.sheet=null;paintAll();toast(p,'修改已保存');
    }
  });
  document.addEventListener('keydown',e=>{
    const d=e.target.closest('.device');if(!d)return;const p=panels[d.id];
    if(e.key==='Escape'&&p.sheet){p.sheet=null;paint(p);return;}
    if(e.key==='Tab'&&p.sheet){const candidates=[...d.querySelectorAll('.sheet button:not(:disabled),.sheet input:not([type=radio]),.sheet input[type=radio]:checked')];const first=candidates[0],last=candidates.at(-1);if(e.shiftKey&&e.target===first){last?.focus();e.preventDefault();}else if(!e.shiftKey&&e.target===last){first?.focus();e.preventDefault();}}
  });
  function resize(){const count=overview?4:1;const s=Math.min((innerHeight-145)/899,(innerWidth-116-(count-1)*38)/(426*count));document.documentElement.style.setProperty('--device-scale',Math.max(.35,s));}
  $('#overview-toggle').onclick=()=>{overview=!overview;document.body.classList.toggle('single-view',!overview);$('#overview-toggle').textContent=overview?'单屏体验':'四屏总览';$('#overview-toggle').setAttribute('aria-pressed',String(overview));resize();};
  $('#reset-demo').onclick=()=>openSheet(panels.primary,'reset');
  $('.studio-brand').onclick=e=>{e.preventDefault();go(panels.primary,'home');};
  addEventListener('resize',resize);
  if(new URLSearchParams(location.search).get('view')==='single')$('#overview-toggle').click();
  const start=new URLSearchParams(location.search).get('screen');if(views[start])panels.primary.page=start;
  paintAll();resize();
})();
