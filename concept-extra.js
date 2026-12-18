'use strict';
(() => {
const registry=Object.create(null), tau=2*Math.PI;
const esc=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
const fmt=(x,p=3)=>String(Number(x.toFixed(p))).replace('-', '−');
const precise=x=>x!==0&&Math.abs(x)<.000001?x.toExponential(2).replace('-','−'):fmt(x,8);
const seq=(a,b,n=100)=>Array.from({length:n},(_,i)=>a+(b-a)*i/(n-1));
const range=(key,label,min,max,step,value)=>({key,label,min,max,step,value});
const colors={blue:'#234e79',green:'#176044',rust:'#a9412d',mute:'#6a756e'};
let uid=0;
function canvas(bounds,desc,axes=['x','y']){
 const [a,b,c,d]=bounds, W=600,H=318,left=51,right=565,top=30,bottom=275,n=x=>Number(x).toFixed(2);
 const X=x=>left+(x-a)/(b-a)*(right-left),Y=y=>bottom-(y-c)/(d-c)*(bottom-top);
 const marks=[];
 const line=(x,y,u,v,key='blue',w=2,dash=false)=>marks.push('<line x1="'+n(X(x))+'" y1="'+n(Y(y))+'" x2="'+n(X(u))+'" y2="'+n(Y(v))+'" stroke="'+colors[key]+'" stroke-width="'+w+'"'+(dash?' stroke-dasharray="6 5"':'')+' stroke-linecap="round" vector-effect="non-scaling-stroke"/>');
 const path=(p,key='blue',dash=false,w=2.5)=>marks.push('<path d="'+p.map(([x,y],i)=>(i?'L':'M')+n(X(x))+' '+n(Y(y))).join(' ')+'" fill="none" stroke="'+colors[key]+'" stroke-width="'+w+'"'+(dash?' stroke-dasharray="6 5"':'')+' stroke-linecap="round" stroke-linejoin="round" vector-effect="non-scaling-stroke"/>');
 const area=(p,key='green')=>marks.push('<path d="'+p.map(([x,y],i)=>(i?'L':'M')+n(X(x))+' '+n(Y(y))).join(' ')+' Z" fill="'+colors[key]+'" fill-opacity=".14"/>');
 const point=(x,y,key='rust',r=5)=>marks.push('<circle cx="'+n(X(x))+'" cy="'+n(Y(y))+'" r="'+r+'" fill="'+colors[key]+'" stroke="#fffefa" stroke-width="1.5"/>');
 const label=(x,y,t,key='blue',anchor='start')=>marks.push('<text x="'+n(X(x))+'" y="'+n(Y(y))+'" fill="'+colors[key]+'" text-anchor="'+anchor+'" font-size="18" font-weight="650" paint-order="stroke" stroke="#fbfaf5" stroke-width="3">'+esc(t)+'</text>');
 const f=(fn,l=a,r=b,key='blue',dash=false)=>path(seq(l,r,145).map(x=>[x,fn(x)]),key,dash);
 const arrow=(x,y,u,v,key='green',w=2)=>{
  line(x,y,u,v,key,w);
  const end=[X(u),Y(v)],sx=X(u)-X(x), sy=Y(v)-Y(y),len=Math.hypot(sx,sy);
  if(len>4){const dx=sx/len,dy=sy/len,size=Math.min(9,len*.45),r=.5;marks.push('<path d="M'+n(end[0]-size*(dx-r*dy))+' '+n(end[1]-size*(dy+r*dx))+' L'+n(end[0])+' '+n(end[1])+' L'+n(end[0]-size*(dx+r*dy))+' '+n(end[1]-size*(dy-r*dx))+'" stroke="'+colors[key]+'" stroke-width="'+w+'" fill="none" stroke-linecap="round" vector-effect="non-scaling-stroke"/>');}
 };
 let scaffold='';
 for(let i=0;i<=8;i++){let x=left+i*(right-left)/8;scaffold+='<path d="M'+x+' '+top+'V'+bottom+'" stroke="#e6eae3"/>';}
 for(let i=0;i<=5;i++){let y=top+i*(bottom-top)/5;scaffold+='<path d="M'+left+' '+y+'H'+right+'" stroke="#e6eae3"/>';}
 if(axes){
  const z=X(Math.max(a,Math.min(0,b))),v=Y(Math.max(c,Math.min(0,d)));
  scaffold+='<path d="M'+left+' '+v+'H'+right+' M'+z+' '+top+'V'+bottom+'" stroke="#6a7e72" stroke-width="1.3"/>';
  if(axes[0])scaffold+='<text x="'+right+'" y="300" text-anchor="end" fill="#394c45" font-size="17">'+esc(axes[0])+'</text>';
  if(axes[1])scaffold+='<text x="'+left+'" y="23" fill="#394c45" font-size="17">'+esc(axes[1])+'</text>';
 }
 const clip='cx-'+ ++uid;
 const html=()=>'<svg viewBox="0 0 '+W+' '+H+'" width="600" height="318" role="img" aria-label="'+esc(desc)+'" style="width:100%;height:auto;display:block"><defs><clipPath id="'+clip+'"><rect x="'+left+'" y="'+top+'" width="'+(right-left)+'" height="'+(bottom-top)+'"/></clipPath></defs><rect x="1" y="1" rx="12" width="598" height="316" fill="#fbfaf5"/>'+scaffold+'<g clip-path="url(#'+clip+')">'+marks.join('')+'</g></svg>';
 return {line,path,area,point,label,f,arrow,html};
}
const add=(key,title,controls,desc,draw)=>{registry[key]={title,controls,desc,draw};};
const taylor=(x,n)=>{let sum=1,term=1;for(let k=1;k<=n;k++){term*=x*(.5-k+1)/k;sum+=term;}return sum;};
add('taylor/binomial','以多项式逼近平方根',[range('n','保留到次数',0,9,1,2),range('x','观察点 x',-.95,.95,.05,.6)],
 '蓝线是平方根，绿色虚线是围绕零点的多项式；两点间的橙线表示截断误差。',({n,x})=>{
 const g=canvas([-1,1,-.1,1.55],'平方根曲线与二项式截断多项式',['x','函数值']), y=Math.sqrt(1+x),p=taylor(x,n);
 g.f(s=>Math.sqrt(1+s),-1,1);g.f(s=>taylor(s,n),-1,1,'green',true);g.line(x,y,x,p,'rust',3);g.point(x,y);g.point(x,p,'green');g.label(-.94,1.42,'√(1+x) 与 Pₙ(x)'); 
 return [g.html(),'真值 '+fmt(y,6)+'，近似 '+fmt(p,6)+'，绝对误差 '+precise(Math.abs(y-p))+'。图中仅在 |x|<1 比较截断；端点的级数收敛要另行判断。'];
});
add('antiderivatives/trig-sub','平方根取非负值，余弦可以为负',[range('deg','角度 θ（度）',-180,180,1,52)],
 '单位圆上纵坐标是 sin θ；阴影三角形的横边长度是 |cos θ|。',({deg})=>{
 const t=deg*Math.PI/180,x=Math.cos(t),y=Math.sin(t),g=canvas([-2.62,2.62,-1.25,1.25],'单位圆上的有向坐标 cos θ、sin θ 与非负横边',['cos θ','sin θ']);
 g.path(seq(0,tau).map(q=>[Math.cos(q),Math.sin(q)]));g.area([[0,0],[x,0],[x,y]]);g.line(0,0,x,y,'blue');g.line(0,0,x,0,'rust',3);g.line(x,0,x,y,'green',2,true);g.point(x,y);g.label(-2.48,1.01,'半径 a=1');
 return [g.html(),'若代换 x=sin θ，则 √(1−x²)=|cos θ|。当前 cos θ='+fmt(x)+'，根式为 '+fmt(Math.abs(x))+'；超出 [−90°,90°] 时，不能把余弦直接写成根式。'];
});
add('applications/force-work','同宽闸门越深，所受水压越大',[range('h','闸门浸没高度 H（米）',.5,4,.1,2.5),range('r','观察深度占 H 的比例',.05,1,.05,.6)],
 '横向箭头表示各深度压强大小。深度沿竖直轴向下增加。',({h,r})=>{
 const y=h*r,g=canvas([-.5,4.65,-4.12,.45],'宽度固定的竖直闸门及随深度增加的压力分布',['压强比例（p / ρg）','水面']);
 g.area([[0,0],[0,-h],[h,-h]]);g.line(0,0,0,-h,'blue',4);
 for(let j=1;j<=7;j++){const q=h*j/7;g.arrow(0,-q,q,-q,'green',1.8);}
 g.arrow(0,-y,y,-y,'rust',3);g.label(.08,-.28,'向下加深');
 return [g.html(),'深度 '+fmt(y)+' m 处的压强 p=ρgy。以淡水 ρ=1000 kg/m³、g=9.8 m/s² 和闸门宽 1 m 计算，当前压强 '+fmt(9.8*y,2)+' kPa；总力 ∫₀ᴴρgy dy='+fmt(4.9*h*h,2)+' kN。'];
});
add('series/methods','交错级数：两串部分和把极限夹住',[range('n','截断项数 n',1,20,1,6)],
 '交错调和级数的部分和在 ln 2 的两侧交替；相邻两个部分和之间的竖线标出误差夹逼。',({n})=>{
 const g=canvas([0,22,.38,1.07],'交错调和级数的部分和散点与极限 ln 2',['项数 n','部分和']), terms=[];let s=0;
 for(let i=1;i<=21;i++){s+=(i%2?1:-1)/i;terms.push(s);}
 g.line(0,Math.log(2),22,Math.log(2),'green',1,true);
 for(let i=1;i<=21;i++)g.point(i,terms[i-1],i===n?'rust':'blue',i===n?6:3.5);
 g.line(n,terms[n-1],n,terms[n],'rust',2);g.label(15,.72,'ln 2','green');
 return [g.html(),'Sₙ='+fmt(terms[n-1],6)+'。本例极限夹在 Sₙ 与 Sₙ₊₁ 之间，区间长等于下一项绝对值 1/(n+1)='+fmt(1/(n+1),6)+'。这条误差界要求交错项的绝对值递减到零。'];
});
add('curves/connections','极坐标面积来自小扇形',[range('deg','扫过的角度（度）',0,360,1,128)],
 '橙点为极径端点，浅绿面积从零角起扫过；图中完整边界为 r=1+cos θ。',({deg})=>{
 const end=deg*Math.PI/180,g=canvas([-2.8,3.6,-1.51,1.54],'极坐标心形线随扫描角变化的面积',['x','y']);
 const xy=t=>[(1+Math.cos(t))*Math.cos(t),(1+Math.cos(t))*Math.sin(t)];
 g.area([[0,0],...seq(0,end).map(xy)]);g.path(seq(0,tau,181).map(xy));g.line(0,0,...xy(end),'rust',2.8);g.point(...xy(end));
 return [g.html(),'每个窄扇形的面积约为 ½r²Δθ。扫描到 '+deg+'° 时，累积面积 ¾θ+sin θ+⅛sin(2θ)='+fmt(.75*end+Math.sin(end)+Math.sin(2*end)/8)+'；这里 θ 用弧度，完整一圈恰扫过一次。'];
});
add('space/connections','空间螺旋：升高速度改变曲率',[range('b','每弧度高度增量 b',0,1.5,.05,.55),range('t','观察参数 t',0,6,.05,2.3)],
 '螺旋线的斜投影；绿色箭头为当前切向，曲率根据空间坐标计算。',({b,t})=>{
 const g=canvas([-1.7,3.35,-1.85,3.2],'螺旋线斜投影和当前速度方向',['斜投影','斜投影']);
 const px=(x,y,z)=>[x+.18*z,.45*y+.28*z], point=s=>px(Math.cos(s),Math.sin(s),b*s);
 g.path(seq(0,6.3,160).map(point));const v=point(t),u=px(-Math.sin(t),Math.cos(t),b);
 g.arrow(...v,v[0]+.58*u[0],v[1]+.58*u[1]);g.point(...v);
 return [g.html(),'轨迹 r(t)=(cos t,sin t,bt)。空间速度大小 √(1+b²)='+fmt(Math.hypot(1,b))+'，曲率 κ=1/(1+b²)='+fmt(1/(1+b*b))+'。斜投影的形状可能变形，不能直接拿来读空间曲率。'];
});
add('multiple/connections','柱坐标把圆柱切成扇柱',[range('deg','角度上界（度）',15,360,1,100),range('r','圆柱半径 R',.4,1.6,.05,1.05)],
 '浅绿是三维扇柱在底面的投影；绿色竖边标出固定高度，橙色为上界射线。',({deg,r})=>{
 const end=deg*Math.PI/180,H=1,g=canvas([-2.1,2.12,-1.14,1.72],'圆柱区域的斜投影和可调扫描扇柱',null), p=(t,h=0)=>[r*Math.cos(t),.45*r*Math.sin(t)+h];
 const base=seq(0,end,121).map(t=>p(t)), cap=seq(0,end,121).map(t=>p(t,H));
 g.area([[0,0],...base]);g.area([[0,H],...cap]);g.path(base);g.path(cap,'green');g.line(0,0,0,H,'green');g.line(...p(0),...p(0,H),'green');g.line(...p(end),...p(end,H),'green');g.line(0,H,...p(end,H),'rust',3);g.line(0,0,...p(end),'rust',2);
 return [g.html(),'高度固定 1。柱坐标体积元 dV=r dr dθ dz；扇柱体积 V=R²θ/2='+fmt(r*r*end/2)+'。不同半径上，同样的角宽对应不同的弧长，这就是体积元中的 r。'];
});
add('surface/field-operators','流场可以同时扩张和旋转',[range('a','膨胀系数 a',-1,1,.05,.45),range('w','旋转系数 ω',-1,1,.05,.8)],
 '规则网格上的箭头显示线性场 F=(ax−ωy, ay+ωx,0)。固定缩放用于避免遮挡。',({a,w})=>{
 const g=canvas([-2.7,2.7,-1.44,1.44],'平面线性向量场的扩张与旋转分量',['x','y']);
 g.path(seq(0,tau).map(t=>[Math.cos(t),Math.sin(t)]),'mute',true,1.3);
 for(const x of [-1.4,-.7,0,.7,1.4])for(const y of [-.9,-.45,0,.45,.9]){
  g.point(x,y,'mute',2.2);g.arrow(x,y,x+.28*(a*x-w*y),y+.28*(a*y+w*x),Math.hypot(x,y)>.75?'green':'blue',1.7);
 }
 return [g.html(),'散度 ∇·F=2a='+fmt(2*a)+'；旋度的 z 分量为 2ω='+fmt(2*w)+'。散度由单位体积的净流出决定，不等于箭头长度；旋度另测环流。'];
});
add('ode/methods','积分因子将原方程变成乘积的导数',[range('c','初始值 y(0)',-1,2,.05,.35),range('t','观察时间 t',0,2,.05,1)],
 '浅色虚线表示积分因子作用后的乘积，蓝色实线为原未知函数。',({c,t})=>{
 const y=x=>1+(c-1)*Math.exp(-x),q=x=>Math.exp(x)+c-1;
 const g=canvas([0,2.13,-1.2,8.7],'原函数 y(t) 和用积分因子乘积 e^t y(t)',['t','数值']);
 g.f(y,0,2);g.f(q,0,2,'green',true);g.point(t,y(t),'blue');g.point(t,q(t),'green');g.label(.13,7.9,'虚线：eᵗy','green');
 return [g.html(),'以 y′+y=1 为例，乘 eᵗ 得 (eᵗy)′=eᵗ。当前 y='+fmt(y(t))+'，乘积 eᵗy='+fmt(q(t))+'。改变初值只令乘积曲线竖直平移，乘积的导数不变。'];
});
add('ode/forced-linear','无阻尼同频驱动产生增长包络',[range('w','驱动角频率 ω',.55,1.45,.05,1),range('t','观察时间 t',0,16,.1,10)],
 '蓝线给出零初值响应；同频时，两条虚线显示增长的包络上界。',({w,t})=>{
 const resonant=Math.abs(w-1)<1e-12,response=x=>resonant?(Math.sin(x)-x*Math.cos(x))/2:(Math.sin(w*x)-w*Math.sin(x))/(1-w*w);
 const g=canvas([0,16.3,-9.5,9.5],'受迫振动的零初值解；共振曲线有随时间增长的包络',['t','位移 y']);
 if(resonant){
 const envelope=x=>Math.hypot(1,x)/2;
 g.f(envelope,0,16,'green',true);g.f(x=>-envelope(x),0,16,'green',true);
 }
 g.f(response,0,16);g.point(t,response(t));
 return [g.html(),(resonant?'ω=1，零初值解 y=(sin t−t cos t)/2。虚线 ±√(1+t²)/2 随 t 增长。':'ω≠1，零初值解 y=(sin(ωt)−ω sin t)/(1−ω²)。固定非共振频率时解有界。')+' 当前 y='+fmt(response(t))+'。此模型 y″+y=sin(ωt) 不含阻尼。'];
});
function has(key){return Object.hasOwn(registry,key);}
function mount(el,key){
 if(!el||!has(key))return false;
 const spec=registry[key],id='ce-'+ ++uid,state=Object.fromEntries(spec.controls.map(c=>[c.key,c.value]));
 el.innerHTML='<section aria-labelledby="'+id+'-heading" style="min-width:0"><h3 id="'+id+'-heading">'+esc(spec.title)+'</h3><p>'+esc(spec.desc)+'</p><div class="concept-extra-plot"></div><div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,180px),1fr));gap:.8rem;margin:.8rem 0">'+spec.controls.map(c=>'<div><label for="'+id+'-'+c.key+'">'+esc(c.label)+' <output class="concept-extra-'+c.key+'" for="'+id+'-'+c.key+'">'+esc(fmt(c.value))+'</output></label><input style="width:100%;accent-color:#176044;min-height:42px" type="range" id="'+id+'-'+c.key+'" data-control="'+c.key+'" min="'+c.min+'" max="'+c.max+'" step="'+c.step+'" value="'+c.value+'"></div>').join('')+'</div><p class="concept-extra-caption" role="status" aria-live="polite" aria-atomic="true"></p></section>';
 const plot=el.querySelector('.concept-extra-plot'),text=el.querySelector('.concept-extra-caption');
 function paint(announce){
  const [markup,caption]=spec.draw(state);plot.innerHTML=markup;
  text.setAttribute('aria-live',announce?'polite':'off');
  text.textContent=caption;
 }
 for(const input of el.querySelectorAll('[data-control]')){
  const sync=(announce)=>{const k=input.dataset.control;state[k]=Number(input.value);el.querySelector('.concept-extra-'+k).textContent=fmt(state[k]);paint(announce);};
  input.addEventListener('input',()=>sync(false));input.addEventListener('change',()=>sync(true));
 }
 paint(true);return true;
}
window.CALC_CONCEPT_EXTRA={has,mount};
})();
