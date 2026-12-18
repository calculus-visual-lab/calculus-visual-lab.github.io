'use strict';
(() => {
 const all = value => Array.isArray(value) ? value : [value];
 const mobile = new Map();
 const r=String.raw;
 // Hand-chosen breaks keep the operator and the next whole term together.
 const variants=[
  [r`f(a+h)=f(a)+\nabla f(a)\cdot h+\tfrac12 h^{\mathsf T}H_f(a)h+o(\|h\|^2)`,r`\begin{aligned} f(a+h)={}&f(a)+\nabla f(a)\cdot h\\ &+\tfrac12 h^{\mathsf T}H_f(a)h\\ &+o(\|h\|^2)\end{aligned}`],
  [r`\tfrac12 h^{\mathsf T}Hh=\tfrac12 f_{xx}u^2+f_{xy}uv+\tfrac12 f_{yy}v^2`,r`\begin{aligned} \tfrac12 h^{\mathsf T}Hh={}&\tfrac12 f_{xx}u^2+f_{xy}uv\\ &+\tfrac12 f_{yy}v^2\end{aligned}`],
  [r`\iint_S(\nabla\times\mathbf F)\cdot\mathbf n\,dS=\oint_{\partial S}\mathbf F\cdot d\mathbf r`,r`\begin{aligned} &\iint_S(\nabla\times\mathbf F)\cdot\mathbf n\,dS\\ &\qquad=\oint_{\partial S}\mathbf F\cdot d\mathbf r\end{aligned}`],
  [r`\iint_{\partial V}\mathbf F\cdot\mathbf n\,dS=\iiint_V\nabla\cdot\mathbf F\,dV`,r`\begin{aligned} &\iint_{\partial V}\mathbf F\cdot\mathbf n\,dS\\ &\qquad=\iiint_V\nabla\cdot\mathbf F\,dV\end{aligned}`],
  [r`\iint_D f\,dA=\int_a^b\int_{g_1(x)}^{g_2(x)} f(x,y)\,dy\,dx`,r`\begin{aligned}&\iint_D f\,dA\\ &=\int_a^b\int_{g_1(x)}^{g_2(x)} f(x,y)\,dy\,dx\end{aligned}`],
  [r`H(x)=\Delta g\,[f(x)-f(a)]-\Delta f\,[g(x)-g(a)]`,r`\begin{aligned} H(x)={}&\Delta g\,[f(x)-f(a)]\\ &-\Delta f\,[g(x)-g(a)]\end{aligned}`],
  [r`\forall\varepsilon>0\quad\exists N\in\mathbb N:\quad n\ge N\Longrightarrow |a_n-L|<\varepsilon`,r`\begin{gathered}\forall\varepsilon>0\quad\exists N\in\mathbb N:\\ n\ge N\Longrightarrow |a_n-L|<\varepsilon\end{gathered}`],
  [r`S_n=\frac h3(f_0+4f_1+2f_2+\cdots+4f_{n-1}+f_n)`,r`\begin{aligned}S_n=\frac h3\bigl(&f_0+4f_1+2f_2+\cdots\\ &+4f_{n-1}+f_n\bigr)\end{aligned}`],
  [r`(\arcsin x)'=\frac1{\sqrt{1-x^2}},\qquad (\arccos x)'=-\frac1{\sqrt{1-x^2}}\quad(|x|<1)`,r`\begin{gathered}(\arcsin x)'=\frac1{\sqrt{1-x^2}}\\ (\arccos x)'=-\frac1{\sqrt{1-x^2}}\\ (|x|<1)\end{gathered}`],
  [r`\oint_C(P\,dy-Q\,dx)=\iint_D(P_x+Q_y)\,dA`,r`\begin{aligned} &\oint_C(P\,dy-Q\,dx)\\ &\qquad=\iint_D(P_x+Q_y)\,dA\end{aligned}`],
  [r`\oint_C(P\,dx+Q\,dy)=\iint_D(Q_x-P_y)\,dA`,r`\begin{aligned} &\oint_C(P\,dx+Q\,dy)\\ &\qquad=\iint_D(Q_x-P_y)\,dA\end{aligned}`],
 ];
 for(const [full,small] of variants)mobile.set(full,small);
 const observer=typeof ResizeObserver==='function'?new ResizeObserver(entries=>entries.forEach(e=>check(e.target))):null;
 const observed=new Set();
 function render(el,tex,displayMode) {
  if(typeof tex!=='string' || !tex) return false;
  const stix=window.CALC_STIX?.[(displayMode?'D:':'I:')+tex];
  if(stix){
   const [graphic,mathml]=stix;
   // Generated locally from committed course TeX, not from user or URL input.
   const figure=document.createElement('span');
   figure.className='stix-figure';
   figure.innerHTML=graphic+'<span class="visually-hidden">'+mathml+'</span>';
   el.replaceChildren(figure);
   el.dataset.mathFont='stix-two';
   return true;
  }
  if(!window.katex) return false;
  try {
   window.katex.render(tex,el,{displayMode,throwOnError:true,strict:'ignore',trust:false,output:'htmlAndMathml'});
   return true;
  } catch(error) {return false;}
 }
 function check(el){
  const show=el.scrollWidth>el.clientWidth+2;
  el.parentElement?.classList.toggle('formula-overflow',show);
  if(show){el.tabIndex=0;el.setAttribute('role','region');el.setAttribute('aria-label','公式，可用左右方向键横向滚动');}
  else{el.removeAttribute('tabindex');el.removeAttribute('role');el.removeAttribute('aria-label');}
 }
 function makeRow(parent,tex,small){
  const row=document.createElement('div');row.className='eq-row';
  if(small){
   const smallRow=document.createElement('div');smallRow.className='eq-row eq-narrow';
   row.classList.add('eq-wide');
   if(render(row,tex,true)&&render(smallRow,small,true)){parent.append(row,smallRow);return true;}
   row.classList.remove('eq-wide');
  }
  if(render(row,tex,true)){parent.append(row);return true;}
  return false;
 }
 function handleHorizontalKeys(event){
  const el=event.currentTarget;
  if(el.scrollWidth <= el.clientWidth+2)return;
  let x;
  if(event.key==='ArrowLeft')x=el.scrollLeft-65;
  if(event.key==='ArrowRight')x=el.scrollLeft+65;
  if(event.key==='Home')x=0;
  if(event.key==='End')x=el.scrollWidth;
  if(typeof x==='number'){el.scrollLeft=x;event.preventDefault();}
 }
 window.calculusTypeset=(scope=document)=>{
  for(const el of observed)if(!el.isConnected){observer?.unobserve(el);observed.delete(el);}
  for(const root of scope.querySelectorAll('.formula:not([data-formula-ready])')){
   const source=root.dataset.formula;
   if(!source)continue;
   root.dataset.formulaReady='1';
   let tex;
   try{tex=JSON.parse(root.dataset.tex||'null');}catch(error){}
   tex=tex||window.CALC_TEX?.[source];
   if(!tex)continue;
   const fragment=document.createDocumentFragment();
   if(!all(tex).every(value=>makeRow(fragment,value,mobile.get(value))))continue;
   root.replaceChildren(fragment);
   root.classList.add('formula-typeset');
   root.addEventListener('keydown',handleHorizontalKeys);
   observed.add(root);
   observer?.observe(root);
   check(root);
   if(document.fonts?.ready)document.fonts.ready.then(()=>{if(root.isConnected)check(root);});
  }
  for(const el of scope.querySelectorAll('[data-math]:not([data-math-ready])')){
   el.dataset.mathReady='1';
   render(el,el.dataset.math,false);
  }
 };
})();
