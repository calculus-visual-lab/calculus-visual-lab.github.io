'use strict';
(()=>{
const table={}, add=(key,title,control,limits,bounds,draw)=>table[key]={title,control,limits,bounds,draw};
const n=(x,d=3)=>String(Number(x.toFixed(d))), seq=(a,b,k)=>Array.from({length:k},(_,i)=>a+(b-a)*i/(k-1));
const esc=x=>String(x).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
const math=(x)=>x*x;
add('limits/methods','数列尾部与误差带','误差 ε',[.05,.5,.01,.23],[0,21,0,1.1],(g,e)=>{
g.fill([[0,0],[20,0],[20,e],[0,e]],'green');g.line(0,e,20,e,'green',true);
for(let k=1;k<=20;k++)g.dot(k,1/k,1/k<e?'green':'rust');return '蓝绿带表示 |aₙ| < ε；数列 aₙ=1/n 从 n='+ (Math.floor(1/e+1e-10)+1)+' 起进入带内。';});
add('limits/infinity','曲线怎样贴近渐近线','观察位置 x',[1,9,.1,3],[-10,10,-1.2,3],(g,x)=>{
g.line(-10,1,10,1,'green',true);g.curve(t=>1+1/t,-10,-.12);g.curve(t=>1+1/t,.12,10);g.line(x,1,x,1+1/x,'rust');g.dot(x,1+1/x);return '对 f(x)=1+1/x，竖线段长 1/x='+n(1/x)+'。x 正向增大时，曲线接近 y=1。';});
add('continuity/connections','水平线穿过连续曲线','水平线高度 k',[-1,3,.05,1],[-2,2,-1.5,3.5],(g,k)=>{
g.curve(t=>Math.sin(t*Math.PI/4)+1,-2,2);g.line(-2,k,2,k,'rust',true);if(k>=0&&k<=2)g.dot(4*Math.asin(k-1)/Math.PI,k);
return k<0||k>2?'k 超出端点值 [0,2]，本图没有交点。':'k 位于端点值之间，图上至少有一个交点；本例曲线严格递增，故交点唯一。';});
add('derivatives/connections','切线近似的误差','观察位置 x',[.2,4,.05,2.4],[0,4.3,0,2.65],(g,x)=>{
g.curve(Math.sqrt,0,4.3);g.curve(t=>1+(t-1)/2,0,4.3,'green',true);g.line(x,Math.sqrt(x),x,(x+1)/2,'rust');g.dot(x,Math.sqrt(x));return '在 x=1 处用切线 L(x)=1+(x−1)/2 近似 √x；当前两者之差为 '+n((x+1)/2-Math.sqrt(x))+'。';});
add('derivatives/related-rates','涨水时，半径和面积同时变化','时刻 t',[0,3,.05,1.5],[-4.2,4.2,-1.86,1.86],(g,t)=>{
const r=1+t/4;g.circle(r,'green');g.circle(1,'blue',true);g.line(0,0,r,0,'rust');g.dot(r,0);
return '圆形水面半径 r=1+t/4；初始圆为虚线。面积变化率 dA/dt=2πr·dr/dt='+n(Math.PI*r/2)+'，随半径增大。';});
add('derivatives/hyperbolic','双曲余弦是两条指数曲线的平均','观察位置 x',[-2,2,.05,.65],[-2.2,2.2,-.4,8],(g,x)=>{
g.curve(Math.exp,-2,2,'green',true);g.curve(t=>Math.exp(-t),-2,2,'rust',true);g.curve(Math.cosh,-2,2);g.dot(x,Math.cosh(x));return '蓝线 cosh x=(eˣ+e⁻ˣ)/2；在 x='+n(x)+' 时，两个指数值的平均为 '+n(Math.cosh(x))+'。';});
add('mvt/ideas','中值定理：割线与平行切线','右端点 b',[.35,2,.05,1.5],[-.2,2.3,-.5,4.8],(g,b)=>{
const c=b/2;g.curve(math,0,2.22);g.line(0,0,b,b*b,'rust');g.curve(t=>b*(t-c)+c*c,0,2.25,'green',true);g.dot(c,c*c,'green');return 'f(x)=x² 在 [0,b] 的割线斜率是 b。c=b/2='+n(c)+' 时，切线斜率 2c 与割线斜率相同。';});
add('mvt/newton','用切线的零点代替曲线的零点','迭代次数',[0,4,1,0],[0,3.2,-2.6,7.5],(g,k)=>{
let x=3;for(let i=0;i<k;i++)x=(x+2/x)/2;const p=(x+2/x)/2;g.curve(t=>t*t-2,0,3.05);g.curve(t=>x*x-2+2*x*(t-x),0,3.15,'green',true);g.dot(x,x*x-2);g.dot(p,0,'green');return '对 f(x)=x²−2，从 x₀=3 开始。当前 xₖ='+n(x,6)+'；切线与横轴相交于 xₖ₊₁='+n(p,6)+'。';});
add('mvt/elasticity','同一需求曲线上的弹性','价格 p',[.5,9,.1,5],[0,10.6,-.5,11],(g,p)=>{
g.curve(t=>10-t,0,10);g.line(p,0,p,10-p,'green',true);g.dot(p,10-p);return '需求 q=10−p 的斜率一直是 −1；价格弹性 (dq/dp)·p/q='+n(-p/(10-p))+'，却随位置改变。';});
add('antiderivatives/ideas','原函数族相差一个常数','积分常数 C',[-2,2,.1,.7],[-2.1,2.1,-2.4,6],(g,c)=>{
g.curve(math,-2,2,'blue',true);g.curve(t=>t*t+c,-2,2,'green');g.dot(0,c,'green');return '实线 F(x)=x²+C 是虚线 x² 的竖直平移。F(0)='+n(c)+'，但整条曲线的导数仍是 2x。';});
add('antiderivatives/methods','换元时，面积区间一起改变','积分上限 b',[.1,1.6,.05,.7],[0,2.65,0,3.6],(g,b)=>{
g.fill([[0,0],[b*b,0],[b*b,1],[0,1]],'green');g.fill([[0,0],[b,0],[b,2*b]],'rust');g.curve(x=>2*x,0,1.73,'rust');g.line(0,1,2.6,1,'green');return '橙色：∫₀ᵇ 2x dx。以 u=x² 换元后，绿色：∫₀ᵇ² 1 du。横轴分别读成 x 和 u，两块面积都为 '+n(b*b)+'。';});
add('definite/quadrature','梯形如何逼近曲边面积','等宽分段数',[1,18,1,4],[0,2.1,0,4.4],(g,k)=>{
for(let i=0;i<k;i++){const a=2*i/k,b=2*(i+1)/k;g.fill([[a,0],[b,0],[b,b*b],[a,a*a]],'green');g.line(a,0,a,a*a,'green',true);g.line(a,a*a,b,b*b,'green');}g.curve(math,0,2);
return '分段把曲线换成弦。对 x²，梯形公式的结果为 '+n(8/3+4/(3*k*k))+'；精确值为 8/3。';});
add('applications/methods','函数平均值保留总积分','区间右端 b',[.3,2,.05,1.6],[0,2.1,-.06,4.2],(g,b)=>{
g.fill([[0,0],...seq(0,b,31).map(x=>[x,x*x]),[b,0]],'blue');g.line(0,b*b/3,b,b*b/3,'green',true);g.line(b,0,b,b*b/3,'green',true);g.curve(math,0,b);
return '[0,b] 上 x² 的函数平均值为 b²/3='+n(b*b/3)+'。以它为高的等宽矩形，与蓝色曲边区域面积相等。';});
add('applications/force-work','弹簧做功是力的累积','拉伸到 x',[.1,2,.05,1],[-.1,2.2,-.1,6.5],(g,x)=>{
g.fill([[0,0],[x,0],[x,3*x]],'green');g.curve(t=>3*t,0,2.12);g.dot(x,3*x);
return '对拉伸量 s，外力 F(s)=3s（准静态）。从 0 拉伸到 x，图中面积是外力所做的功：3x²/2='+n(1.5*x*x)+'。';});
add('curves/parametric-calculus','椭圆上，参数速度给出切线','参数 t（弧度）',[0,6.28,.01,.85],[-3.35,3.35,-1.48,1.48],(g,t)=>{
const X=2*Math.cos(t),Y=Math.sin(t),dx=-2*Math.sin(t),dy=Math.cos(t);
g.trace(seq(0,2*Math.PI,121).map(t=>[2*Math.cos(t),Math.sin(t)]));g.line(X-.56*dx,Y-.56*dy,X+.56*dx,Y+.56*dy,'green',true);g.dot(X,Y);
return '椭圆 (2 cos t, sin t) 的速度向量是 ('+n(dx)+', '+n(dy)+')。'+(Math.abs(dx)>.02?'dy/dx='+n(dy/dx)+ '。':'x 方向速度接近零，切线近乎竖直。');});
add('space/ideas','点积决定带符号的投影','两向量夹角（度）',[0,180,1,65],[-4.2,4.2,-2.27,2.27],(g,a)=>{
const t=a*Math.PI/180,x=2*Math.cos(t),y=2*Math.sin(t);
g.line(0,0,2.5,0,'green');g.line(0,0,x,y,'blue');g.line(x,y,x,0,'rust',true);g.dot(x,0);return '长度 2 的蓝向量在绿色单位方向上的标量投影为 2cos θ='+n(x)+'。角度超过 90° 时，投影落在反向。';});
add('multivariate/chain-implicit','沿等值线移动：隐函数的切线','观察点横坐标 x',[-1.8,1.8,.05,1],[-3.75,3.75,-1.66,1.66],(g,x)=>{
const y=Math.sqrt(1-x*x/4),d=-x/(4*y);g.trace(seq(0,2*Math.PI,130).map(t=>[2*Math.cos(t),Math.sin(t)]));g.line(x-.55,y-.55*d,x+.55,y+.55*d,'green',true);g.dot(x,y);
return '在椭圆 x²/4+y²=1 的上半支，求导得 y′=−x/(4y)。当前切线斜率是 '+n(d)+'。';});
add('multimax/ideas','鞍点：不同截面有相反凹凸','截面方向（度）',[0,180,1,20],[-2,2,-4.2,4.2],(g,a)=>{
const c=Math.cos(a*Math.PI/90);g.curve(t=>c*t*t,-2,2);g.dot(0,0);
return '沿单位方向 (cos θ, sin θ) 切开 z=x²−y²，得到 z=t² cos(2θ)。系数现在为 '+n(c)+'；正值向上弯，负值向下弯。';});
add('multimax/connections','约束最优可以落在边界','目标顶点 a',[-1,3,.05,2.5],[-.1,2.12,-10,.4],(g,a)=>{
const x=Math.min(2,Math.max(0,a)), f=t=>-((t-a)**2);
g.curve(f,0,2);g.dot(0,f(0),'green');g.dot(2,f(2),'green');g.dot(x,f(x));
return '在可行区间 [0,2] 上最大化 −(x−a)²。顶点超出区间时，最大值出现在最近的端点；当前 x*='+n(x)+'。';});
add('line-integrals/methods','沿不同路径，保守场的功相同','路径弯曲程度',[.2,3,.05,1],[-.1,1.2,-.1,1.16],(g,a)=>{
g.curve(x=>x**a,0,1);g.curve(x=>x,0,1,'green',true);g.dot(0,0);g.dot(1,1);
return '实线与虚线均从 (0,0) 到 (1,1)。对 F=(2x,2y)=∇(x²+y²)，沿任一路径的功都等于势函数的端点之差 2。';});
add('ode/methods','积分因子把线性方程化为乘积求导','初始值 C',[-2,3,.1,2],[0,4.1,-2.3,3.1],(g,c)=>{
g.line(0,1,4,1,'green',true);g.curve(t=>1+(c-1)*Math.exp(-t),0,4);g.dot(0,c);
return '方程 y′+y=1 的解为 y=1+(C−1)e⁻ᵗ，其中 y(0)=C。乘上 eᵗ 后，左边是 (eᵗy)′。';});
add('ode/logistic','Logistic 曲线趋近承载上限','初始比例 y₀/K',[.05,.95,.01,.15],[0,8.25,0,1.05],(g,q)=>{
g.line(0,1,8,1,'green',true);g.curve(t=>1/(1+(1/q-1)*Math.exp(-t)),0,8);g.dot(0,q);
return '纵轴表示 y/K，模型取增长率 r=1。虚线 y/K=1 对应承载上限；当初始比例低于 1/2，曲线先加速增长，在比例 1/2 后减速。';});
add('limits/ideas','分段图像与竖线检验','输入 x',[-2,2,.1,.5],[-2.2,2.2,-1.35,3.25],(g,x)=>{
const f=t=>t<0?1+t:1+t*t/2;g.curve(f,-2,2);g.line(x,-1.2,x,f(x),'green',true);g.dot(x,f(x));return '蓝线由 x<0 的 1+x 和 x≥0 的 1+x²/2 拼成。竖线 x='+n(x)+' 只交一次，对应唯一输出 '+n(f(x))+'。';});
add('continuity/methods','同一拼接点，左右极限未必相等','右支起点 k',[-1,3,.1,.4],[-2.1,2.1,-2.3,5.2],(g,k)=>{
g.curve(x=>1+x,-2,0);g.curve(x=>k+x*x/2,0,2,'green');if(Math.abs(k-1)>1e-9)g.dot(0,1,'blue',true);g.dot(0,k);return '左支为 1+x，右支为 k+x²/2 并包含 x=0。左右极限分别为 1 和 '+n(k)+'；只有 k=1 时连续。';});
add('derivatives/methods','链式法则：外层斜率乘内层斜率','输入 x',[-1.5,1.5,.05,.7],[-1.65,1.65,-.25,5.3],(g,x)=>{
const d=4*x**3;g.curve(t=>t**4,-1.5,1.5);g.line(x-.34,x**4-.34*d,x+.34,x**4+.34*d,'green');g.dot(x,x**4);return '将 x↦x² 和 u↦u² 复合，得到 x⁴。内层斜率 2x='+n(2*x)+'，在 u=x² 处外层斜率 2u='+n(2*x*x)+'，积为 '+n(d)+'。';});
add('derivatives/elementary','自然对数的斜率随 x 衰减','切点 x',[.3,4,.05,1.4],[0,4.25,-2,1.7],(g,x)=>{
const u=Math.log(x),d=1/x;g.curve(Math.log,.13,4.2);g.line(x-.52,u-.52*d,x+.52,u+.52*d,'green');g.dot(x,u);return '蓝线为 ln x（x>0），绿线为切线。当前导数 1/x='+n(d)+'；x 越大，切线越平。';});
add('mvt/methods','洛必达法则比较的是变化率之比','去心邻域内的 x',[.05,1.4,.05,.7],[0,1.48,0,3.2],(g,x)=>{
g.curve(t=>Math.expm1(t),0,1.4);g.curve(t=>t,0,1.4,'green');g.dot(x,Math.expm1(x));g.dot(x,x,'green');return 'f=eˣ−1 与 g=x 都趋零；x>0 时 g′=1。函数值之比为 '+n(Math.expm1(x)/x)+'，导数之比 eˣ='+n(Math.exp(x))+'；两者通常不同，极限同为 1。';});
add('taylor/methods','误差和上界是两条不同的线','观察点 x',[0,2,.05,1.2],[0,2.15,0,2.15],(g,x)=>{
g.curve(t=>Math.exp(-t)-1+t,0,2);g.curve(t=>t*t/2,0,2,'green',true);g.line(x,Math.exp(-x)-1+x,x,x*x/2,'rust');g.dot(x,Math.exp(-x)-1+x);return 'e⁻ˣ 的一次近似为 1−x，实际误差是 '+n(Math.exp(-x)-1+x)+'。因 [0,x] 上二阶导数不超过 1，拉格朗日上界为 x²/2='+n(x*x/2)+'。';});
add('taylor/connections','同一展开，近端与端点的精度不同','最高幂次数 N',[1,12,1,3],[-1.08,1.08,-.6,2.25],(g,k)=>{
const f=x=>Array.from({length:k+1},(_,i)=>x**i).reduce((a,b)=>a+b,0);g.curve(x=>1/(1-x),-.98,.94);g.curve(f,-1,1,'green',true);g.dot(-1,f(-1));return '蓝线为 1/(1−x)，绿虚线为几何级数的有限和。在 |x|<1 时收敛到蓝线；在 x=−1 处，部分和在 0 与 1 之间交替，并不趋于 1/2。';});
add('antiderivatives/connections','分部积分：导数从一个因子转给另一个','积分上限 b',[0,2,.05,1],[0,2.18,0,16],(g,b)=>{
g.curve(Math.exp,0,2,'green');g.curve(t=>t*Math.exp(t),0,2);g.fill([[0,0],...seq(0,b,45).map(t=>[t,Math.exp(t)]),[b,0]],'green');g.dot(b,b*Math.exp(b));return '取 u=x，dv=eˣ dx。积分 ∫₀ᵇ xeˣ dx 用端点项 b eᵇ 减去图中绿色面积 eᵇ−1，得到 '+n((b-1)*Math.exp(b)+1)+'。';});
add('definite/connections','同一原函数，两端高度差给出积分','右端点 b',[.25,2,.05,1.6],[0,2.15,-.14,4.35],(g,b)=>{
g.curve(t=>t*t,0,2);g.line(.25,.25**2,b,.25**2,'green',true);g.line(b,.25**2,b,b*b,'rust');g.dot(.25,.25**2);g.dot(b,b*b);return '图中画的是原函数 F(x)=x²（不是被积函数 2x）。积分 ∫₀.₂₅ᵇ 2x dx 等于图上的高度差 '+n(b*b-.25**2)+'。';});
add('space/methods','叉积的长度给出平行四边形面积','两向量夹角（度）',[0,180,1,45],[-2,3.8,-.25,2.05],(g,d)=>{
const t=d*Math.PI/180,x=1.5*Math.cos(t),y=1.5*Math.sin(t);g.fill([[0,0],[2,0],[2+x,y],[x,y]],'blue');g.trace([[0,0],[2,0],[2+x,y],[x,y],[0,0]]);g.line(x,0,x,y,'rust',true);return '两向量长度为 2 和 1.5。叉积垂直于平行四边形所在平面，模长 3 sin θ='+n(3*Math.sin(t))+'。';});
add('multivariate/methods','固定方向后的曲线，与切平面的截线','方向 θ（度）',[0,360,1,30],[-1.65,1.65,-3,9],(g,d)=>{
const t=d*Math.PI/180,a=Math.cos(t),b=Math.sin(t),v=x=>(1+x*a)**2+(1+x*b)**2,m=2*(a+b);g.curve(v,-1.5,1.5);g.curve(x=>2+m*x,-1.5,1.5,'green',true);g.dot(0,2);return '沿 (cos θ,sin θ) 切过 (1,1)，比较 z=x²+y² 与切平面。横轴为沿该方向的有符号位移，截线斜率是 '+n(m)+'。θ=0° 与 90° 分别对应两个偏导。';});
add('multivariate/taylor-two','二阶项随截面方向改变','方向 θ（度）',[0,180,1,32],[-1.53,1.53,-5.4,6],(g,d)=>{
const t=d*Math.PI/180,a=Math.cos(t),b=Math.sin(t),c=a*a+2*a*b-b*b;
g.curve(x=>c*x*x+.18*(a*x)**3,-1.5,1.5);g.curve(x=>c*x*x,-1.5,1.5,'green',true);g.dot(0,0);return '蓝线截自 x²+2xy−y²+0.18x³，绿虚线保留二次项。对二次型 x²+2xy−y²，方向二阶系数为 '+n(c)+'；它等于方向向量夹住 Hessian 再除以 2。';});
add('multiple/methods','雅可比因子就是面积缩放率','横向缩放 a',[.25,2,.05,1.35],[-.19,3.3,-.17,1.5],(g,a)=>{
g.trace([[0,0],[1,0],[1,1],[0,1],[0,0]],'green',true);g.fill([[0,0],[a,0],[a+.65,1],[.65,1]],'blue');g.trace([[0,0],[a,0],[a+.65,1],[.65,1],[0,0]]);return '把单位正方形经 (u,v)↦(au+0.65v,v) 映到蓝色平行四边形。剪切只改变形状，|det J|=a='+n(a)+'，也是面积。';});
add('line-integrals/ideas','方向会改变功的符号，不改变弧长','沿圆转过的角度（度）',[-270,270,5,90],[-1.9,1.9,-1.5,1.5],(g,d)=>{
const t=d*Math.PI/180;g.circle(1,'green',true);g.trace(seq(0,t,95).map(s=>[Math.cos(s),Math.sin(s)]));g.dot(Math.cos(t),Math.sin(t));return '沿单位圆从 (1,0) 转到角 θ，∫ds=|θ|='+n(Math.abs(t))+'。向量场 F=(−y,x) 在同一路径做功为 θ='+n(t)+'（角度用弧度）。';});
add('line-integrals/green-flux','平面散度与外向通量同步变化','圆半径 R',[.25,1.5,.05,.9],[-2.35,2.35,-1.92,1.92],(g,r)=>{
g.circle(r);for(const t of seq(0,2*Math.PI,9).slice(0,-1)){const x=r*Math.cos(t),y=r*Math.sin(t);g.line(.77*x,.77*y,1.16*x,1.16*y,'rust');}return '对 F=(x,y)，边界场与外法向同向，法向分量为 R。沿圆积分与圆内积分 ∬2 dA 都给出 2πR²='+n(2*Math.PI*r*r)+'。';});
add('surface/ideas','面积不随法向变号，通量会','与场方向的夹角（度）',[0,180,1,45],[-2,2.9,-1.55,1.55],(g,d)=>{
const t=d*Math.PI/180,tx=-Math.sin(t),ty=Math.cos(t);g.line(-1.2*tx,-1.2*ty,1.2*tx,1.2*ty,'blue');g.line(0,0,1.2*Math.cos(t),1.2*Math.sin(t),'rust');g.line(0,.22,1.55,.22,'green');g.dot(0,0);return '图是单位面积平片的侧视图。绿线示单位场方向，橙线示选定法向。通量为 cos θ='+n(Math.cos(t))+'；法向反转时面积仍为 1。';});
add('surface/methods','旋度通量与边界环流共用一个方向','圆盘半径 R',[.25,1.5,.05,1],[-2.15,2.15,-1.73,1.73],(g,r)=>{
const pts=seq(0,2*Math.PI,100).map(a=>[r*Math.cos(a),r*Math.sin(a)]);g.fill(pts,'blue');g.trace(pts);g.dot(r,0);g.line(r,0,r,.33,'rust');return '从 +z 方向俯视圆盘；右端橙线标出逆时针切向。F=(−y,x,0) 的旋度向上分量是 2，两边积分都为 2πR²='+n(2*Math.PI*r*r)+'。';});
add('ode/ideas','方向场与平衡解先于分离变量','初始值 y₀',[-2,2,.1,1],[0,4.15,-2.3,2.3],(g,y)=>{
g.line(0,0,4,0,'green',true);for(let x=.2;x<4;x+=.43)for(let z=-2;z<=2;z+=.5){g.line(x-.1,z+.1*z,x+.1,z-.1*z,'green');}g.curve(t=>y*Math.exp(-t),0,4);g.dot(0,y);return '模型 y′=−y：每小段斜率为 −y。水平虚线 y=0 是独立的平衡解；非零初值沿 y=y₀e⁻ᵗ 衰减，但不会在有限时刻穿过 0。';});
const axisLabels={
 'limits/methods':['项号 n','项值 aₙ'],
 'limits/infinity':['x','f(x)'],
 'limits/ideas':['输入 x','输出 y'],
 'continuity/connections':['x','f(x)'],
 'continuity/methods':['x','f(x)'],
 'derivatives/methods':['x','x⁴'],
 'derivatives/connections':['x','函数值'],
 'derivatives/elementary':['x','ln x'],
 'derivatives/related-rates':['平面 x','平面 y'],
 'derivatives/hyperbolic':['x','函数值'],
 'mvt/ideas':['x','f(x)'],
 'mvt/methods':['x','函数值'],
 'mvt/newton':['x','f(x)'],
 'mvt/elasticity':['价格 p','需求量 q'],
 'taylor/methods':['x','误差'],
 'taylor/connections':['x','函数值或部分和'],
 'antiderivatives/ideas':['x','F(x)'],
 'antiderivatives/methods':['原坐标 x / 新坐标 u','被积函数'],
 'antiderivatives/connections':['x','被积函数'],
 'definite/connections':['x','F(x)'],
 'definite/quadrature':['x','函数值'],
 'applications/methods':['x','函数值或平均值'],
 'applications/force-work':['位移','力'],
 'curves/parametric-calculus':['x','y'],
 'space/ideas':['水平分量','竖直分量'],
 'space/methods':['水平分量','竖直分量'],
 'multivariate/chain-implicit':['x','y'],
 'multivariate/methods':['截面位移','高度 z'],
 'multivariate/taylor-two':['截面位移 t','高度 z'],
 'multimax/ideas':['截面位移 t','高度 z'],
 'multimax/connections':['可行位置 x','目标值'],
 'multiple/methods':['水平坐标','竖直坐标'],
 'line-integrals/ideas':['x','y'],
 'line-integrals/methods':['x','y'],
 'line-integrals/green-flux':['x','y'],
 'surface/ideas':['水平分量','竖直分量'],
 'surface/methods':['x','y'],
 'ode/ideas':['时间 t','状态 y'],
 'ode/methods':['时间 t','状态 y'],
 'ode/logistic':['时间 t','状态 y/K']
};
const metricGraphs=new Set(['derivatives/related-rates','curves/parametric-calculus','space/ideas','space/methods','multivariate/chain-implicit','multiple/methods','line-integrals/ideas','line-integrals/methods','line-integrals/green-flux','surface/ideas','surface/methods']);
const ink={blue:'#285b92',green:'#19755f',rust:'#b54c34'};
let serial=0;
function graph([xmin,xmax,ymin,ymax],id,key){
 const out=[],left=48,right=527,top=16,bottom=228;
 if(metricGraphs.has(key)){
  const target=(right-left)/(bottom-top),dx=xmax-xmin,dy=ymax-ymin;
  if(dx/dy>target){const extra=(dx/target-dy)/2;ymin-=extra;ymax+=extra;}
  else{const extra=(dy*target-dx)/2;xmin-=extra;xmax+=extra;}
 }
 const X=x=>left+(x-xmin)*(right-left)/(xmax-xmin),Y=y=>bottom-(y-ymin)*(bottom-top)/(ymax-ymin);
 const at=([x,y])=>X(x).toFixed(2)+','+Y(y).toFixed(2);
 const trace=(ps,c='blue',dash=false)=>out.push('<polyline points="'+ps.map(at).join(' ')+'" fill="none" stroke="'+ink[c]+'" stroke-width="2.5" '+(dash?'stroke-dasharray="6 5"':'')+' stroke-linecap="round" stroke-linejoin="round" vector-effect="non-scaling-stroke"/>');
 const ticks=(a,b)=>{const r=(b-a)/5,p=10**Math.floor(Math.log10(r)),step=(r<p*1.7?1:r<p*3.3?2:r<p*7?5:10)*p;return Array.from({length:Math.floor(b/step+1e-10)-Math.ceil(a/step-1e-10)+1},(_,i)=>(i+Math.ceil(a/step-1e-10))*step);};
 const grid=[...ticks(xmin,xmax).map(t=>'<path d="M'+X(t)+' 16V228"/><text x="'+X(t)+'" y="248" text-anchor="middle">'+n(t)+'</text>'),...ticks(ymin,ymax).map(t=>'<path d="M48 '+Y(t)+'H527"/><text x="39" y="'+(Y(t)+5)+'" text-anchor="end">'+n(t)+'</text>')].join('');
 const axes=(xmin<=0&&xmax>=0?'<path d="M'+X(0)+' 16V228"/>':'')+(ymin<=0&&ymax>=0?'<path d="M48 '+Y(0)+'H527"/>':'');
 return {trace,curve:(f,a,b,c,d)=>trace(seq(a,b,110).map(x=>[x,f(x)]),c,d),line:(x,y,u,v,c,d)=>trace([[x,y],[u,v]],c,d),
 fill:(ps,c='blue')=>out.push('<polygon points="'+ps.map(at).join(' ')+'" fill="'+ink[c]+'" fill-opacity=".16"/>'),
 dot:(x,y,c='rust',open=false)=>out.push('<circle cx="'+X(x)+'" cy="'+Y(y)+'" r="5" fill="'+(open?'#f2f7f1':ink[c])+'" stroke="'+(open?ink[c]:'#f9fcf8')+'" stroke-width="2"/>'),
 circle:(r,c,d)=>trace(seq(0,Math.PI*2,90).map(t=>[r*Math.cos(t),r*Math.sin(t)]),c,d),
 html:label=>'<svg viewBox="0 0 544 272" role="img" aria-label="'+esc(label)+'"><defs><clipPath id="'+id+'"><rect x="48" y="16" width="479" height="212"/></clipPath></defs><rect x="48" y="16" width="479" height="212" rx="8" fill="#f2f7f1"/><g class="calc-cv-grid">'+grid+'</g><g fill="none" stroke="#859b91">'+axes+'</g><g clip-path="url(#'+id+')">'+out.join('')+'</g></svg>'};
}
function mount(host,key){
 const viz=table[key];if(!host||!viz)return false;
 const id='calc-cv-'+(++serial),[min,max,step,start]=viz.limits;
 host.innerHTML='<figure class="calc-cv" aria-labelledby="'+id+'-title"><header><small>概念图</small><h3 id="'+id+'-title">'+esc(viz.title)+'</h3></header><div class="calc-cv-img"></div><div class="calc-cv-ctrl"><label for="'+id+'-control">'+esc(viz.control)+'</label><input type="range" min="'+min+'" max="'+max+'" step="'+step+'" value="'+start+'" id="'+id+'-control"><output for="'+id+'-control"></output></div><figcaption></figcaption></figure>';
 const slider=host.querySelector('input'),output=host.querySelector('output'),caption=host.querySelector('figcaption'), image=host.querySelector('.calc-cv-img');
 const paint=()=>{const g=graph(viz.bounds,id,key),value=Number(slider.value),explain=viz.draw(g,value);const axes=axisLabels[key];image.innerHTML=g.html(viz.title+'。'+explain)+(axes?'<p class="calc-cv-axis-note">横轴：'+esc(axes[0])+' · 纵轴：'+esc(axes[1])+'</p>':'');caption.textContent=explain;output.textContent=n(value);};
 slider.addEventListener('input',paint);paint();return true;
}
window.CALC_CONCEPT_VIZ={mount,has:key=>Object.hasOwn(table,key)};
})();
