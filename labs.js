'use strict';
(() => {
const COLORS={c:'#cec3ff',a:'#ffb796',g:'#87e7c7',blue:'#b5ddff',muted:'#aabfb9',axis:'#769087',grid:'#29463f'};
const W=580,H=332, left=48,top=15,right=555,bottom=294;
let serial=0;
const fmt=(x,n=4)=>typeof x==='number'?(Number.isNaN(x)?'无定义':!Number.isFinite(x)?(x>0?'∞':'−∞'):Math.abs(x)<0.5*10**(-n)?'0':String(Number(x.toFixed(n)))):String(x);
const tiny=x=>Math.abs(x)>0&&Math.abs(x)<.001?x.toExponential(2).replace('e-','e−'):fmt(x,7);
const safe=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
const label=(name,value)=>[name,fmt(value)];
const slider=(key,title,min,max,step,start)=>({key,title,min,max,step,start});
const choices=(key,title,options,start=options[0][0])=>({key,title,options,start});
const legend=(...entries)=>entries.map(([text,c,shape])=>[text,COLORS[c]||c,shape]);
const range=(a,b,count)=>Array.from({length:count},(_,i)=>a+(b-a)*i/(count-1));
const prettyTicks=(a,b,target=5)=>{
 const rough=(b-a)/target, pow=10**Math.floor(Math.log10(rough)), n=rough/pow;
 const step=(n<1.5?1:n<3?2:n<7?5:10)*pow;
 const first=Math.ceil(a/step), last=Math.floor(b/step);
 return Array.from({length:Math.max(0,last-first+1)},(_,i)=>(first+i)*step);
};
function picture(bounds){
 const [xmin,xmax,ymin,ymax]=bounds;
 const X=x=>left+(x-xmin)/(xmax-xmin)*(right-left), Y=y=>bottom-(y-ymin)/(ymax-ymin)*(bottom-top);
 const out=[], floating=[];
 function line(x,y,u,v,color=COLORS.a,o={}){if([x,y,u,v].every(Number.isFinite))out.push('<line x1="'+X(x)+'" y1="'+Y(y)+'" x2="'+X(u)+'" y2="'+Y(v)+'" stroke="'+color+'" stroke-width="'+(o.w??2)+'" '+(o.dash?'stroke-dasharray="6 5" ':'')+(o.opacity?'opacity="'+o.opacity+'" ':'')+'stroke-linecap="round"/>');}
 function curve(f,a=xmin,b=xmax,color=COLORS.c,o={}){points(range(a,b,o.n||221).map(x=>[x,f(x)]),color,o);}
 function points(arr,color=COLORS.c,o={}){
  let d='', previous=null;
  for(const [x,y] of arr){if(!Number.isFinite(x)||!Number.isFinite(y)){previous=null;continue;}const px=X(x),py=Y(y);d+=(!previous||Math.abs(py-previous[1])>H*2&&!o.polar?'M':'L')+px.toFixed(2)+' '+py.toFixed(2)+' ';previous=[px,py];}
  out.push('<path d="'+d+'" fill="'+(o.fill||'none')+'" stroke="'+color+'" stroke-width="'+(o.w??2.65)+'" '+(o.dash?'stroke-dasharray="7 5" ':'')+(o.opacity?'opacity="'+o.opacity+'" ':'')+'stroke-linecap="round" stroke-linejoin="round"/>');
 }
 function region(arr,color=COLORS.c,opacity=.27){const d=arr.filter(pair=>pair.every(Number.isFinite)).map(([x,y],i)=>(i?'L':'M')+X(x).toFixed(2)+' '+Y(y).toFixed(2)).join(' ')+' Z';out.push('<path d="'+d+'" fill="'+color+'" opacity="'+opacity+'"/>');}
 function area(f,a,b,color=COLORS.c,opacity=.27){if(b>a)region([[a,0],...range(a,b,151).map(x=>[x,f(x)]),[b,0]],color,opacity);}
 function rect(x,y,w,h,color=COLORS.a,opacity=.27,stroke=color){if([x,y,w,h].every(Number.isFinite)){const sx=X(Math.min(x,x+w)),sy=Y(Math.max(y,y+h));out.push('<rect x="'+sx.toFixed(2)+'" y="'+sy.toFixed(2)+'" width="'+Math.abs(X(x+w)-X(x)).toFixed(2)+'" height="'+Math.abs(Y(y+h)-Y(y)).toFixed(2)+'" fill="'+color+'" fill-opacity="'+opacity+'" stroke="'+stroke+'" stroke-width="1"/>');}}
 function dot(x,y,color=COLORS.a,o={}){
  if(![x,y].every(Number.isFinite))return;
  const cx=X(x).toFixed(2),cy=Y(y).toFixed(2),r=o.r??4.6;
  if(o.focus)out.push('<circle class="focus-halo" cx="'+cx+'" cy="'+cy+'" r="'+(r+4.4)+'" fill="none" stroke="'+color+'" stroke-width="1" opacity=".7"/>');
  out.push('<circle cx="'+cx+'" cy="'+cy+'" r="'+r+'" fill="'+(o.hollow?'#19342e':color)+'" stroke="'+(o.hollow?color:'#19342e')+'" stroke-width="'+(o.hollow?'2.2':'1.25')+'"/>');
 }
 function cursor(x,y,color=COLORS.a,o={}){dot(x,y,color,{focus:true,r:5,...o});}
 function annotation(x,y,t,color=COLORS.muted,o={}){if([x,y].every(Number.isFinite))floating.push('<text x="'+(X(x)+(o.dx||0))+'" y="'+(Y(y)+(o.dy||0))+'" fill="'+color+'" class="plot-annotation" font-size="'+(o.size??16)+'" text-anchor="'+(o.anchor||'start')+'">'+safe(t)+'</text>');}
 function arrow(x,y,u,v,color=COLORS.g,o={}){if(![x,y,u,v].every(Number.isFinite))return;line(x,y,u,v,color,o);const a=[X(x),Y(y)], b=[X(u),Y(v)], len=Math.hypot(b[0]-a[0],b[1]-a[1]);if(len<1.5)return;const dx=(b[0]-a[0])/len,dy=(b[1]-a[1])/len, s=o.tip??7;out.push('<path d="M'+(b[0]-s*dx+s*.47*dy)+' '+(b[1]-s*dy-s*.47*dx)+' L'+b[0]+' '+b[1]+' L'+(b[0]-s*dx-s*.47*dy)+' '+(b[1]-s*dy+s*.47*dx)+'" fill="none" stroke="'+color+'" stroke-width="'+(o.w??2)+'" stroke-linejoin="round" stroke-linecap="round" opacity="'+(o.opacity||1)+'"/>');}
 function circle(x,y,r,color=COLORS.c,o={}){points(range(0,Math.PI*2,241).map(t=>[x+r*Math.cos(t),y+r*Math.sin(t)]),color,{...o,polar:true});}
 function html(id,alt,axes=true,xlabel='x',ylabel='y'){
  const grid=[],ticks=[];
  if(axes){
   const xAxis=Y(Math.min(Math.max(0,ymin),ymax)),yAxis=X(Math.min(Math.max(0,xmin),xmax));
   const xDecimals=Math.max(3,Math.ceil(-Math.log10((xmax-xmin)/5))+1), yDecimals=Math.max(3,Math.ceil(-Math.log10((ymax-ymin)/5))+1);
   for(const x of prettyTicks(xmin,xmax)){const xx=X(x);grid.push('<path d="M'+xx+' '+top+'V'+bottom+'" stroke="'+COLORS.grid+'"/>');ticks.push('<text x="'+xx+'" y="'+(bottom+18)+'" text-anchor="middle">'+fmt(x,xDecimals)+'</text>');}
   for(const y of prettyTicks(ymin,ymax)){const yy=Y(y);grid.push('<path d="M'+left+' '+yy+'H'+right+'" stroke="'+COLORS.grid+'"/>');ticks.push('<text x="'+(left-8)+'" y="'+(yy+5)+'" text-anchor="end">'+fmt(y,yDecimals)+'</text>');}
   grid.push('<path d="M'+left+' '+xAxis+'H'+right+' M'+yAxis+' '+top+'V'+bottom+'" stroke="'+COLORS.axis+'" stroke-width="1.15"/>');
   ticks.push('<text x="'+(right-1)+'" y="'+(bottom+33)+'" text-anchor="end">'+safe(xlabel)+'</text><text x="'+(left+10)+'" y="'+(top+13)+'">'+safe(ylabel)+'</text>');
  }
  const backdrop='<rect x="'+left+'" y="'+top+'" width="'+(right-left)+'" height="'+(bottom-top)+'" fill="#19342e" rx="5" stroke="#37534a"/>'+grid.join('');
  const labels=ticks.join('');
  const geometry=out.join(''), callouts=floating.join('');
  const root='<svg class="lab-svg" viewBox="0 0 '+W+' '+H+'" role="img" aria-label="'+safe(alt)+'">';
  const body='<defs><clipPath id="p'+id+'"><rect x="'+left+'" y="'+top+'" width="'+(right-left)+'" height="'+(bottom-top)+'"/></clipPath></defs>'
   +'<g data-layer="chart">'+backdrop+'</g><g data-layer="data" clip-path="url(#p'+id+')">'+geometry+'</g>'
   +'<g data-layer="axes" font-size="15" fill="#d0e5db">'+labels+'</g><g data-layer="notes">'+callouts+'</g>';
  return {markup:root+body+'</svg>', alt, layers:{chart:backdrop,data:geometry,axes:labels,notes:callouts}};
 }
 return {line,curve,points,region,area,rect,dot,cursor,annotation,arrow,circle,html:(...args)=>html(...args).markup,frame:html};
}
const factorial=n=>{let result=1;for(let k=2;k<=n;k++)result*=k;return result;};
const sinTaylor=(x,n)=>{let term=x,sum=x;for(let k=3;k<=n;k+=2){term*=-x*x/((k-1)*k);sum+=term;}return sum;};
// The first omitted sine term and the alternating tail avoid catastrophic cancellation
// when the approximation and Math.sin round to the same double.
function sinTaylorError(x,n){
 const a=Math.abs(x),k0=n+2;
 if(a===0)return 0;
 let term=a**k0/factorial(k0),sum=term;
 for(let k=k0+2;k<=k0+60;k+=2){term*=-a*a/((k-1)*k);sum+=term;if(Math.abs(term)<Number.EPSILON*Math.abs(sum))break;}
 return Math.abs(sum);
}
const scientific=x=>x===0?'0':(Math.abs(x)<.001?x.toExponential(2).replace('e-','e−'):fmt(x,6).replace(/^-/, '−'));
function riemannErrors(n){
 const linear=4/n,quadratic=4/(3*n*n);
 return [['0','左端点',-linear+quadratic],['0.5','中点',-quadratic/2],['1','右端点',linear+quadratic]];
}
const sinDegrees=[1,3,5,7,9];
function compareTaylor(x,degree){
 const rows=sinDegrees.map(n=>[n,sinTaylorError(x,n)]),common=x===0;
 const decades=common?0:Math.floor(Math.log10(Math.min(...rows.map(([,v])=>v))));
 const top=common?0:Math.ceil(Math.log10(Math.max(...rows.map(([,v])=>v))));
 const sup=common?0:Math.max(top,decades+1);
 const marks=[...new Set([decades,Math.round((decades+sup)/2),sup])];
 const powText=k=>'10'+String(k).split('').map(v=>'⁻⁰¹²³⁴⁵⁶⁷⁸⁹'[v==='-'?0:Number(v)+1]).join('');
 const pos=v=>common?0:100*(Math.log10(v)-decades)/(sup-decades);
 return '<section class="lab-comparison" data-comparison="taylor" aria-label="近似误差比较"><div class="lab-compare-head"><div><span class="lab-compare-kicker">固定观察点 · 比较不同次数</span><h3>'+(common?'在展开中心，各阶误差都是零':'同一点的多项式近似误差')+'</h3></div><span class="lab-compare-chip">x = '+safe(fmt(x))+'</span></div>'
 +(!common?'<p class="lab-scale-note">绝对误差 · 对数刻度。每跨 1 个数量级，误差相差 10 倍。</p>':'<p class="lab-scale-note">零不能放在对数轴上，所以此时只列出读数。</p>')
 +'<ul class="lab-compare-rows">'+rows.map(([n,value])=>'<li data-selected="'+(n===degree)+'"><span class="lab-series">'+n+' 次'+(n===degree?'<small>图中</small>':'')+'</span><span class="lab-compare-track log-track" aria-hidden="true"'+(common?' hidden':'')+'><i style="--at:'+pos(value).toFixed(4)+'%"></i></span><span class="lab-compare-number">'+safe(scientific(value))+'</span></li>').join('')+'</ul>'
 +(!common?'<div class="lab-compare-axis" aria-hidden="true"><div>'+marks.map(k=>'<span style="--at:'+100*(k-decades)/(sup-decades)+'%">'+powText(k)+'</span>').join('')+'</div></div>':'')
 +'<p class="lab-comparison-foot">曲线看似重合时，仍可用同一点的误差比较精度。试把 x 设为 4：加入三次项会比一次式更准吗？</p></section>';
}
function compareRiemann(n,method){
 const rows=riemannErrors(n),max=rows.at(-1)[2];
 return '<section class="lab-comparison" data-comparison="riemann" aria-label="取样误差比较"><div class="lab-compare-head"><div><span class="lab-compare-kicker">同一划分 · 比较取样规则</span><h3>左端点偏低，右端点偏高</h3></div><span class="lab-compare-chip">n = '+n+'</span></div><p class="lab-scale-note">带符号误差 = 黎曼和 − 8/3。中线表示零，三行共用同一刻度；改变 n 时刻度随误差更新。</p>'
 +'<ul class="lab-compare-rows">'+rows.map(([key,name,error])=>'<li data-selected="'+(key===method)+'"><span class="lab-series">'+name+(key===method?'<small>图中</small>':'')+'</span><span class="lab-compare-track signed-track" aria-hidden="true"><i class="'+(error<0?'negative':'positive')+'" style="--span:'+(50*Math.abs(error)/max).toFixed(4)+'%"></i></span><span class="lab-compare-number">'+(error>0?'+':'')+safe(scientific(error))+'</span></li>').join('')+'</ul>'
 +'<div class="lab-compare-axis" aria-hidden="true"><div><span style="--at:0%">−'+safe(scientific(max))+'</span><span style="--at:50%">0</span><span style="--at:100%">+'+safe(scientific(max))+'</span></div></div>'
 +'<p class="lab-comparison-foot">本例中点法的误差恰为 −2/(3n²)：矩形数翻倍，误差绝对值恰变为原来的四分之一。</p></section>';
}
// Analytic reading layers: one comparison per graph; original geometric projection stays intact.
const clampPercent=p=>Math.min(100,Math.max(0,p));
const asPercent=(v,lo,hi)=>clampPercent(100*(v-lo)/(hi-lo));
const signedText=v=>(v>0?'+':'')+scientific(v);
const numAttr=v=>Number(v).toPrecision(14);
function evidence({key,kicker,title,state,scale,rows,domain,note,mode='signed',ticks,rowsHead='比较图，数值按行读取'}){
 const [lo,hi]=domain, pos=v=>asPercent(v,lo,hi), tickValues=ticks??[lo,0,hi];
 const axis='<div class="lab-compare-axis" aria-hidden="true"><div>'+tickValues.map(v=>'<span style="--at:'+pos(v)+'%">'+safe(scientific(v))+'</span>').join('')+'</div></div>';
 const html=rows.map(([name,v,selected,start=0])=>{
  const a=pos(start),b=pos(v),left=Math.min(a,b),width=Math.abs(b-a);
  const cls=mode==='dot'?'evidence-dot':width<.00001?'evidence-zero':v>=start?'evidence-rise':'evidence-fall';
  const mark=mode==='dot'||width<.00001?'<i class="'+cls+'" style="--at:'+b+'%"></i>':'<i class="'+cls+'" style="--from:'+left+'%;--width:'+width+'%"></i>';
  return '<li data-selected="'+!!selected+'" data-analytic-value="'+numAttr(v)+'" data-analytic-start="'+numAttr(start)+'"><span class="lab-series">'+safe(name)+(selected?'<small>图中</small>':'')+'</span><span class="lab-compare-track evidence-track '+mode+'-evidence" aria-hidden="true" style="--zero:'+pos(0)+'%;--end:'+b+'%">'+mark+'</span><span class="lab-compare-number">'+safe(mode==='signed'?signedText(v):scientific(v))+'</span></li>';
 }).join('');
 return '<section class="lab-comparison" data-comparison="'+key+'" aria-label="'+safe(rowsHead)+'"><div class="lab-compare-head"><div><span class="lab-compare-kicker">'+safe(kicker)+'</span><h3>'+safe(title)+'</h3></div><span class="lab-compare-chip">'+safe(state)+'</span></div><p class="lab-scale-note">'+safe(scale)+'</p><ul class="lab-compare-rows">'+html+'</ul>'+axis+'<p class="lab-comparison-foot">'+safe(note)+'</p></section>';
}
function compareSecant({a,side,gap}){
 const h=Number(side)*gap;
 return evidence({key:'secant',kicker:'差商 · 两侧用同一刻度',title:'割线斜率的偏差恰好是 h',state:'a = '+fmt(a),
  scale:'带符号差 = 割线斜率 − 2a；水平中线为零，左右对应小于或大于切线斜率。',
  rows:[['左边靠近',-gap,side==='-1'],['切线参考',0,false],['右边靠近',gap,side==='1']],domain:[-1.2,1.2],
  note:'当前 h = '+signedText(h)+'。两边的差都随 |h| 缩小；h=0 不能代入差商。'});
}
function ftcParts(x){
 const first=Math.sin(Math.min(x,Math.PI/2));
 const middle=x>Math.PI/2?Math.sin(Math.min(x,3*Math.PI/2))-1:0;
 const last=x>3*Math.PI/2?Math.sin(x)+1:0;
 return {first,middle,last,total:first+middle+last};
}
function compareFTC({x}){
 const {first,middle,last,total}=ftcParts(x);
 return evidence({key:'ftc',kicker:'增减瀑布图 · 从 0 开始累积',title:'正贡献与负贡献怎样相抵？',state:'x = '+fmt(x),
  scale:'前三行从上一行的终点出发，向右增加、向左减少；末行从零读出净累积。每行数字是该行终点。',
  rows:[['首段正积',first,false],['加上负积',first+middle,false,first],['加末段正积',total,false,first+middle],['净累积 F(x)',total,true]],domain:[-1,1],
  note:'前三段各自贡献 '+[first,middle,last].map(signedText).join('、')+'。即使 F(x)=0，f(x)=F′(x) 也可以不为零。',mode:'waterfall'});
}
function improperPartial(p,b){return p===1?Math.log(b):Math.expm1((1-p)*Math.log(b))/(1-p);}
function compareImproper({pow:p,upper:b}){
 const finite=p>1,big=b*4,s1=improperPartial(p,b),s2=improperPartial(p,b*2),s3=improperPartial(p,big);
 return evidence({key:'improper',kicker:'固定指数 · 倍增截断点',title:p===1?'p=1：每次倍增都新增 ln 2':finite?'p>1：已积有限，剩余还会缩小':'p<1：每次倍增新增的面积更大',state:'p = '+fmt(p),
  scale:'三点的横坐标都是从 1 开始的截断积分，使用同一线性刻度。',
  rows:[['B = '+b,s1,true],['2B = '+b*2,s2,false],['4B = '+big,s3,false]],domain:[0,s3*1.06],ticks:[0,s3],
  note:'两次倍增新增面积分别为 '+scientific(s2-s1)+' 和 '+scientific(s3-s2)+'；'+(finite?'整个反常积分为 '+scientific(1/(p-1))+'。':'是否存在有限极限需要由积分的解析式判断。'),mode:'dot'});
}
function compareGradient({x,y,angle}){
 const u=angle*Math.PI/180,norm=Math.hypot(2*x,4*y),projection=norm?2*x*Math.cos(u)+4*y*Math.sin(u):0,extent=norm||1;
 return evidence({key:'gradient',kicker:'固定同一点 · 只转单位方向',title:norm?'方向导数是有正负的投影':'在原点，各方向的一阶变化都是零',state:'θ = '+angle+'°',
  scale:norm?'共用一条零线；两侧端点对应这点能达到的最小和最大方向导数。':'零梯度没有指定的最快上升方向；坐标轴只作参照。',
  rows:[['最陡下降',-norm,false],['当前方向',Math.abs(projection)<1e-12?0:projection,true],['最陡上升',norm,false]],domain:[-extent,extent],
  note:'当梯度非零，当前方向与梯度垂直时投影为零；这只是该点的一阶结论。'});
}
function comparePower({x,n}){
 const ns=[n,2*n,4*n],vals=[];let sum=0;
 for(let k=1,i=0;k<=4*n;k++){sum+=(-1)**(k-1)*x**k/k;if(k===ns[i]){vals.push(sum);i++;}}
 const exact=x> -1?Math.log1p(x):null;
 const magn=Math.max(.05,...vals.map(Math.abs),Math.abs(exact??0))*1.09;
 const domain=x<0?[-magn,0]:x>0?[0,magn]:[-.1,.1];
 return evidence({key:'power',kicker:'幂级数 · 同一点增加项数',title:x===-1?'左端点是负调和级数':x===1?'右端点收敛，但不绝对收敛':'增加项数，部分和如何移动？',state:'x = '+fmt(x),
  scale:'三点放在同一线性刻度上；重合不表示每一步都相同。',
  rows:ns.map((k,i)=>[k+' 项',vals[i],i===0]).concat(exact===null?[]:[['ln(1+x)',exact,false]]),domain,ticks:x===0?[-.1,0,.1]:domain,
  note:x===-1?'级数发散到 −∞，此处 ln(1+x) 本身也不定义。':x===1?'这些行只选取部分项。收敛由交错级数判别，不靠若干读数。':'区间内部绝对收敛；两个端点的行为仍要分别证明。',mode:'dot'});
}
function compareFlux({r,orientation}){
 const HORIZONTAL_MAX=1.5**3,dir=Number(orientation),factor=(v)=>dir*v;
 return evidence({key:'flux',kicker:'同半径为 1 的球比较 · 保持定向',title:'总通量的大小按 R³ 缩放',state:'R = '+fmt(r),
  scale:'读数是实际量与定向相同、半径为 1 的球相应量之比（无量纲）。基准值为 1。',
  rows:[['密度比',factor(r)/dir,false],['面积比',r*r,false],['总通量比',factor(r**3)/dir,true]],domain:[0,HORIZONTAL_MAX*1.08],ticks:[0,1,HORIZONTAL_MAX],
  note:'翻转法向使密度和总通量同时变号；比较对象定向相同，两项比值仍为正。视角变化不改变这三个比值。',mode:'dot'});
}
function eulerEndpoint(k,n){
 const q=2*k/n, exact=Math.exp(2*k);
 const error=q>-1?exact*Math.expm1(n*Math.log1p(q)-2*k):(1+q)**n-exact;
 return {error,abs:Math.abs(error)};
}
function compareEuler({k,n}){
 const ns=[n,n*2,n*4],abs=ns.map(m=>eulerEndpoint(k,m).abs),max=Math.max(...abs);
 return evidence({key:'ode',kicker:'Euler 法 · 同一终点缩小步长',title:k===0?'斜率为零，任意步长都得到精确值':'把步长减半，终点误差会怎样？',state:'t = 2',
  scale:'三个点是相同初值下的绝对误差，共用从零起的线性刻度。',
  rows:ns.map((m,i)=>[m+' 步',abs[i],i===0]),domain:[0,max?1.06*max:1],ticks:[0,max||1],
  note:k===0?'所有方案都维持 y=1。':'第二组误差是第一组的 '+scientific(abs[1]/abs[0])+' 倍。步长充分小时，Euler 一阶精度预示这个比值趋向 1/2。',mode:'dot'});
}
const LABS={
 limit:{
 title:'在空心点旁逼近',intro:'看 f(x)=(x²−1)/(x−1) 在 x=1 左右的表现。图上的空心点表示函数未定义，而不是高度为零。',prompt:'对 x≠1，约分后 f(x)=x+1；因此 |f(x)−2|=|x−1|。左右动点都趋向同一个孔的位置，极限为 2。',controls:[choices('side','逼近方向',[['-1','从左侧'],['1','从右侧']]),slider('speed','逼近程度（−log₁₀|x−1|）',0,5,.1,1),choices('zoom','观察范围',[['wide','全图'],['near','局部放大']])],
 legend:legend(['函数图像（x ≠ 1）','c'],['动点','a']),
 draw(s){
  const h=Number(s.side)*10**(-s.speed),x=1+h,y=x+1,local=s.zoom==='near';
  const view=.018, unit=.01, z=view/unit, off=local&&Math.abs(h)>view;
  const p=picture(local?[-z,z,-z,z]:[-1,3,-.4,4.5]);
  if(local){
   p.line(-z,-z,z,z,COLORS.c,{w:2.65});p.dot(0,0,COLORS.c,{hollow:true,r:6});
   const d=h/unit;
   if(off){
    const sign=Math.sign(h);
    p.arrow(1.25*sign,1.25*sign,1.68*sign,1.68*sign,COLORS.a,{w:2.2});
   }else{
    p.line(d,0,d,d,COLORS.blue,{dash:true,opacity:.72});
    p.cursor(d,d,COLORS.a,{r:Math.abs(d)<.13?2.8:5,focus:Math.abs(d)>.2});
   }
  }else{
   p.line(-1,0,3,4,COLORS.c,{w:2.65});p.line(1,0,1,2,COLORS.muted,{dash:true});p.line(0,2,1,2,COLORS.muted,{dash:true});
   p.dot(1,2,COLORS.c,{hollow:true,r:6});p.cursor(x,y,COLORS.a,{r:Math.abs(h)<.08?2.8:5.1,focus:Math.abs(h)>.07});p.annotation(1,2,'(1, 2)',COLORS.c,{dx:10,dy:-12});
  }
  return {p,description:off?'动点在局部窗口之外，箭头沿直线指出动点所在方向。':'',xlabel:local?'(x−1) × 100':'x',ylabel:local?'(f(x)−2) × 100':'f(x)',values:[['动点 x',fmt(x,7)],['函数值 f(x)',fmt(y,7)],['距离 |f(x)−2|',fmt(Math.abs(h),7)]]};
 }},
 continuity:{
 title:'把孔补在正确的高度',intro:'x≠0 时，f(x)=1+x；在 x=0 的函数值由你指定。只有补到极限的位置，才会在这一点连续。',prompt:'改动实点只会改变 f(0)，不会改变两侧直线的趋近高度 1。恰在 f(0)=1 时，函数在 0 连续。',controls:[slider('value','指定 f(0)',-1,3,.1,-.5)],
 legend:legend(['左右极限','c'],['指定函数值','a']),
 draw(s){const p=picture([-2,2,-1.6,3.3]);p.points([[-2,-1],[0,1],[NaN,NaN],[0,1],[2,3]]);if(Math.abs(s.value-1)>1e-8)p.dot(0,1,COLORS.c,{hollow:true,r:6});p.line(0,1,0,s.value,COLORS.blue,{dash:true});p.cursor(0,s.value);return {p,values:[label('左右极限',1),label('指定 f(0)',s.value),['在 0 连续？',Math.abs(s.value-1)<1e-8?'是':'否']]};}},
 secant:{
 compare:compareSecant,
 title:'让割线变成切线',intro:'在 f(x)=x² 的曲线上把一点固定在 x=a，另一点放在 x=a+h。实线割线穿过两点；虚线是基点处的切线。',prompt:'对 f(x)=x²，割线斜率为 2a+h。右侧割线斜率高于 2a，左侧低于 2a；两者的误差都是 |h|。h=0 处差商本身未定义。',controls:[slider('a','基点 a',-1.6,1.6,.1,.8),choices('side','第二点方向',[['1','右侧'],['-1','左侧']]),slider('gap','距离 |h|',.01,1.2,.01,.7)],
 legend:legend(['f(x)=x²','c'],['割线','a'],['切线','g','dash'],['差商三角形','blue','dash']),
 draw(s){const a=s.a,h=Number(s.side)*s.gap,m=2*a+h,p=picture([-3,3,-2,9]);p.curve(x=>x*x);p.curve(x=>a*a+(x-a)*2*a,-3,3,COLORS.g,{w:2,dash:true});p.curve(x=>a*a+(x-a)*m,-3,3,COLORS.a,{w:2});const b=a+h,ay=a*a,by=b*b;p.region([[a,ay],[b,ay],[b,by]],COLORS.blue,.13);p.line(a,ay,b,ay,COLORS.blue,{dash:true,opacity:.85});p.line(b,ay,b,by,COLORS.blue,{dash:true,opacity:.85});if(Math.abs(h)>.25){p.annotation((a+b)/2,ay,'h',COLORS.blue,{dy:19,anchor:'middle'});if(Math.abs(by-ay)>.6)p.annotation(b,(ay+by)/2,'Δy',COLORS.blue,{dx:h>0?8:-8,anchor:h>0?'start':'end'});}p.dot(a,ay,COLORS.g,{r:5.5});p.cursor(b,by,COLORS.a,{r:4.3,focus:Math.abs(h)>.085});return {p,values:[label('割线斜率 2a+h',m),label('切线斜率 2a',2*a),label('差的绝对值',Math.abs(h))]};}},
 optimize:{
 title:'边际利润、产量与最优点',intro:'可行产量 0≤q≤8，π(q)=(12−c)q−q²。内部驻点由 π′(q)=0 得出；角点也要检查。',prompt:'π 对 q 严格凹，故最优产量是把无约束顶点 (12−c)/2 截到 [0,8]。当 c≥12 时，最优值在 q=0；当 c≤−4 时，最优值在 q=8。',controls:[slider('c','边际成本参数 c',-6,16,.2,4),slider('q','观察产量 q',0,8,.1,2)],
 legend:legend(['可行区间内的利润','c'],['当前产量','a'],['最大化产量','g']),
 draw(s){const c=s.c,q=s.q,f=x=>(12-c)*x-x*x,opt=Math.min(8,Math.max(0,(12-c)/2)),p=picture([0,8,Math.min(-8,f(8)-4),Math.max(8,f(opt)+9)]);p.curve(f);p.cursor(q,f(q));p.dot(opt,f(opt),COLORS.g,{r:6});return {p,xlabel:'q',ylabel:'π(q)',values:[label('当前边际利润',12-c-2*q),label('最优 q*',opt),label('最大利润 π(q*)',f(opt))]};}},
 taylor:{
 title:'用多项式描出正弦',intro:'选择以 0 为中心的 sin x 泰勒多项式次数，并移动观察点。对比近似值和真实值，角度采用弧度。纵轴固定；若近似值超出绘图区，用边缘箭头和数值标出。',prompt:'绿线段表示该点的实际绝对误差，不是余项上界。图下的误差比较固定同一个 x；不同次数的近似是在同一点比较，而不是整段区间的保证。',controls:[choices('degree','保留到次数',[['1','一次'],['3','三次'],['5','五次'],['7','七次'],['9','九次']],'3'),slider('x','观察点 x',-4,4,.05,2.1)],
 legend:legend(['sin x','c'],['泰勒多项式','a'],['观察点处误差','g','dash']),compare:s=>compareTaylor(s.x,Number(s.degree)),
 draw(s){
  const n=Number(s.degree),x=s.x,f=t=>sinTaylor(t,n),actual=Math.sin(x),approx=f(x);
  const yMax=2.2,p=picture([-4.1,4.1,-yMax,yMax]),off=Math.abs(approx)>yMax;
  p.curve(Math.sin);p.curve(f,-4.1,4.1,COLORS.a);
  const sign=Math.sign(approx),tip=sign*(yMax-.06);
  p.line(x,actual,x,off?tip:approx,COLORS.g,{dash:true,w:2.4});
  p.dot(x,actual,COLORS.c);
  const offscale='近似值 '+(approx<0?'−':'')+fmt(Math.abs(approx))+'（'+(sign>0?'超出上界':'低于下界')+'）';
  if(off){
   p.arrow(x,sign*(yMax-.42),x,tip,COLORS.a,{w:2.5,tip:8});
   p.annotation(x,sign*(yMax-.55),offscale,COLORS.a,{dx:x>=0?-12:12,anchor:x>=0?'end':'start'});
  }else if(Math.abs(actual-approx)>.08)p.cursor(x,approx);else p.dot(x,approx,COLORS.a,{r:3.2});
  return {p,description:off?offscale+'。箭头仅指示方向，图内虚线未画到近似点。':'',
   values:[label('真实值',actual),label('多项式近似',approx),['绝对误差',scientific(sinTaylorError(x,n))],['拉格朗日余项上界',scientific(Math.abs(x)**(n+1)/factorial(n+1))]]};
 }},
 riemann:{
 title:'用矩形逼近精确面积',intro:'在 [0,2] 上积累 f(x)=x²。选择矩形取样点，再增加矩形个数。有限矩形总面积一般不等于积分。',prompt:'对递增的 x²，左端点矩形低估、右端点矩形高估。在这里，中点法也低估，带符号误差恰为 −2/(3n²)，所以 n 翻倍时绝对误差变成原来的四分之一。',controls:[slider('n','等宽矩形数 n',1,50,1,6),choices('method','取样规则',[['0','左端点'],['0.5','中点'],['1','右端点']],'0.5')],
 legend:legend(['精确积分对应的区域','c'],['近似矩形','a','fill']),compare:s=>compareRiemann(s.n,s.method),
 draw(s){const n=s.n,t=Number(s.method),dx=2/n,p=picture([-.2,2.2,-.4,4.7]);let sum=0;p.area(x=>x*x,0,2,COLORS.c,.18);for(let i=0;i<n;i++){const x=(i+t)*dx,v=x*x;sum+=v*dx;p.rect(i*dx,0,dx,v,COLORS.a,.19);if(n<=12)p.dot(x,v,COLORS.a,{r:2.8});}if(n<=12){const i=Math.floor(n*.53),x=(i+t)*dx,v=x*x;if(v>0){p.rect(i*dx,0,dx,v,COLORS.a,.16);p.cursor(x,v,COLORS.a,{r:3.1});}}p.curve(x=>x*x,0,2.12);return {p,values:[label('黎曼和',sum),['精确积分','8/3'],label('带符号误差',sum-8/3)]};}},
 ftc:{
 compare:compareFTC,
 title:'累积函数的导数',intro:'在 f(x)=cos x 曲线和横轴之间着色，紫色表示正贡献，橙色表示负贡献。绿色虚线给出从 0 到 x 的累计量；绿色实线短段是这条虚线的切线。',prompt:'累积量 F(x)=sin x 的高度与它的变化率 F′(x)=cos x 是两个量。例如 x=π 时，正负贡献抵消，F(π)=0，但切线斜率是 −1。',controls:[slider('x','积分上限 x',0,6.28,.01,2)],
 legend:legend(['被积函数与正贡献','c'],['累积函数（虚线）及其切线（实线）','g'],['负贡献','a','fill']),
 draw(s){const x=s.x,p=picture([0,6.35,-1.35,1.35]);p.area(Math.cos,0,Math.min(x,Math.PI/2),COLORS.c,.34);p.area(Math.cos,Math.PI/2,Math.min(x,3*Math.PI/2),COLORS.a,.3);p.area(Math.cos,3*Math.PI/2,x,COLORS.c,.34);p.curve(Math.cos);p.curve(Math.sin,0,6.35,COLORS.g,{dash:true});p.line(x,-1.22,x,1.22,COLORS.muted,{dash:true});const y=Math.sin(x),m=Math.cos(x),lo=Math.max(0,x-.46),hi=Math.min(6.35,x+.46);p.line(lo,y+m*(lo-x),hi,y+m*(hi-x),COLORS.g,{w:4});p.dot(x,Math.cos(x),COLORS.c);p.cursor(x,y,COLORS.g);return {p,values:[label('累计量 F(x)',Math.sin(x)),label('变化速率 F′(x)',Math.cos(x)),label('被积函数 f(x)',Math.cos(x))]};}},
 improper:{
 compare:compareImproper,
 title:'幂函数的尾部积分',intro:'比较 ∫₁ᴮ x⁻ᵖ dx 的截断值。观察上限 B 增大时，有限区间的面积与整个无界区间的积分有何不同。',prompt:'阴影是有限上限 B 下的面积。令 B→∞ 后，p>1 时才得到有限值 1/(p−1)；p=1 时按 ln B 增长，p<1 时也发散。',controls:[slider('pow','指数 p',.5,3,.05,1.5),slider('upper','截断上限 B',2,50,1,12)],
 legend:legend(['x⁻ᵖ','c'],['截断积分','a']),
 draw(s){const pwr=s.pow,b=s.upper,f=x=>x**(-pwr),p=picture([1,53,0,1.15]),partial=improperPartial(pwr,b);p.area(f,1,b,COLORS.a);p.curve(f);p.line(b,0,b,f(b),COLORS.a,{dash:true});p.cursor(b,f(b),COLORS.a,{r:3.7});return {p,values:[label('截断积分',partial),['反常积分',pwr>1+1e-10?fmt(1/(pwr-1)):'发散到 +∞'],['从 B 到 ∞ 的尾差',pwr>1+1e-10?fmt(b**(1-pwr)/(pwr-1)):'无限大']]};}},
 series:{
 title:'项趋零与部分和发散',intro:'对比调和级数与几何级数：图中每一点是求和到 n 时的结果，而不是第 n 项本身。',prompt:'调和级数的第 n 项趋于零，但部分和没有上界。几何级数在 |r|<1 时收敛到 1/(1−r)；负公比使部分和交替落在极限两侧。',controls:[choices('type','级数',[['geo','几何级数'],['harm','调和级数']]),slider('ratio','几何公比 r（仅几何时生效）',-.9,.95,.05,.7),slider('n','显示至第 n 项',2,80,1,18)],
 legend:legend(['部分和 Sₙ','c'],['有限极限（若存在）','g'],['当前部分和','a']),
 draw(s){const n=s.n,r=s.ratio,geo=s.type==='geo',partial=[];let sum=0;for(let i=1;i<=n;i++){sum+=geo?r**(i-1):1/i;partial.push([i,sum]);}const exact=geo?1/(1-r):null, ymax=Math.max(1,geo?(exact||0):range(1,80,80).reduce((v,i)=>v+1/i,0))*1.16+.2,p=picture([0,82,0,ymax]);if(geo)p.line(0,exact,81,exact,COLORS.g,{dash:true});p.points(partial,COLORS.c,{w:1.15});for(const [x,y] of partial)p.dot(x,y,COLORS.c,{r:n>35?2.3:3.4});p.cursor(n,sum);return {p,xlabel:'n',ylabel:'Sₙ',values:[label('第 n 项',geo?r**(n-1):1/n),label('部分和 Sₙ',sum),['级数极限',geo?fmt(exact):'发散到 +∞']]};}},

 volume:{
 title:'从圆环截面到旋转体体积',intro:'把两条曲线 r(x)=c 和 R(x)=c+x² 之间、0≤x≤1 的区域绕 x 轴旋转。图上画出旋转体的轴截面；橙线表示选中截面在此图上的半径区间，上下两段旋转后是同一个圆环。',prompt:'选中 x 的截面积是 π(R²−r²)，即外圆面积减内圆面积。r=0 时截面是圆盘；若 r>0 且 R>r，π(R−r)² 会低估面积。',controls:[slider('c','内半径 c',0,1.4,.05,.45),slider('x','截面位置 x',0,1,.01,.63)],
 legend:legend(['外边界与内边界','c'],['选定圆环在轴截面的位置','a']),
 draw(s){const {c,x}=s,outer=u=>c+u*u,rin=c,rout=outer(x),p=picture([-.08,1.12,-2.55,2.55]);p.region([...range(0,1,145).map(u=>[u,outer(u)]),[1,c],[0,c]],COLORS.c,.3);p.region([...range(0,1,145).map(u=>[u,-outer(u)]),[1,-c],[0,-c]],COLORS.c,.3);p.curve(outer,0,1);p.curve(u=>-outer(u),0,1);p.line(0,c,1,c,COLORS.c,{w:1.5});p.line(0,-c,1,-c,COLORS.c,{w:1.5});p.line(x,rin,x,rout,COLORS.a,{w:4});p.line(x,-rin,x,-rout,COLORS.a,{w:4});p.line(x,-rout,x,rout,COLORS.a,{dash:true,opacity:.62,w:1.45});p.cursor(x,rout,COLORS.a,{r:3.8});return {p,xlabel:'x',ylabel:'径向位置',values:[label('外半径 R(x)',rout),label('截面积 π(R²−r²)',Math.PI*(rout*rout-rin*rin)),label('体积 π(2c/3+1/5)',Math.PI*(2*c/3+1/5))]};}},
 multilim:{
 title:'直线路径与抛物线路径',intro:'令 f(x,y)=x²y/(x⁴+y²)（原点不定义）。图像的横轴是路径参数 t>0，纵轴是沿路径得到的函数值。沿过原点的直线路径，函数值趋于 0；某些抛物线路径却有非零极限。',prompt:'沿直线 y=x 得到极限 0，沿抛物线 y=x² 得到 1/2。这两条路径足以否定二元极限；有限条路径给出相同结果则不足以证明极限存在。',controls:[choices('path','趋近路径',[['line','直线 (t, mt)'],['quad','抛物线 (t, mt²)']]),slider('m','系数 m',-2,2,.1,1),slider('log','逼近程度（−log₁₀t）',0,4,.1,1)],
 legend:legend(['沿路径的函数值','c'],['移动中的取值','a'],['路径极限','g']),
 draw(s){const m=s.m,t=10**(-s.log),quad=s.path==='quad', f=u=>quad?m/(1+m*m):m===0?0:m*u/(u*u+m*m),limit=quad?m/(1+m*m):0,p=picture([0,1.07,-.57,.57]);p.line(0,limit,1.05,limit,COLORS.g,{dash:true});p.curve(f,0,1.05);p.dot(0,limit,COLORS.c,{hollow:true});p.cursor(t,f(t),COLORS.a,{focus:t>.045});return {p,xlabel:'t',ylabel:'f',values:[['参数 t',fmt(t,6)],['y 坐标',fmt(m*t**(quad?2:1),8)],label('沿路径的函数值',f(t)),label('该路径极限',limit)]};}},
 polar:{
 title:'在极坐标里追踪轨迹',intro:'极径 r=cos(kθ) 允许为负：负半径把点画到 θ 的反向。淡紫线是完整曲线，橙线是已走轨迹；绿色虚线箭头始终指向 θ 的正向。',prompt:'奇数 k 画出 k 瓣，偶数 k 画出 2k 瓣。负半径应沿 θ 的反向取点，不能按 |r| 直接画在原射线上。',controls:[choices('k','参数 k',[['2','2（四瓣）'],['3','3（三瓣）'],['4','4（八瓣）']]),slider('progress','轨迹进度',0,100,1,48)],
 legend:legend(['完整玫瑰线','c'],['已走轨迹与动点','a'],['θ 射线的正向','g','dash']),
 draw(s){const k=Number(s.k),total=k%2?Math.PI:2*Math.PI,t=total*s.progress/100, at=u=>[Math.cos(k*u)*Math.cos(u),Math.cos(k*u)*Math.sin(u)], p=picture([-2.37,2.37,-1.304,1.304]);p.points(range(0,total,601).map(at),COLORS.c,{polar:true,opacity:.5});if(t>0)p.points(range(0,t,Math.ceil(300*t/total)+2).map(at),COLORS.a,{polar:true,w:3.2});const [x,y]=at(t);p.arrow(0,0,1.14*Math.cos(t),1.14*Math.sin(t),COLORS.g,{dash:true,w:1.45,tip:6});p.line(0,0,x,y,COLORS.a,{w:1.7,opacity:.8});p.cursor(x,y);return {p,values:[label('角度 θ（弧度）',t),label('极径 r',Math.cos(k*t)),['直角坐标 (x, y)','('+fmt(x,3)+', '+fmt(y,3)+')'],label('完整花瓣数',k%2?k:2*k)]};}},
 param:{
 title:'参数轨迹与速度向量',intro:'一个点沿椭圆 x=2cos t、y=b sin t 运动。薄荷色箭头从当前点出发，与平面切线平行；亮紫线标出已走的弧段。为避免遮挡，箭头按 0.45 倍显示。',prompt:'角参数以恒定速率增长，但点在椭圆上的速率随 t 变动：t=0 时为 b，t=π/2 时为 2。速度箭头与切线同向，图中长度按固定比例缩放。',controls:[slider('b','短半轴 b',.4,1.4,.05,1),slider('theta','参数 t（弧度）',0,6.28,.01,1.1)],
 legend:legend(['椭圆轨迹','c'],['运动中的点','a'],['缩放后的速度向量','g']),
 draw(s){const t=s.theta,b=s.b,xy=u=>[2*Math.cos(u),b*Math.sin(u)], [x,y]=xy(t),vx=-2*Math.sin(t),vy=b*Math.cos(t),p=picture([-3.25,3.25,-1.788,1.788]);p.points(range(0,2*Math.PI,260).map(xy),COLORS.c,{polar:true,opacity:.58});if(t>0)p.points(range(0,t,Math.ceil(t*34)+2).map(xy),COLORS.c,{polar:true,w:2.65});p.arrow(x,y,x+.45*vx,y+.45*vy,COLORS.g,{w:3});p.cursor(x,y);return {p,values:[label('dx/dt',vx),label('dy/dt',vy),label('速率 |v|',Math.hypot(vx,vy))]};}},
 gradient:{
 compare:compareGradient,
 title:'梯度方向与方向导数',intro:'f(x,y)=x²+2y²；等值线是椭圆。选定一个点，再转动橙色单位向量 u。绿色箭头指向梯度方向，长度经过缩放；蓝色虚线从绿色箭头尖端连到投影点，蓝色实线标出沿 u 轴的投影。',prompt:'方向导数是梯度在单位方向上的带符号投影。沿梯度最大，与梯度垂直时为零；在原点梯度为零，所有方向导数都为零。',controls:[slider('x','观察点 x',-1.6,1.6,.05,1),slider('y','观察点 y',-1,1,.05,.5),slider('angle','单位方向角（度）',0,360,1,120)],
 legend:legend(['等值线','c'],['单位方向','a'],['梯度方向','g'],['沿方向轴的投影','blue']),
 draw(s){const {x,y}=s,t=s.angle*Math.PI/180,gx=2*x,gy=4*y,len=Math.hypot(gx,gy),p=picture([-3.9,3.9,-2.145,2.145]);for(const z of [.5,1,2,4,7,10])p.points(range(0,2*Math.PI,241).map(v=>[Math.sqrt(z)*Math.cos(v),Math.sqrt(z/2)*Math.sin(v)]),COLORS.c,{polar:true,w:1.55,opacity:.6});const ux=Math.cos(t),uy=Math.sin(t);if(len>1e-9){const gv=[x+.83*gx/len,y+.83*gy/len],q=(gx*ux+gy*uy)*.83/len,pr=[x+q*ux,y+q*uy];p.line(x-1.1*ux,y-1.1*uy,x+1.2*ux,y+1.2*uy,COLORS.muted,{dash:true,opacity:.65});p.line(...gv,...pr,COLORS.blue,{dash:true,opacity:.82});p.arrow(x,y,...gv,COLORS.g,{w:3.5});p.arrow(x,y,x+ux,y+uy,COLORS.a,{w:2.4});if(Math.abs(q)>.001)p.line(x,y,...pr,COLORS.blue,{w:3.35});if(Math.abs(q)>.025)p.cursor(...pr,COLORS.blue,{r:3.3});}else p.arrow(x,y,x+ux,y+uy,COLORS.a,{w:2.4});p.dot(x,y,COLORS.blue);return {p,values:[['梯度 ∇f','('+fmt(gx)+', '+fmt(gy)+')'],label('方向导数 ∇f·u',gx*Math.cos(t)+gy*Math.sin(t)),label('最大方向导数 |∇f|',len)]};}},

 power:{
 compare:comparePower,
 title:'幂级数的边界要逐一检查',intro:'观察 ln(1+x) 的麦克劳林级数 Σ(−1)ⁿ⁻¹xⁿ/n（n 从 1 开始）。在 |x|<1 时绝对收敛；两端 x=−1 和 x=1 的行为不同。',prompt:'同是收敛半径为 1 的端点，x=−1 给出负调和级数并发散，x=1 给出交错调和级数并条件收敛。比值判别不能代替端点检验。',controls:[slider('x','观察点 x',-1,1,.025,.7),slider('n','保留的最大项数 n',3,70,1,20)],
 legend:legend(['部分和 Sₙ(x)','c'],['ln(1+x)（若存在）','g'],['最后一个部分和','a']),
 draw(s){const {x,n}=s,arr=[];let sum=0;for(let k=1;k<=n;k++){sum+=(-1)**(k-1)*x**k/k;arr.push([k,sum]);}const exact=x>-1?Math.log1p(x):null,low=Math.min(0,...arr.map(a=>a[1]),exact??0),up=Math.max(0,...arr.map(a=>a[1]),exact??0),margin=Math.max(.15,(up-low)*.14),p=picture([0,72,low-margin,up+margin]);if(exact!==null)p.line(0,exact,71,exact,COLORS.g,{dash:true});p.points(arr,COLORS.c,{w:1.5});for(const [t,y] of arr)p.dot(t,y,COLORS.c,{r:n>35?2:3});p.cursor(n,sum);return {p,xlabel:'n',ylabel:'Sₙ(x)',values:[label('截断部分和',sum),['级数性质',x===-1?'发散到 −∞':x===1?'条件收敛':'绝对收敛'],['ln(1+x)',exact===null?'未定义':fmt(exact)]]};}},
 constraint:{
 title:'用圆形约束寻找最大值',intro:'在线性目标 f(x,y)=x+2y 与约束 x²+y²=r² 下寻找最大和最小值。沿圆周移动，观察经过动点的目标等值线。',prompt:'最大点与最小点处，目标等值线都与圆相切。两处梯度分别同向、反向，而不是垂直。',controls:[slider('r','约束半径 r',.3,1.55,.05,1),slider('dir','沿约束移动（度）',0,360,.01,32)],
 legend:legend(['可行集合','c'],['当前目标等值线与动点','a'],['最大点与最小点','g']),
 draw(s){const {r}=s,t=s.dir*Math.PI/180,x=r*Math.cos(t),y=r*Math.sin(t),z=x+2*y,norm=Math.sqrt(5),p=picture([-3.6,3.6,-1.98,1.98]);p.circle(0,0,r,COLORS.c);p.curve(u=>(z-u)/2,-3.6,3.6,COLORS.a,{w:2});p.dot(r/norm,2*r/norm,COLORS.g,{r:5.2});p.dot(-r/norm,-2*r/norm,COLORS.g,{r:5.2});p.cursor(x,y);return {p,values:[label('当前目标 f',z),label('约束下的最大值',r*norm),label('约束下的最小值',-r*norm),label('沿单位切向的方向导数',-Math.sin(t)+2*Math.cos(t))]};}},
 double:{
 title:'让面积小块加权累积',intro:'在矩形 [0,a]×[0,b] 上对 f(x,y)=x²+y² 做二重积分。紫色填充越饱和，中点所取的函数高度越大；每块的体积贡献还要乘以小块面积。这里展示网格的俯视图。',prompt:'亮度对应取样高度，不直接表示体积。每块还要乘以 ΔA；对本例的凸二次函数，中点取样低估积分，加密分割会缩小误差。',controls:[slider('a','矩形宽 a',.5,2.5,.05,2),slider('b','矩形高 b',.5,1.5,.05,1),slider('n','每轴划分数 n',1,15,1,5)],
 legend:legend(['紫色越饱和，取样高度越大','c']),
 draw(s){const {a,b,n}=s,dx=a/n,dy=b/n,exact=a*b*(a*a+b*b)/3,p=picture([-.1,3,-.12,1.585]);let sum=0;for(let i=0;i<n;i++)for(let j=0;j<n;j++){const z=((i+.5)*dx)**2+((j+.5)*dy)**2;sum+=z*dx*dy;p.rect(i*dx,j*dy,dx,dy,COLORS.c,.14+.7*z/(a*a+b*b),'#3a3151');if(n<8)p.dot((i+.5)*dx,(j+.5)*dy,COLORS.c,{r:2.2});}return {p,values:[label('中点近似',sum),label('精确积分',exact),label('带符号误差',sum-exact),label('每块 ΔA',dx*dy)]};}},
 vector:{
 title:'闭合曲线的环流与旋度',intro:'平面向量场 F(x,y)=(−y,x) 绕原点旋转，平面旋度为 2。沿圆周作功的正负取决于所选绕行方向。粗橙线标出已经走过的圆弧；背景箭头按方向绘制，并限制长度以免遮挡。',prompt:'逆时针环流等于常旋度 2 乘圆盘面积；顺时针环流取相反数。半径翻倍时环流绝对值变为四倍，向量场本身不变。',controls:[slider('r','圆半径 r',.3,1.65,.05,1),choices('dir','实际绕行方向',[['1','逆时针'],['-1','顺时针']]),slider('t','绕行角进度（度）',0,360,1,40)],
 legend:legend(['向量场','c'],['路径和绕行方向','a']),
 draw(s){const r=s.r,dir=Number(s.dir),t=dir*s.t*Math.PI/180,p=picture([-3.8,3.8,-2.09,2.09]);for(const x of range(-3,3,9))for(const y of range(-1.5,1.5,6)){const len=Math.hypot(x,y),k=.28/Math.max(1,len);p.arrow(x,y,x-y*k,y+x*k,COLORS.c,{w:1.3,opacity:.62,tip:5});}p.circle(0,0,r,COLORS.a,{opacity:.46,w:1.65});if(t!==0)p.points(range(0,t,Math.ceil(Math.abs(t)*32)+2).map(u=>[r*Math.cos(u),r*Math.sin(u)]),COLORS.a,{polar:true,w:3.15});const x=r*Math.cos(t),y=r*Math.sin(t);p.arrow(x,y,x-.42*dir*Math.sin(t),y+.42*dir*Math.cos(t),COLORS.a,{w:2.6});p.cursor(x,y);return {p,values:[label('圆盘面积',Math.PI*r*r),label('平面旋度 ∂Q/∂x−∂P/∂y',2),label('当前绕行方向的环流',dir*2*Math.PI*r*r)]};}},
 flux:{
 compare:compareFlux,
 title:'旋转球面，检查向外通量',intro:'球面 x²+y²+z²=R²；场 F=(x,y,z) 在球上处处径向向外。转动观察视角，比较选定单位法向、当地通量密度和整个有向球面的通量。',prompt:'向外时 F·n=R；球面面积是 4πR²，所以通量随 R³ 缩放。翻转法向只改变通量符号，转动视角不改变通量。',controls:[slider('r','球半径 R',.45,1.5,.05,1),slider('camera','旋转视角（度）',0,360,1,35),slider('latitude','观测点纬度（度）',-75,75,1,28),choices('orientation','球面定向',[['1','向外'],['-1','向内']])],
 legend:legend(['球面经纬线','c'],['观测点的单位法向（缩短显示）','a'],['向量场 F（缩短显示）','g']),
 draw(s){
  const r=s.r,a=s.camera*Math.PI/180,el=.48,dir=Number(s.orientation),lat=s.latitude*Math.PI/180;
  const ca=Math.cos(a),sa=Math.sin(a),ce=Math.cos(el),se=Math.sin(el),p=picture([-3.9,3.9,-2.145,2.145]);
  const project=([x,y,z])=>[ca*x-sa*y, -se*(sa*x+ca*y)+ce*z, ce*(sa*x+ca*y)+se*z];
  const at=(u,v,len=r)=>[len*Math.cos(v)*Math.cos(u),len*Math.cos(v)*Math.sin(u),len*Math.sin(v)];
  const sphere=range(0,Math.PI*2,160).map(t=>[r*Math.cos(t),r*Math.sin(t)]);
  p.region(sphere,COLORS.c,.13);
  const rings=[];
  for(let j=-2;j<=2;j++)rings.push(range(0,2*Math.PI,181).map(u=>project(at(u,j*Math.PI/7))));
  for(let j=0;j<8;j++)rings.push(range(-Math.PI/2,Math.PI/2,91).map(v=>project(at(j*Math.PI/4,v))));
  for(const arr of rings)p.points(arr.map(([x,y,z])=>z<0?[x,y]:[NaN,NaN]),COLORS.c,{w:1,dash:true,opacity:.31,polar:true});
  for(const arr of rings)p.points(arr.map(([x,y,z])=>z>=0?[x,y]:[NaN,NaN]),COLORS.c,{w:1.35,opacity:.81,polar:true});
  p.circle(0,0,r,COLORS.c,{w:2.1});
  for(const [v,k] of [[[2.0,0,0],'x'],[[0,2.0,0],'y'],[[0,0,2.0],'z']]){
   const [vx,vy]=project(v);p.arrow(0,0,vx,vy,COLORS.muted,{w:1,opacity:.58,tip:5});p.annotation(vx,vy,k,COLORS.muted,{dx:5,dy:-3,size:13});
  }
  const lon=.71,[x,y,z]=project(at(lon,lat)),[nx,ny]=project(at(lon,lat,r+dir*.51)),[fx,fy]=project(at(lon,lat,r+.72*r/1.5));
  p.arrow(x,y,fx,fy,COLORS.g,{w:4.6,tip:9,opacity:z>=0?1:.48});
  p.arrow(x,y,nx,ny,COLORS.a,{w:2.25,tip:6,opacity:z>=0?1:.5});
  p.dot(x,y,COLORS.blue,{r:5.2,hollow:z<0});
  return {p,axes:false,values:[label('局部 F·n',dir*r),label('球面面积',4*Math.PI*r*r),label('所选定向的总通量',dir*4*Math.PI*r**3),['散度与体积','3 × 4πR³/3（向外）']]};
 }},
 ode:{
 compare:compareEuler,
 title:'用 Euler 折线追踪增长',intro:'初值问题 y′=k y、y(0)=1 的精确解是 eᵏᵗ。Euler 法用当前点的斜率推进一步；实验中 h=2/n，保证最后一步正好到 t=2。',prompt:'每个欧拉步都把当前值乘以 1+kh。对固定 k，减小步长可逼近 eᵏᵗ；若 k<0 且 1+kh<0，离散值会交替变号，尽管精确解恒正。',controls:[slider('k','增长率 k',-1.3,1.3,.05,.75),slider('n','时间步数 n',2,40,1,7)],
 legend:legend(['解析解','c'],['Euler 近似','a'],['同一时刻的误差','blue','dash']),
 draw(s){const {k,n}=s,h=2/n,exact=Math.exp(2*k),arr=[[0,1]];let y=1;for(let i=1;i<=n;i++){y*=1+k*h;arr.push([i*h,y]);}const p=picture([0,2.12,Math.min(-.12,...arr.map(a=>a[1]))-.06,Math.max(1.15,exact*1.16)]);p.curve(t=>Math.exp(k*t),0,2);p.points(arr,COLORS.a);for(const [u,v]of arr)p.dot(u,v,COLORS.a,{r:n>22?2.4:3.3});p.line(2,y,2,exact,COLORS.blue,{dash:true,w:2});p.cursor(2,y,COLORS.a,{r:4,focus:Math.abs(y-exact)>.035});return {p,xlabel:'t',values:[label('步长 h',h),label('Euler 在 t=2',y),label('精确解在 t=2',exact),label('带符号误差',y-exact)]};}}
};
// Each scene describes a mathematical observation. Its state uses the same controls
// as the free experiment, so replay never fabricates intermediate numeric values.
const GUIDES={
 continuity:[
  ['分开读两种高度','紫色空心点是两侧共同趋近的高度 1；橙色实点才是指定的 f(0)。',{value:-.7}],
  ['把实点移到孔上','两点重合。此时函数值等于极限，满足在 x=0 连续的条件。',{value:1}],
  ['越过孔的位置','继续抬高实点。两侧仍趋向 1，单独改变 f(0) 不会抬高直线。',{value:2.3}]],
 optimize:[
  ['顶点在区间内','绿色点是可行利润的最高点。在该参数下 q=4，边际利润恰好为零。',{c:4,q:4}],
  ['顶点越过右端','降低成本让无约束顶点右移；它超出可行区间后，最优产量停在 q=8。',{c:-6,q:8}],
  ['改看左端','成本升至 12 以上，最优产量在 q=0。这里不需要导数等于零。',{c:14,q:0}]],
 series:[
  ['几何部分和','定住公比 0.7，依次纳入更多项。橙点越来越靠近有限高度 1/(1−r)。',{type:'geo',ratio:.7,n:24}],
  ['在极限两侧交替','公比改为 −0.8。部分和交替位于虚线两侧，偏差的绝对值逐渐减小。',{type:'geo',ratio:-.8,n:24}],
  ['项变小，和仍增长','改看调和级数。每项趋于零，部分和却没有上界；图上只显示有限项。',{type:'harm',ratio:-.8,n:65}]],
 volume:[
  ['从轴端开始切','在 x=0，内外半径相同，截面积为零。',{c:.45,x:0}],
  ['沿轴推移截面','橙色截面随 x 向右移动，内半径不变，外半径不断增大。上下橙段旋转后是同一圆环。',{c:.45,x:.9}],
  ['把内孔收至零','固定切片位置，令 c 降到零。内圆消失，截面由圆环变成圆盘。',{c:0,x:.9}]],
 param:[
  ['从右端出发','t=0 时速度竖直向上，速率为 b。橙点从椭圆右端出发。',{b:.65,theta:0}],
  ['经过顶部','保持 b 不变，匀速增加 t。到 π/2 附近时，箭头近乎水平向左，速率接近 2。',{b:.65,theta:1.57}],
  ['继续走到左侧','在 π 附近，速度近乎竖直向下，长度又接近起点的长度。',{b:.65,theta:3.14}]],
 constraint:[
  ['圆上取一个可行点','橙色直线穿过动点。沿圆移动时，等值线平行移动，直线斜率不变。',{r:1,dir:0}],
  ['等值线到达最高处','动点抵达第一象限绿色标记附近。等值线与圆相切，沿圆的瞬时变化为零。',{r:1,dir:63.43}],
  ['另一侧是最低处','在对跖点附近，等值线再次与圆相切，这一次取最小值。',{r:1,dir:243.43}]],
 double:[
  ['四块中点取样','四块面积相等，但取样高度不同。右上块更亮，因为它的中点离原点更远。',{a:2,b:1,n:2}],
  ['保持区域，加密网格','单块面积变小，颜色显示更细的高度变化；中点近似更贴近准确值。',{a:2,b:1,n:12}],
  ['扩大积分区域','保持每轴划分数不变，把矩形向右扩展；改变区域会同时改变各块的取样高度和面积。',{a:2.5,b:1,n:12}]],
 vector:[
  ['沿逆时针方向走','橙色切向箭头与背景向量同向，沿闭合路径的总环流为正。',{r:.75,dir:'1',t:140}],
  ['绕同一圆反向走','背景向量场不动；顺时针的切向箭头与它反向，环流仅变号。',{r:.75,dir:'-1',t:300}],
  ['把半径翻倍','保持顺时针，圆盘面积变成四倍；环流的绝对值也变成四倍。',{r:1.5,dir:'-1',t:300}]],

 limit:[
  ['从左靠近','先不管 x=1 能不能取到。左侧动点的横坐标小于 1，纵坐标也小于 2。',{side:'-1',speed:.3,zoom:'wide'}],
  ['缩短距离','局部坐标把两个差值都乘以 100，动点与空心点的间隔更容易看清。只要 x≠1，约分得 f(x)=x+1，所以 |f(x)−2|=|x−1|。',{side:'-1',speed:3,zoom:'near'}],
  ['改从右侧','动点从 2 的上方靠近；两个单侧极限相同，并不要求 f(1) 有定义。',{side:'1',speed:3,zoom:'near'}]],
 secant:[
  ['读出差商','固定 a=0.8。观察小三角的两条直角边：斜率是带符号的 Δy/h。',{a:.8,side:'1',gap:1}],
  ['收近第二点','h 缩小时，实线逐渐贴近虚线。两条线的斜率之差恰等于 h。',{a:.8,side:'1',gap:.02}],
  ['换另一侧','从左边靠近，h<0，割线斜率从较小的一侧趋向 2a。h=0 时差商没有定义。',{a:.8,side:'-1',gap:.02}]],
 riemann:[
  ['左端取高','x² 在 [0,2] 上递增；左端点矩形压在曲线下方。此时误差为负。',{n:4,method:'0'}],
  ['右端取高','分割没变，只移动取样点。右端点矩形覆盖曲线下的区域，误差为正。',{n:4,method:'1'}],
  ['把矩形变窄','保持右端取样，再加密分割；边缘超出的部分逐渐减小。',{n:40,method:'1'}],
  ['比较中点','在相同的细分下换成中点。对本例，中点近似仍然低于精确值，但误差更小。',{n:40,method:'0.5'}]],
 ftc:[
  ['先积累正面积','在 0<x<π/2 时，cos x 为正；绿色累积曲线正在上升。',{x:.65}],
  ['斜率接近零','上限靠近 π/2 时，被积函数接近零；累积量接近 1，切线却接近水平。',{x:1.57}],
  ['负面积抵消','继续到 π 附近，正负贡献近乎抵消。此时累积量接近零，变化率却接近 −1。',{x:3.14}]],
 taylor:[
  ['先匹配斜率','在 x=0，sin x 与一次多项式 x 有相同的值和斜率；离开中心后才看清差距。',{x:.65,degree:'1'}],
  ['远离中心','一次近似仍是同一条直线。移到 x=2.6，误差明显增大。',{x:2.6,degree:'1'}],
  ['保留更多项','观察点不动。依次加入三次、五次项，比较这一点的实际误差与余项上界。',{x:2.6,degree:'5'}],
  ['对比实际误差','在 x=2.6，九次多项式更贴近正弦；余项上界是误差的保证值，不是误差本身。',{x:2.6,degree:'9'}]],
 gradient:[
  ['沿梯度走','在 (1,0.5) 处梯度为 (2,2)。选择 45°，单位方向与梯度同向，方向导数最大。',{x:1,y:.5,angle:45}],
  ['沿等值线走','转到 135°。单位方向与梯度垂直，一阶变化为零。',{x:1,y:.5,angle:135}],
  ['朝下降最快的方向','转到 225°。同一点的这个单位方向上，方向导数最小，恰为梯度长度的相反数。',{x:1,y:.5,angle:225}]],
 multilim:[
  ['先试直线','沿 y=x 逼近时，图上观察的是函数值随路径参数 t 的变化，不是 xy 平面里的轨迹。',{path:'line',m:1,log:.4}],
  ['直线趋向零','观察 t 逐渐减小。沿固定直线 y=x 得到路径极限 0。',{path:'line',m:1,log:3}],
  ['改走抛物线','换成 y=x² 后，每个 t>0 对应的函数值都是 1/2。两条路径的极限不同，所以二元极限不存在。',{path:'quad',m:1,log:3}]],
 polar:[
  ['正半径','θ 从零增大时，先沿射线正向取点。',{k:'3',progress:8}],
  ['负半径','θ 继续增大后，cos(3θ) 为负；动点在绿色虚线箭头的反向。',{k:'3',progress:25}],
  ['统计花瓣','θ 从 0 走到 π 已描完整条三瓣曲线；不能把参数区间长短直接当作花瓣数量。',{k:'3',progress:100}]],
 flux:[
  ['沿球面看','跟随视角转动；视角只改变投影图，不改变 F·n。',{r:1,camera:135,latitude:28,orientation:'1'}],
  ['把法向反过来','同一个点的向量场不动，只反转单位法向。局部点积与通量一起变号。',{r:1,camera:135,latitude:28,orientation:'-1'}],
  ['比较半径效应','恢复向外法向并把半径设为 1.5。密度是半径为 1 时的 1.5 倍，面积是 2.25 倍，总通量是 3.375 倍。',{r:1.5,camera:135,latitude:28,orientation:'1'}]],
 improper:[
  ['临界指数 1','每次把截断点翻倍，都新增 ln(2)。累积面积不能有有限上界。',{pow:1,upper:8}],
  ['更快衰减','指数改为 2。截断点每翻倍，未计入的尾部面积减半。',{pow:2,upper:8}],
  ['更慢衰减','指数取 0.5。相同的倍增并不能带来较小的新增面积；这里它越来越大。',{pow:.5,upper:8}]],
 power:[
  ['先看区间内部','x=0.5。幂次衰减，有限部分和很快贴近 ln(1+x)。',{x:.5,n:6}],
  ['再看右端点','x=1。级数是交错调和级数，收敛到 ln 2；绝对值之和发散。',{x:1,n:12}],
  ['最后看左端点','x=−1 后每项都为负，部分和是调和部分和的相反数，趋于 −∞。',{x:-1,n:12}]],
 ode:[
  ['先用粗步长','增长率固定在 1；只用 4 步时，折线比指数曲线慢，终点值偏低。',{k:1,n:4}],
  ['增加步数','保持 t=2 和增长率不变。比较 8、16、32 步的终点误差，而不是比较不同时间的值。',{k:1,n:8}],
  ['测试衰减','令 k=−1.3、n=2，使 Euler 乘子 1+kh 为负。精确解始终为正，粗步折线却可能过零。',{k:-1.3,n:2}]]
};
// Motion follows a parameter only while it still represents the mathematical object.
const TRACKS={
 limit:'跟随动点，比较它与空心点的位置。', continuity:'固定空心点，跟随实点的高度。',
 secant:'固定基点，比较割线和切线的斜率。', optimize:'跟随可行区间内标出的最优点。',
 taylor:'对准同一个横坐标，比较两条曲线之间的距离。', riemann:'对准矩形的取样点和曲线边缘。',
 ftc:'跟随积分上限，同时看阴影和累积曲线的切线。', improper:'坐标刻度固定，比较截断点和阴影的右边缘。',
 series:'跟随最后一个部分和；虚线只表示存在的有限极限。', volume:'沿横轴移动橙色切片，比较内外半径。',
 multilim:'横轴是路径参数；比较两条路径各自的极限高度。', polar:'沿橙色轨迹追踪动点，核对它是否在参考射线的正向。',
 param:'跟随橙点，比较切向速度的方向和长度。', gradient:'让单位方向转动，比较投影的长度和正负。',
 power:'固定横坐标的项数刻度，跟随最后一个部分和。', constraint:'跟随同一条等值线，观察它何时与圆相切。',
 double:'每格代表一个取样高度，不等于该格的积分贡献。', vector:'同时比较背景向量和橙色切向箭头。',
 flux:'对比场向量与单位法向；转动视角不改变点积。', ode:'固定终点时刻，比较折线和解析曲线的高度。'
};
const LINEAR=new Set(['polar','param','vector','gradient','flux','ftc']);
const STARTS={ftc:{x:0},polar:{k:'3',progress:0},param:{b:.65,theta:0},vector:{r:.75,dir:'1',t:0},series:{n:2},power:{n:3}};
const INTEGERS=new Set(['n','upper']);
const ease=t=>1-(1-t)**3.2;
const smallChange=(a,b)=>typeof a==='number'&&typeof b==='number'&&Math.abs(a-b)<1e-9;
function tweenState(lab,from,to,t,linear){
 const e=linear?t:ease(t);return Object.fromEntries(lab.controls.map(c=>{
  const a=from[c.key],b=to[c.key];
  if(t>=1||a===b)return [c.key,b];
  if(c.options){
   if(c.key==='degree'){
    const opts=c.options.map(x=>x[0]),i=opts.indexOf(a),j=opts.indexOf(b);
    return [c.key,opts[Math.round(i+(j-i)*t)]];
   }
   return [c.key,b];
  }
  const x=a+(b-a)*e;
  // Discrete sums/partitions never pass through a fractional number of terms.
  return [c.key,INTEGERS.has(c.key)?Math.round(x):Number(x.toFixed(9))];
 }));
}
function durationFor(lab,key,from,to){
 const changed=lab.controls.filter(c=>from[c.key]!==to[c.key]&&!smallChange(from[c.key],to[c.key]));
 const legs=changed.filter(c=>!c.options||c.key==='degree');
 if(!legs.length)return 0;
 const span=Math.max(...legs.map(c=>c.options?Math.abs(+to[c.key]- +from[c.key])/8:Math.abs(to[c.key]-from[c.key])/(c.max-c.min)));
 return Math.round((LINEAR.has(key)?650:430)+span*(LINEAR.has(key)?900:700));
}
const LIVE_MARKS={
 limit:s=>'距离 '+fmt(10**(-s.speed),6),
 secant:s=>'斜率差 '+signedText(Number(s.side)*s.gap),
 taylor:s=>'绝对误差 '+scientific(sinTaylorError(s.x,Number(s.degree))),
 riemann:s=>'n = '+s.n,
 ftc:s=>'F′(x) '+(Math.abs(Math.cos(s.x))<.01?'≈ 0':Math.cos(s.x)>0?'> 0':'< 0'),
 polar:s=>{const k=Number(s.k),r=Math.cos(k*(k%2?Math.PI:2*Math.PI)*s.progress/100);return 'r = '+fmt(r,2);},
 gradient:s=>{const t=s.angle*Math.PI/180,q=2*s.x*Math.cos(t)+4*s.y*Math.sin(t);return '方向导数 '+signedText(Math.abs(q)<1e-10?0:q);},
 vector:s=>s.dir==='1'?'逆时针':'顺时针',
 flux:s=>s.orientation==='1'?'法向朝外':'法向朝内'
};
function washerSection({c,x}){
 const outer=c+x*x, scale=29, R=(outer*scale).toFixed(3), r=(c*scale).toFixed(3);
 return {R,r,caption:'x = '+fmt(x)+' · '+(x===0?'零面积截面':c===0?'圆盘':'圆环'), alt:'垂直于旋转轴的截面。外半径 '+fmt(outer)+'，内半径 '+fmt(c)+'。'};
}
function mount(container,key,{concept=false}={}){
 const lab=LABS[key];if(!container||!lab)return;const id=++serial,defaults=Object.fromEntries(lab.controls.map(c=>[c.key,c.start])),state={...defaults};
 const guide=GUIDES[key], reduced=()=>window.matchMedia?.('(prefers-reduced-motion: reduce)').matches??false;
 const controls=lab.controls.map(c=>{
  const inputId='lab'+id+'-'+c.key;
  return '<div class="lab-control"><label for="'+inputId+'">'+safe(c.title)+(c.options?'':' <output for="'+inputId+'" data-value="'+c.key+'" aria-live="off">'+safe(fmt(c.start))+'</output>')+'</label>'+(c.options?'<select id="'+inputId+'" data-key="'+c.key+'">'+c.options.map(([k,l])=>'<option value="'+safe(k)+'"'+(k===c.start?' selected':'')+'>'+safe(l)+'</option>').join('')+'</select>':'<input id="'+inputId+'" data-key="'+c.key+'" type="range" min="'+c.min+'" max="'+c.max+'" step="'+c.step+'" value="'+c.start+'">')+'</div>';
 }).join('');
 const steps=guide?'<section class="lab-scenes" aria-label="分步演示"><div class="lab-scene-head"><h3>分步演示</h3><button type="button" class="lab-play" aria-label="从第一步播放演示">播放演示</button></div><div class="lab-steps" role="group" aria-label="选择演示步骤">'+guide.map(([name],i)=>'<button type="button" data-scene="'+i+'" aria-pressed="false"><span aria-hidden="true">'+String(i+1).padStart(2,'0')+'</span> '+safe(name)+'</button>').join('')+'</div></section>':'';
 const detail=key==='volume'?'<div class="lab-section-view"><strong>垂直截面</strong><svg viewBox="0 0 180 164" role="img" aria-label="垂直于旋转轴的截面"><path d="M10 82H170M90 4V160" fill="none" stroke="#456159" stroke-width="1" stroke-dasharray="3 4"/><circle data-outer cx="90" cy="82" r="0" fill="#ffb796" fill-opacity=".28" stroke="#ffb796" stroke-width="1.8"/><circle data-inner cx="90" cy="82" r="0" fill="#142d27" stroke="#ffb796" stroke-width="1.6"/><circle cx="90" cy="82" r="2" fill="#e4eee7"/></svg><span></span></div>':'';
 const figure='<figure class="lab-figure"><div class="lab-focus"><span class="lab-focus-label">读图焦点</span><span>'+safe(TRACKS[key])+'</span>'+(LIVE_MARKS[key]?'<span class="lab-focus-value" aria-hidden="true"></span>':'')+'</div><div class="lab-figure-stage'+(detail?' split-figure':'')+'"><div class="plot"></div>'+detail+'</div><figcaption class="lab-meta">'+lab.legend.map(([t,c,shape])=>'<span class="legend-key '+(shape||'solid')+'" style="--key:'+c+'">'+safe(t)+'</span>').join('')+'</figcaption>'+(guide?'<div class="lab-progress" aria-hidden="true"><i></i></div>':'')+'</figure>';
 container.innerHTML='<section class="lab-card" aria-labelledby="lab-title-'+id+'"><p class="eyebrow">'+(concept?'概念演示':'随堂实验')+'</p><h2 id="lab-title-'+id+'">'+safe(lab.title)+'</h2><p class="lab-intro">'+safe(lab.intro)+'</p>'+steps+figure+(guide?'<p class="lab-scene-note" aria-live="polite">逐步查看，或播放完整演示。</p>':'')+'<div class="lab-controls" role="group" aria-label="自选参数">'+controls+'<button class="reset" type="button">重置</button></div><div class="lab-outputs" role="status" aria-live="polite" aria-atomic="true"></div>'+(lab.compare?'<div class="lab-analysis"></div>':'')+(concept?'':'<p class="lab-prompt"><strong>读图结论</strong> '+safe(lab.prompt)+'</p>')+'</section>';
 const plot=container.querySelector('.plot'), outputs=container.querySelector('.lab-outputs'), note=container.querySelector('.lab-scene-note'), play=container.querySelector('.lab-play');
 const progress=container.querySelector('.lab-progress i');
 const inset=container.querySelector('.lab-section-view');
 const focusValue=container.querySelector('.lab-focus-value');
 const analysis=lab.compare?container.querySelector('.lab-analysis'):null;
 const nodes=[...container.querySelectorAll('[data-key]')], stepButtons=[...container.querySelectorAll('[data-scene]')];
 let timer=0,frame=0,active=-1,playing=false,paused=false,leg=null,prior=null;
 function progressAt(i,t){
  progress?.style.setProperty('--progress',String(i<0?0:(i+t)/guide.length));
 }
 function sync(){
  for(const node of nodes){const key=node.dataset.key;node.value=state[key];const value=container.querySelector('[data-value="'+key+'"]');if(value)value.textContent=fmt(state[key]);}
 }
 function render(intermediate=false,readout=true){
  const {p,values,xlabel,ylabel,axes=true,description=''}=lab.draw(state);
  const next=p.frame(id,lab.title+'。'+description+'图中的读数见下方。',axes,xlabel,ylabel);
  const svg=plot.querySelector?.('.lab-svg');
  if(!svg||!prior)plot.innerHTML=next.markup;
  else{
   if(next.alt!==prior.alt)svg.setAttribute('aria-label',next.alt);
   for(const [layer,html] of Object.entries(next.layers))if(html!==prior.layers[layer])svg.querySelector('[data-layer="'+layer+'"]').innerHTML=html;
  }
  prior=next;
  if(inset){
   const {R,r,caption,alt}=washerSection(state);
   inset.querySelector('[data-outer]').setAttribute('r',R);
   inset.querySelector('[data-inner]').setAttribute('r',r);
   if(readout){inset.querySelector('svg').setAttribute('aria-label',alt);inset.querySelector('span').textContent=caption;}
  }
  if(!readout)return;
  if(focusValue){const label=LIVE_MARKS[key](state);if(focusValue.textContent!==label)focusValue.textContent=label;}
  const live=intermediate?'off':'polite';
  if(outputs.getAttribute?.('aria-live')!==live)outputs.setAttribute('aria-live',live);
  const valueHTML=values.map(([name,value])=>'<div class="lab-value"><span>'+safe(name)+'</span><strong>'+safe(value)+'</strong></div>').join('');
  if(outputs.innerHTML!==valueHTML)outputs.innerHTML=valueHTML;
  if(analysis){const html=lab.compare(state);if(analysis.innerHTML!==html)analysis.innerHTML=html;}
 }
 function refreshPlay(){
  if(!play)return;
  play.textContent=playing?'暂停演示':paused?'继续演示':active===guide.length-1?'重新播放':'播放演示';
  play.setAttribute('aria-label',playing?'暂停演示':paused?'从当前步骤继续':active===guide.length-1?'重新播放演示':'从第一步播放演示');
  play.setAttribute('data-playing',String(playing));
 }
 const nowConnected=()=>container.isConnected!==false;
 function stop(keepPaused=false){
  playing=false;paused=keepPaused;
  if(timer)clearTimeout(timer);
  if(frame)window.cancelAnimationFrame?.(frame);
  timer=frame=0;
  if(!keepPaused)leg=null;
  outputs.setAttribute('aria-live','polite');
  refreshPlay();
 }
 function labelStep(i){
  active=i;
  for(let j=0;j<stepButtons.length;j++)stepButtons[j].setAttribute('aria-pressed',String(i===j));
  note.textContent=i<0?'逐步查看，或播放完整演示。':guide[i][1];
  progressAt(i,0);
 }
 function transition(i,onFinish,reuse=false){
  if(!nowConnected())return;
  if(!reuse){
   const to={...defaults,...guide[i][2]},from={...state};
   leg={from,to,elapsed:0,duration:durationFor(lab,key,from,to)};
   labelStep(i);
  }
  const current=leg,{from,to,duration}=current;
  const finish=()=>{
   Object.assign(state,to);sync();render();progressAt(i,1);frame=0;current.elapsed=duration;onFinish?.();
  };
  if(!duration||current.elapsed>=duration||reduced()||!window.requestAnimationFrame){finish();return;}
  let previous,lastReadout=-Infinity,lastPaint=-Infinity;
  let lastState={};
  function tick(t){
   if(!nowConnected()){stop();return;}
   if(typeof document!=='undefined'&&document.hidden){stop(true);return;}
   if(reduced()){finish();return;}
   current.elapsed+=previous===undefined?0:Math.min(72,t-previous);previous=t;
   const ratio=Math.min(1,current.elapsed/duration);
   if(ratio>=1){finish();return;}
   if(t-lastPaint>=15){
    const next=tweenState(lab,from,to,ratio,LINEAR.has(key));
    if(Object.keys(next).some(k=>next[k]!==lastState[k])){
     Object.assign(state,next);
     const read=t-lastReadout>=88;if(read){sync();lastReadout=t;}render(true,read);lastState=next;
    }
    progressAt(i,ratio);lastPaint=t;
   }
   frame=window.requestAnimationFrame(tick);
  }
  frame=window.requestAnimationFrame(tick);
 }
 function playScene(i,reuse=false){
  if(!playing||!nowConnected()){stop();return;}
  transition(i,()=>{
   if(!playing)return;
   timer=setTimeout(()=>{
    timer=0;
    if(typeof document!=='undefined'&&document.hidden){stop(true);return;}
    if(i+1<guide.length)playScene(i+1);else stop();
   },Math.min(6200,Math.max(2400,guide[i][1].length*77)));
  },reuse);
 }
 for(const node of nodes){
  const event=node.tagName==='SELECT'?'change':'input';
  node.addEventListener(event,()=>{stop();if(active>=0)labelStep(-1);refreshPlay();const key=node.dataset.key;state[key]=node.type==='range'?Number(node.value):node.value;const value=container.querySelector('[data-value="'+key+'"]');if(value)value.textContent=fmt(state[key]);render();});
 }
 for(const node of stepButtons)node.addEventListener('click',()=>{stop();transition(Number(node.dataset.scene),refreshPlay);});
 play?.addEventListener('click',()=>{
  if(playing){stop(true);sync();render();return;}
  if(frame)window.cancelAnimationFrame?.(frame);
  const resume=paused&&active>=0&&!!leg,i=resume?active:0;
  if(!resume&&STARTS[key]){Object.assign(state,defaults,STARTS[key]);sync();render();}
  playing=true;paused=false;refreshPlay();playScene(i,resume);
 });
 container.querySelector('.reset').addEventListener('click',()=>{
  stop();if(active>=0)labelStep(-1);refreshPlay();
  Object.assign(state,defaults);sync();render();
 });
 render();
}
window.CALC_LABS=LABS;window.CALC_LAB_GUIDES=GUIDES;window.mountCalculusLab=mount;
})();
