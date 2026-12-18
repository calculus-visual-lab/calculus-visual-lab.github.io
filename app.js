'use strict';
(() => {
const modules = Array.isArray(window.CALCULUS) ? window.CALCULUS : [];
const tracks=[];
for(const [index, module] of modules.entries()){
 const title=module.eyebrow || '微积分课程';
 if(!tracks.length||tracks.at(-1).title!==title)tracks.push({title,modules:[]});
 tracks.at(-1).modules.push({module,index});
}
const TRACK_DESCRIPTIONS={
 '极限与变化':'先讨论函数值怎样趋近，再用极限定义导数。用导数判断增减、寻找极值，最后用泰勒多项式刻画局部误差。',
 '累积与逼近':'用有限和定义定积分，再通过基本定理计算。将有限和的极限用于级数，并用参数或极坐标研究平面曲线。',
 '空间与流动':'先在多元函数中建立线性近似，再在区域、曲线和曲面上积分。最后用微分方程从变化率出发求函数。'
};
const all = modules.flatMap(m=>(m.lessons || []).map(l=>({...l, module:m, route:m.id+'/'+l.id})));
const main=document.querySelector('#main'), dialog=document.querySelector('#search-dialog'), input=document.querySelector('#search-input'), searchResults=document.querySelector('#search-results');
const LABS=window.CALC_LABS || {};
const CONCEPTS={...window.CALC_CONCEPT_A,...window.CALC_CONCEPT_B};
const storageKey='calc-lab-completed-v1';
let completed=new Set(), lastVisited='';
try{const saved=JSON.parse(localStorage.getItem(storageKey) || '[]');if(Array.isArray(saved))completed = new Set(saved.filter(id=>all.some(l=>l.route===id)));}catch(error){}
try{lastVisited=localStorage.getItem('calc-lab-last-lesson')||'';}catch(error){}
const esc=(s='')=>String(s ?? '').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
const items=a=>Array.isArray(a)?a:[];
const path=l=>'#lesson/'+encodeURIComponent(l.module.id)+'/'+encodeURIComponent(l.id);
// Pages stay independently shareable; these links name the prerequisite, not an arbitrary previous lesson.
const preparation = {
 continuity:['limits/connections','会分别求左右极限，并判断它们是否相等。'],
 derivatives:['limits/connections','会判断差商的极限。分母取零以前，先化简差商。'],
 mvt:['derivatives/ideas','能由差商解释导数，能区分端点与区间内部。'],
 taylor:['derivatives/connections','会写切线近似，并说明误差相对于位移的大小。'],
 antiderivatives:['derivatives/methods','能直接验证候选原函数的导数，尤其会用链式法则。'],
 definite:['antiderivatives/ideas','会区分原函数与积分常数。黎曼和的定义不依赖先求原函数。'],
 applications:['definite/methods','会用基本定理计算定积分，并按被积函数的符号拆分区间。'],
 series:['limits/methods','会判断数列的极限；级数是否收敛要看部分和数列。'],
 curves:['derivatives/methods','会用链式法则，且能从参数的增减读出运动方向。'],
 space:['curves/ideas','会从坐标随参数的变化读出曲线和方向。'],
 multivariate:['space/ideas','会用向量表示方向和位移，会算内积与向量长度。'],
 multimax:['multivariate/methods','能求偏导并写一阶近似；要找全局极值还必须检查边界。'],
 multiple:['definite/ideas','会说明一元积分中的小区间长度；多重积分中的面积元或体积元扮演同样的角色。'],
 'line-integrals':['curves/parametric-calculus','会写曲线的参数化及其导向，并能求速度。'],
 surface:['space/methods','会用叉积求法向，并能判断给定方向与法向是否一致。'],
 ode:['antiderivatives/ideas','会用求导检验函数是否满足给定的方程。先分清未知量是函数还是常数。']
};
function preparationNote(l){
 if(l.module.lessons?.[0]?.id!==l.id || !preparation[l.module.id])return '';
 const [route,tip]=preparation[l.module.id];
 const prior=all.find(item=>item.route===route);
 if(!prior)return '';
 return '<details class="prereq"><summary>开始前，先查一项基础</summary><p>'+esc(tip)+'</p><a href="'+path(prior)+'">复习：'+esc(prior.title)+'</a></details>';
}
const label=l=>completed.has(l.route)?'<span class="status-tiny">已学</span>':'';
const narrow=window.matchMedia('(max-width:720px)');
const isMobile=()=>narrow.matches;
narrow.addEventListener?.('change',e=>{const sidebar=document.querySelector('.lesson-index');if(sidebar)sidebar.open=!e.matches;});
const heroPlot=`<svg viewBox="0 0 620 372" role="img" aria-labelledby="hero-plot-title hero-plot-desc">
<title id="hero-plot-title">二次函数、切线与定积分</title><desc id="hero-plot-desc">曲线 f(x)=x² 在 x=1 处的切线斜率为 2。曲线与 x 轴在 0 到 1 之间围出的有符号面积为三分之一。</desc>
<defs><pattern id="hero-grid" x="70" y="285" width="100" height="50" patternUnits="userSpaceOnUse"><path d="M100 0H0V50" fill="none" stroke="#426155" stroke-opacity=".55"/></pattern><linearGradient id="hero-fill" x1="0" x2="0" y1="0" y2="1"><stop stop-color="#85cbb0" stop-opacity=".55"/><stop offset="1" stop-color="#85cbb0" stop-opacity=".18"/></linearGradient></defs>
<rect x="1" y="1" width="618" height="370" rx="16" fill="#17352b"/><rect x="38" y="27" width="544" height="305" rx="8" fill="url(#hero-grid)"/>
<g transform="translate(120 285)"><path d="M-75 0H452M0 38V-249" stroke="#90a99b" fill="none" stroke-width="1.4"/>
<path d="M0 0 Q100 0 200 -90 L200 0Z" fill="url(#hero-fill)"/>
<path d="M200 -90V0" stroke="#a8cdbc" stroke-dasharray="5 5" fill="none"/>
<path d="M-65 -9.50625 Q72.5 30.7125 410 -290.53125" fill="none" visibility="hidden"/>
<path class="hero-curve" d="M-66 -9.801 Q126 47.223 318 -227.529" fill="none" stroke="#a7e6c6" stroke-width="3.3" stroke-linecap="round"/>
<path class="hero-tangent" d="M56 39.6L376 -248.4" fill="none" stroke="#ffae91" stroke-width="2.6" stroke-linecap="round"/>
<circle cx="200" cy="-90" r="7" fill="#ffae91" stroke="#17352b" stroke-width="2.5"/>
<g fill="#d5e7dc" font-size="16"><text x="-22" y="25">0</text><text x="198" y="26">1</text><text x="448" y="23">x</text><text x="-22" y="-231">y</text></g>
<text x="326" y="-229" fill="#bdedd3" font-size="20">y = x²</text><text x="215" y="-69" fill="#ffbca3" font-size="19">(1, 1)</text></g></svg>`;
const legends=[['#a7e6c6','函数 y = x²'],['#ffae91','在 (1, 1) 处的切线'],['#85cbb0','0 到 1 的面积']].map(([c,s])=>'<span class="legend-key" style="--key:'+c+'">'+s+'</span>').join('');
const inline=(s='')=>esc(s).replace(/\\\((.*?)\\\)/g,(_,t)=>'<span class="inline-math" data-math="'+t+'">'+t+'</span>');
function preventAnchorFade(){const opts={preventScroll:true}; main.focus(opts); window.scrollTo({top:0,behavior:'instant'});}
function save(){try{localStorage.setItem(storageKey,JSON.stringify([...completed]));}catch(error){}}
function moduleCard(m,i){
 const lessons=all.filter(l=>l.module===m);
 const done=lessons.filter(l=>completed.has(l.route)).length;
 return '<article class="module-card"><div class="module-head"><span class="unit-number" aria-label="第 '+(i+1)+' 单元">'+String(i+1).padStart(2,'0')+'</span><h3>'+esc(m.title)+'</h3><span class="unit-count">'+(done?done+' / ':'')+lessons.length+' 课</span></div><ul>'+lessons.map(l=>'<li><a href="'+path(l)+'">'+esc(l.title)+label(l)+'</a></li>').join('')+'</ul></article>';
}
function courseMap(){
 if(!tracks.length)return '<p>课程数据未加载，请刷新页面。</p>';
 const buttons='<nav class="track-jumps" aria-label="跳到课程阶段">'+tracks.map((t,i)=>'<button type="button" data-track="'+i+'">'+esc(t.title)+'</button>').join('')+'</nav>';
 return buttons+tracks.map((track,i)=>{
  const trackLessons=all.filter(l=>track.modules.some(x=>x.module===l.module)), done=trackLessons.filter(l=>completed.has(l.route)).length;
  const description=TRACK_DESCRIPTIONS[track.title];
  return '<section class="track" id="track-'+i+'"><div class="track-head"><div><p class="eyebrow">第 '+(i+1)+' 阶段</p><h3 tabindex="-1">'+esc(track.title)+'</h3>'+(description?'<p class="muted">'+description+'</p>':'')+'</div><p class="track-status">'+done+' / '+trackLessons.length+' 课已学</p></div><div class="module-grid">'+track.modules.map(x=>moduleCard(x.module,x.index)).join('')+'</div></section>';
 }).join('');
}
function showHome(){
 const current=all.find(l=>l.route===lastVisited);
 const following=current&&all[all.indexOf(current)+1];
 const next=(current&&!completed.has(current.route)?current:following&&!completed.has(following.route)?following:null)||all.find(l=>!completed.has(l.route))||current||all[0];
 const start=next?'<a class="button primary" href="'+path(next)+'">'+(current||completed.size?'继续学习':'开始第一课')+'</a>':'';
 const keyRoute=(slug,title,body,facet)=>'<a class="key-idea" href="#lesson/'+slug+'"><span class="key-facet">'+facet+'</span><strong>'+title+'</strong><span>'+body+'</span></a>';
 main.innerHTML='<section class="hero"><div class="hero-inner"><div class="hero-text"><p class="eyebrow">大学微积分 · 自学与课堂演示</p><h1>微积分<br><span>从图形到证明</span></h1><p class="lead">极限描述趋近，导数刻画局部变化，积分计算整体累积。沿着这三条线索，从一元函数走到级数、多元函数、向量场和微分方程。</p><div class="buttons">'+start+'<button type="button" class="button secondary" id="open-course-map">查看完整目录</button></div><p class="hero-stats"><span>'+modules.length+' 个单元</span><span>'+all.length+' 节课</span><span>'+Object.keys(LABS).length+' 个实验</span></p>'+(current&&next?'<p class="resume-note">学习记录：'+esc(current.title)+'</p>':'')+'</div><figure class="hero-graph"><p class="figure-kicker">同一条曲线，两种操作</p>'+heroPlot+'<figcaption><div class="hero-legend">'+legends+'</div><p class="hero-caption"><a href="#lesson/derivatives/ideas">斜率是 2</a><span>·</span><a href="#lesson/definite/connections">面积是 1/3</a></p></figcaption></figure></div></section>'+entryPoints()+'<section class="section key-section" aria-labelledby="key-title"><div class="section-head"><p class="eyebrow">贯穿各章的关键概念</p><h2 id="key-title">从极限到梯度</h2></div><div class="key-grid">'+keyRoute('limits/connections','极限：区分函数值与趋近值','比较左右两边，辨别函数值与极限。','极限')+keyRoute('derivatives/ideas','导数：从平均到瞬时','缩短时间间隔，让平均变化率逼近瞬时变化率。','导数')+keyRoute('definite/methods','基本定理：变化与累积相连','移动积分的上限，观察累积函数的斜率。','基本定理')+keyRoute('multivariate/connections','梯度：局部变化有方向','在同一点改变方向，用梯度比较斜率。','梯度')+'</div></section><section class="section" id="curriculum"><div class="section-head map-head"><div><p class="eyebrow">从一元到多元</p><h2 tabindex="-1">完整课程目录</h2><p>各单元按概念的依赖关系排列。每节先讲概念及其来由，再用图解、定义和推导把它说清楚，最后说明与下一节的联系。</p></div><div class="progress-inline"><progress value="'+completed.size+'" max="'+Math.max(all.length,1)+'" aria-label="学习进度"></progress><span>已学 '+completed.size+' / '+all.length+' 课</span></div></div>'+courseMap()+'</section><section class="section teaching-strip"><div><p class="eyebrow">课堂与课后</p><h2>把图带进课堂</h2><p>教案把图解、定理条件与课堂讲解连起来。综合练习单独保留，供学完相关章节后回顾。</p></div><div class="buttons"><a class="button" href="teacher.html">查看教师指南</a><a class="button secondary" href="practice.html">打开综合练习</a></div></section>';
 const jump=(element,heading)=>{element?.scrollIntoView({block:'start'});heading?.focus({preventScroll:true});};
 document.querySelector('#open-course-map')?.addEventListener('click',()=>jump(document.querySelector('#curriculum'),document.querySelector('#curriculum h2')));
 if(tracks.length)for(const button of main.querySelectorAll('[data-track]'))button.addEventListener('click',()=>{const track=document.getElementById('track-'+button.dataset.track);jump(track,track?.querySelector('h3'));});
}
function entryPoints(){
 const icon=d=>'<svg class="entry-icon" viewBox="0 0 32 32" aria-hidden="true"><path d="'+d+'"/></svg>';
 const options=[
  ['#lesson/limits/ideas','系统自学','从函数与定义域开始，沿概念之间的联系学习','M4 6h7c2 0 4 1 5 3v17c-1-2-3-3-5-3H4zM28 6h-7c-2 0-4 1-5 3v17c1-2 3-3 5-3h7zM8 11h4m-4 5h4m8-5h4m-4 5h4'],
  ['#labs','查看实验','按主题找图，比较参数怎样改变结论','M5 5v22h23M8 23c8 0 13-4 19-15M10 23l13-9'],
  ['teacher.html','备课和投影','查看课堂脚本，打开大字号演示','M4 6h24v17H4zM16 23v5m-6 0h12M8 18l6-5 4 2 6-5']
 ];
 return '<nav class="entry-band" aria-label="按使用场景进入"><div class="entry-inner">'+options.map(([href,title,desc,d])=>'<a href="'+href+'">'+icon(d)+'<span><strong>'+title+'</strong><small>'+desc+'</small></span></a>').join('')+'</div></nav>';
}
const EXPERIMENT_TRACKS=[
 ['局部变化',['limit','continuity','secant','optimize','taylor']],
 ['面积、累积与逼近',['riemann','ftc','volume','improper','series','power','param','polar']],
 ['空间、流动与系统',['multilim','gradient','constraint','double','vector','flux','ode']]
];
const LAB_ROUTES={
 limit:'limits/connections',continuity:'continuity/ideas',secant:'derivatives/ideas',optimize:'mvt/connections',taylor:'taylor/ideas',riemann:'definite/ideas',ftc:'definite/methods',volume:'applications/ideas',improper:'applications/connections',series:'series/ideas',power:'series/connections',param:'curves/ideas',polar:'curves/methods',multilim:'multivariate/ideas',gradient:'multivariate/connections',constraint:'multimax/methods',double:'multiple/ideas',vector:'line-integrals/connections',flux:'surface/connections',ode:'ode/connections'
};
const labLink=(key,classroom=false)=>'#lab/'+encodeURIComponent(key)+(classroom?'/classroom':'');
const relatedLesson=(key)=>all.find(l=>l.route===LAB_ROUTES[key])||all.find(l=>l.lab===key);
const guided=(key)=>Boolean(window.CALC_LAB_GUIDES?.[key]);
const groupsForLabs=()=>{
 const known=new Set(),groups=EXPERIMENT_TRACKS.map(([title,keys])=>[title,keys.filter(k=>Object.hasOwn(LABS,k))]);
 for(const [,keys] of groups)for(const key of keys)known.add(key);
 const remainder=Object.keys(LABS).filter(k=>!known.has(k));if(remainder.length)groups.push(['更多实验',remainder]);
 return groups.filter(([,keys])=>keys.length);
};
function laboratoryRow(key){
 const data=LABS[key];
 return '<li><a class="lab-index-row" href="'+labLink(key)+'"><span class="lab-index-body"><strong>'+esc(data.title)+'</strong><span>'+esc(data.intro)+'</span></span><span class="lab-index-type">'+(guided(key)?'分步演示':'参数探索')+'</span></a></li>';
}
function showLabs(){
 const groups=groupsForLabs();
 const guidedCount=Object.keys(LABS).filter(guided).length;
 main.innerHTML='<header class="section lab-directory-head"><div><p class="eyebrow">微积分实验室</p><h1>交互实验</h1><p class="muted">每个实验都标明函数或模型、图线代表的量以及参数的作用。沿实验页底部的课程链接，可以继续读对应的定义、定理与推导。</p></div><div class="lab-directory-count"><strong>'+Object.keys(LABS).length+'</strong><span>个实验 · '+guidedCount+' 个可分步播放</span></div></header><div class="section lab-directory-body"><nav class="track-jumps" aria-label="选择实验主题">'+groups.map(([title],i)=>'<button type="button" data-lab-jump="'+i+'">'+esc(title)+'</button>').join('')+'</nav>'+groups.map(([title,keys],i)=>'<section class="lab-directory-group track" id="lab-group-'+i+'"><h2 tabindex="-1">'+esc(title)+'</h2><ul>'+keys.map(laboratoryRow).join('')+'</ul></section>').join('')+'</div>';
 for(const control of main.querySelectorAll('[data-lab-jump]')){
  control.addEventListener('click',()=>jumpTo(document.getElementById('lab-group-'+control.dataset.labJump)));
 }
}
function jumpTo(node){
 if(!node)return;
 node.scrollIntoView({block:'start'});
 const heading=node.querySelector('h2,h3');
 if(heading){heading.tabIndex=-1;heading.focus({preventScroll:true});}
}
function showExperiment(key,classroom){
 const item=LABS[key],lesson=relatedLesson(key);
 const existing=main.querySelector?.('.experiment-page');
 if(existing?.dataset.experiment===key){
  existing.classList.toggle('classroom',classroom);
  const toggle=existing.querySelector('#classroom-toggle');
  toggle.href=labLink(key,!classroom);
  toggle.textContent=classroom?'退出投影视图':'投影视图';
  for(const link of existing.querySelectorAll('[data-neighbor]')) link.href=labLink(link.dataset.neighbor,classroom);
  return;
 }
 const order=groupsForLabs().flatMap(([,keys])=>keys);
 const next=order[order.indexOf(key)+1];
 const previous=order[order.indexOf(key)-1];
 main.innerHTML='<div class="experiment-page'+(classroom?' classroom':'')+'" data-experiment="'+esc(key)+'"><div class="experiment-nav"><a class="quiet-link" href="#labs">全部实验</a><div class="experiment-actions">'+'<a class="quiet-link teacher-shortcut" href="teacher.html">课堂脚本</a><a id="classroom-toggle" class="button secondary" href="'+labLink(key,!classroom)+'">'+(classroom?'退出投影视图':'投影视图')+'</a></div></div><h1 class="experiment-title visually-hidden">'+esc(item.title)+'</h1><div class="lab-shell" id="experiment-mount"></div><nav class="experiment-foot" aria-label="相邻实验">'+(previous?'<a data-neighbor="'+esc(previous)+'" href="'+labLink(previous,classroom)+'">上一实验：'+esc(LABS[previous].title)+'</a>':'<span></span>')+(lesson?'<a href="'+path(lesson)+'">阅读课程：'+esc(lesson.title)+'</a>':'')+(next?'<a data-neighbor="'+esc(next)+'" href="'+labLink(next,classroom)+'">下一实验：'+esc(LABS[next].title)+'</a>':'')+'</nav></div>';
 window.mountCalculusLab(document.getElementById('experiment-mount'),key);
}
function miniNav(l){
 return '<details class="lesson-index"'+(isMobile()?'':' open')+'><summary>课程目录</summary><h2>课程目录</h2>'+tracks.map(t=>'<div class="index-track"><p>'+esc(t.title)+'</p>'+t.modules.map(({module:m})=>'<details'+(m===l.module?' open':'')+'><summary>'+esc(m.title)+'</summary><ul>'+all.filter(x=>x.module===m).map(x=>'<li><a href="'+path(x)+'"'+(x.route===l.route?' aria-current="page"':'')+'>'+esc(x.title)+'</a></li>').join('')+'</ul></details>').join('')+'</div>').join('')+'</details>';
}
function chunk(name,body,css='',id=''){return '<section '+(id?'id="'+id+'" ':'')+'class="lesson-chunk '+css+'"><h2>'+esc(name)+'</h2>'+body+'</section>';}
function displayBlock(b, title){
 if(typeof b==='string')return '<div class="block"><p>'+inline(b)+'</p></div>';
 const formula=Array.isArray(b.formula)?b.formula.join('\n'):b.formula;
 const formulaContent=formula||b.tex;
 return '<section class="block">'+(b.kind?'<span class="tag">'+esc(b.kind)+'</span>':'')+((title||b.title)?'<h3>'+esc(title||b.title)+'</h3>':'')+(b.text?'<p>'+inline(b.text)+'</p>':'')+(formulaContent?'<div class="formula-frame"><div class="formula" data-formula="'+esc(formula||b.tex)+'"'+(b.tex?' data-tex="'+esc(JSON.stringify(b.tex))+'"':'')+'>'+esc(formula||b.tex)+'</div><span class="formula-note">公式较长，可横向滑动查看</span></div>':'')+'</section>';
}
function challengeBlock(c){
 if(!c?.question)return '';
 const answer=typeof c.solution==='string'?[c.solution]:items(c.solution);
 return chunk('进阶题','<p class="challenge-question">'+inline(c.question)+'</p>'+(c.hint?'<details><summary>看提示</summary><p>'+inline(c.hint)+'</p></details>':'')+(answer.length?'<details><summary>看完整解法</summary>'+answer.map(x=>'<p>'+inline(x)+'</p>').join('')+'</details>':''),'challenge','lesson-challenge');
}
function showLesson(l){
 lastVisited=l.route;try{localStorage.setItem('calc-lab-last-lesson',l.route);}catch(error){}
 const index=all.indexOf(l), prev=index>0?all[index-1]:null, next=all[index+1], quiz=l.quiz && items(l.quiz.options).length>1?l.quiz:null;
 const isComplete=completed.has(l.route);
 const hasLab=l.lab && Object.hasOwn(LABS,l.lab);
 const inlineLab=hasLab && LAB_ROUTES[l.lab]===l.route;
 const ex=l.example, pit=l.pitfall, concept=CONCEPTS[l.route];
 const visual=[window.CALC_CONCEPT_EXTRA,window.CALC_CONCEPT_VIZ].find(v=>v?.has(l.route));
 const prose=items(concept?.sections), proseBodies=new Set(prose.map(([,body])=>body)), proseBlock=([title,body])=>'<section class="concept-part"><h3>'+esc(title)+'</h3><p>'+inline(body)+'</p></section>';
 const hasTheory=items(l.blocks).some(b=>b.formula||b.tex||!proseBodies.has(typeof b==='string'?b:b.text));
 const steps=[[true,'lesson-concept','概念讲解'],[visual||inlineLab,'lesson-lab','图解'],[prose.length>1,'lesson-development','概念展开'],[hasTheory,'lesson-theory','定义与推导'],[true,'lesson-bridge','知识衔接']];
 const jumpNav='<nav class="lesson-jumps" aria-label="本课内容">'+steps.filter(x=>x[0]).map(([,id,label])=>'<button type="button" data-lesson-jump="'+id+'">'+label+'</button>').join('')+'</nav>';
 const figure=concept?.figure;
 const chartLead=figure?'<div class="figure-reading"><p id="figure-model"><strong>图中对象</strong> '+inline(figure.setup)+'</p><p id="figure-reading"><strong>操作与观察</strong> '+inline(figure.read)+'</p></div>':'';
 const chartEnd=figure?'<div class="figure-takeaway"><p id="figure-takeaway"><strong>图与结论</strong> '+inline(figure.takeaway)+'</p></div>':'';
 const plotMount=visual?'<div id="concept-viz-mount"></div>':inlineLab?'<div id="concept-lab-mount"></div>':'';
 const visualBlock=plotMount?'<section id="lesson-lab" class="lesson-chunk lesson-visual" aria-labelledby="figure-title"><h2 id="figure-title">图解与动态演示</h2>'+chartLead+'<div class="figure-stage" role="group"'+(figure?' aria-labelledby="figure-title" aria-describedby="figure-model figure-reading figure-takeaway"':' aria-labelledby="figure-title"')+'>'+plotMount+'</div>'+chartEnd+(hasLab?'<p class="lesson-lab-tools"><a href="'+labLink(l.lab)+'">'+(visual?'查看相关实验':'单独打开实验')+'</a><a href="'+labLink(l.lab,true)+'">课堂投影</a></p>':'')+'</section>':'';

 const extras=(ex&&items(ex.steps).length?chunk('例题',(ex.title?'<h3>'+inline(ex.title)+'</h3>':'')+'<ol>'+ex.steps.map(s=>'<li>'+inline(s)+'</li>').join('')+'</ol>','example','lesson-example'):'')
  +(quiz?chunk('检查理解','<form id="lesson-quiz"><fieldset><legend>'+inline(quiz.question)+'</legend>'+quiz.options.map((s,i)=>'<label class="quiz-option"><input type="radio" name="quiz-answer" value="'+i+'"> <span>'+inline(s)+'</span></label>').join('')+'<button type="submit" class="button">检查答案</button><p class="quiz-feedback" role="status" hidden></p></fieldset></form>','quiz','lesson-check'):'')+challengeBlock(l.challenge);
 main.innerHTML='<div class="lesson-wrap">'+miniNav(l)+'<article class="article"><div class="crumb"><span><a href="#home">学习路线</a></span><span>'+esc(l.module.title)+'</span><span>第 '+(index+1)+' / '+all.length+' 课</span></div><h1>'+esc(l.title)+'</h1>'
  +'<p class="lesson-lead">'+inline(concept?.lead||l.intro||l.module.summary)+'</p>'+preparationNote(l)+jumpNav
  +chunk('概念讲解',prose.slice(0,1).map(proseBlock).join(''),'concept-narrative','lesson-concept')
  +visualBlock+(prose.length>1?chunk('概念展开',prose.slice(1).map(proseBlock).join(''),'concept-development','lesson-development'):'')
  +(hasTheory?chunk('定义与推导',l.blocks.map((b,i)=>{const repeated=proseBodies.has(typeof b==='string'?b:b.text);if(repeated&&!(b.formula||b.tex))return '';return displayBlock(repeated?{...b,text:''}:b,/^(要点与适用条件|推导或读图)$/.test(b.title)?window.CALC_HEADS?.[l.route]?.[i]:null);}).join(''),'theory','lesson-theory'):'')
  +(pit?chunk('容易混淆的地方',(pit.title?'<h3>'+inline(pit.title)+'</h3>':'')+'<p>'+inline(pit.text)+'</p>','callout'):'')
  +chunk('知识衔接','<p>'+inline(concept?.bridge||'')+'</p>'+(next?'<a href="'+path(next)+'">下一课：'+esc(next.title)+'</a>':''),'concept-bridge','lesson-bridge')
  +'<div class="lesson-foot"><button class="button complete'+(isComplete?' on':'')+'" id="lesson-done" type="button" aria-pressed="'+isComplete+'">'+(isComplete?'已完成本课':'标记本课完成')+'</button><nav aria-label="相邻课程">'+(prev?'<a href="'+path(prev)+'">上一课：'+esc(prev.title)+'</a>':'')+(next?'<a href="'+path(next)+'">下一课：'+esc(next.title)+'</a>':'<a href="#home">返回学习路线</a>')+'</nav></div>'
  +(extras?'<details class="lesson-extras" id="lesson-extras"><summary>课后选读：例题与练习</summary>'+extras+'</details>':'')+'</article></div>';
 for(const button of main.querySelectorAll('[data-lesson-jump]'))button.addEventListener('click',()=>{
  const target=document.getElementById(button.dataset.lessonJump);
  if(!target)return;
  target.scrollIntoView({block:'start'});
  const heading=target.querySelector('h2');
  if(heading){heading.tabIndex=-1;heading.focus({preventScroll:true});}
 });
 if(visual)visual.mount(document.getElementById('concept-viz-mount'),l.route);
 if(!visual&&inlineLab)window.mountCalculusLab(document.querySelector('#concept-lab-mount'),l.lab,{concept:true});
 if(quiz){
  const form=document.querySelector('#lesson-quiz');
  form.addEventListener('submit',e=>{
   e.preventDefault();const selected=new FormData(form).get('quiz-answer'),feedback=form.querySelector('.quiz-feedback');let prefix='', tone='try';
   if(selected===null){prefix='请先选一个答案。';}
   else if(Number(selected)===quiz.answer){prefix='答对了。';tone='good';}
   else {prefix='这个选项不符合题意。';}
   feedback.hidden=false;feedback.className='quiz-feedback '+tone;feedback.textContent=prefix;
   if(selected!==null&&quiz.explain){const explanation=document.createElement('span');explanation.innerHTML=' '+inline(quiz.explain);feedback.append(explanation);window.calculusTypeset?.(feedback);}
  });
 }
 document.querySelector('#lesson-done').addEventListener('click',e=>{
  if(completed.has(l.route))completed.delete(l.route);else completed.add(l.route);
  save();const yes=completed.has(l.route);e.currentTarget.classList.toggle('on',yes);e.currentTarget.setAttribute('aria-pressed',String(yes));e.currentTarget.textContent=yes?'已完成本课':'标记本课完成';
 });
}
function readLocation(){try{return decodeURIComponent(location.hash.slice(1))||'home';}catch(error){return 'home';}}
function render(move=false){
 const hash=readLocation();
 const lesson=hash.startsWith('lesson/')?all.find(l=>l.route===hash.slice(7)):null;
 const candidate=hash.match(/^lab\/([a-z0-9-]+)(\/classroom)?$/);
 const experiment=candidate&&Object.hasOwn(LABS,candidate[1])?candidate:null;
 const activity=hash==='labs'||experiment?'labs':'home';
 document.querySelectorAll('[data-top]').forEach(a=>{if(a.dataset.top===activity)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');});
 if(lesson){showLesson(lesson);document.title=lesson.title+' | 微积分可视化实验室';}
 else if(experiment){showExperiment(experiment[1],Boolean(experiment[2]));document.title=LABS[experiment[1]].title+' | 微积分可视化实验室';}
 else if(hash==='labs'){showLabs();document.title='交互实验 | 微积分可视化实验室';}
 else if(hash==='home'){showHome();document.title='微积分可视化实验室';}
 else {main.innerHTML='<section class="section"><h1>未找到这节课</h1><p>课程链接可能不完整。请从课程目录或搜索重新进入。</p><a class="button" href="#home">返回学习路线</a></section>';document.title='未找到课程 | 微积分可视化实验室';}
 window.calculusTypeset?.(main);
 if(move)preventAnchorFade();
}
const normalize=s=>String(s??'').normalize('NFKC').toLocaleLowerCase().replace(/[–—−]/g,'-');
const aliases=[['泰勒','taylor'],['格林','green'],['斯托克斯','stokes'],['高斯','gauss'],['拉格朗日','lagrange'],['黎曼','riemann'],['欧拉','euler'],['雅可比','jacobian']];
const variants=t=>aliases.find(pair=>pair.includes(t))||[t];
const searchIndex=all.map(l=>{
 const title=normalize(l.title), topic=normalize([l.module.title,l.module.summary,...items(l.tags),...items(l.module.tags)].join(' '));
 const c=CONCEPTS[l.route];
 const content=normalize([c?.lead,c?.bridge,...items(c?.sections).map(parts=>parts.join(' ')),...Object.values(c?.figure??{}),...items(l.blocks).map(b=>[b.title,b.text,b.formula].join(' '))].join(' '));
 return {l,title,topic,content};
});
function drawSearch(){
 const tokens=normalize(input.value).trim().split(/\s+/).filter(Boolean);
 const matching=searchIndex.map(x=>{
  let score=0;
  for(const t of tokens){
   const candidates=variants(t);
   if(candidates.some(v=>x.title.includes(v)))score+=8;
   else if(candidates.some(v=>x.topic.includes(v)))score+=4;
   else if(candidates.some(v=>x.content.includes(v)))score+=1;
   else return null;
  }
  return {lesson:x.l,score};
 }).filter(Boolean).sort((a,b)=>b.score-a.score).slice(0,tokens.length?18:6).map(x=>x.lesson);
 searchResults.innerHTML=matching.length?matching.map(l=>'<a class="search-result" href="'+path(l)+'">'+esc(l.title)+'<span>'+esc(l.module.title)+'</span></a>').join(''):'<p class="search-empty">没有匹配课程。试试「函数」「收敛」或「格林」。</p>';
}
function openSearch(){if(!dialog.open){dialog.showModal();input.focus();drawSearch();}}
document.querySelector('#search-launch').addEventListener('click',openSearch);
document.querySelector('#search-close').addEventListener('click',()=>dialog.close());
dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close();const a=e.target.closest('.search-result'); if(a){dialog.close();if(location.hash===a.hash){e.preventDefault();preventAnchorFade();}}});
input.addEventListener('input',drawSearch);
input.addEventListener('keydown',e=>{if(e.key==='Enter'){const result=searchResults.querySelector('a');if(result){dialog.close();if(location.hash===result.hash)preventAnchorFade();else location.hash=result.hash;}}});
document.addEventListener('keydown',e=>{if(e.key==='/' && !e.ctrlKey && !e.metaKey && !e.altKey && !['INPUT','TEXTAREA','SELECT'].includes(e.target.tagName)&&!e.target.isContentEditable&&!dialog.open){e.preventDefault();openSearch();}});
document.querySelector('.skip').addEventListener('click',e=>{e.preventDefault();main.focus();});
window.addEventListener('hashchange',()=>render(true));render();
})();
