'use strict';
const $ = (s, root=document) => root.querySelector(s);
const all = (s, root=document) => [...root.querySelectorAll(s)];
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const menu = $('#menu');
const toggle = $('.menu-toggle');
const info = $('#info');

function menuState(open){
  menu.classList.toggle('open', open);
  toggle.setAttribute('aria-expanded', String(open));
  if(open && !reduced.matches && window.gsap){
    gsap.fromTo(menu.children, {y:-8,opacity:0}, {y:0,opacity:1,duration:.3,stagger:.035,overwrite:true,clearProps:'transform,opacity'});
  }
}
toggle.addEventListener('click',()=>menuState(!menu.classList.contains('open')));
document.addEventListener('click',e=>{ if(!toggle.contains(e.target)) menuState(false); });
document.addEventListener('keydown',e=>{
  if(e.key==='Escape' && menu.classList.contains('open')){ menuState(false); toggle.focus(); }
});
document.addEventListener('focusin',e=>{if(!e.target.closest('header'))menuState(false)});

function show(panel){
  panel.showModal();
  panel.scrollTop=0;
  if(window.gsap && !reduced.matches){
    gsap.fromTo(panel,{opacity:0,y:18,scale:.97},{opacity:1,y:0,scale:1,duration:.36,ease:'power3.out',clearProps:'transform,opacity',overwrite:true});
  }
}
all('dialog').forEach(panel=>{
  $('.close',panel).onclick=()=>panel.close();
  panel.onclick=e=>{
    if(e.target!==panel) return;
    const r=panel.getBoundingClientRect();
    if(e.clientX<r.left || e.clientX>r.right || e.clientY<r.top || e.clientY>r.bottom)panel.close();
  };
});
all('.subject').forEach(card=>card.onclick=()=>{
  $('img',info).src=$('.object',card).src;
  $('h2',info).textContent=$('span',card).textContent;
  $('p',info).textContent=$('template',card).content.textContent;
  show(info);
});
all('details').forEach(item=>item.addEventListener('toggle',()=>{
  if(!window.gsap || reduced.matches)return;
  if(item.open){
    gsap.fromTo($('div',item),{height:0,opacity:0},{height:'auto',opacity:1,duration:.35,overwrite:true,ease:'power2.out',clearProps:'height,opacity',onComplete:()=>window.ScrollTrigger?.refresh()});
  }else window.ScrollTrigger?.refresh();
}));

function welcomeSequence(hero){
  const root=document.documentElement;
  const controller=new AbortController();
  function finish(){
    controller.abort();
    root.classList.remove('opening');
  }
  const tl=gsap.timeline({onComplete:finish});
  tl.set('.scene',{opacity:1})
    .from('.reader img',{yPercent:44,rotation:-12,scale:.4,opacity:0,ease:'back.out(1.5)',duration:.64},.1)
    .from('.orbit g',{scale:.64,opacity:0,transformOrigin:'center',stagger:.055,duration:.62,ease:'power3.out'},.18)
    .from('.school-name>*',{opacity:0,yPercent:46,rotation:3,duration:.52,ease:'power3.out',stagger:.1},.35)
    .to('.reader img',{rotation:7,transformOrigin:'50% 95%',duration:.24,yoyo:true,repeat:1,ease:'sine.inOut'},.8)
    .to('.scene',{opacity:0,ease:'power2.in',duration:.27},1.32)
    .set('.welcome',{pointerEvents:'none'},1.54)
    .to('.cover-left',{rotationY:-94,xPercent:-3,duration:.74,ease:'power3.inOut'},1.5)
    .to('.cover-right',{rotationY:94,xPercent:3,duration:.74,ease:'power3.inOut'},1.5);
  function skip(){
    tl.kill();
    hero.progress(1);
    finish();
  }
  for(const type of ['pointerdown','wheel','keydown','touchstart','pagehide']){
    window.addEventListener(type,skip,{once:true,passive:true,signal:controller.signal});
  }
  return finish;
}

if(window.gsap && window.ScrollTrigger){
  gsap.registerPlugin(ScrollTrigger);
  const mm=gsap.matchMedia();
  mm.add('(prefers-reduced-motion: no-preference)',()=>{
    const defaults={duration:.8,ease:'power3.out',clearProps:'transform,opacity'};
    if(!$('.hero'))return;
    const opening=document.documentElement.classList.contains('opening') && scrollY<2;
    if(!opening)document.documentElement.classList.remove('opening');
    const intro=gsap.timeline({defaults,delay:opening?1.56:0});
    const finish=opening?welcomeSequence(intro):null;
    const line=$('.ribbon path');
    const length=line.getTotalLength();
    intro.from('header',{y:-14,opacity:0,duration:.6})
      .from('header nav a,header .call,.menu-toggle',{opacity:0,y:8,stagger:.035,duration:.45},.05)
      .from('h1>span,.intro p,.intro .cta',{y:27,opacity:0,stagger:.085},.09)
      .fromTo(line,{strokeDasharray:length,strokeDashoffset:length},{strokeDashoffset:0,duration:1.25,ease:'power2.inOut'},.02)
      .from('.portrait',{scale:.92,rotation:2,opacity:0,duration:.95},.16)
      .from('.doodle',{x:-24,y:16,opacity:0,rotation:7},.42)
      .from('.note,.mascot',{scale:.72,y:16,opacity:0,stagger:.12,ease:'back.out(1.65)',duration:.7},.56);
    gsap.to('.portrait img',{yPercent:3,scale:1.065,ease:'none',scrollTrigger:{trigger:'.art',start:'top top',end:'bottom top',scrub:.65}});
    gsap.to('.ribbon',{yPercent:-7,ease:'none',scrollTrigger:{trigger:'.art',start:'top top',end:'bottom top',scrub:.9}});
    all('[data-reveal]').forEach(el=>{
      const tl=gsap.timeline({scrollTrigger:{trigger:el,start:'top 99%',once:true},defaults});
      tl.from(el,{opacity:0,y:28,duration:.66});
      if(el.matches('.subject')){
        tl.from($('.clip',el),{y:-18,rotation:12,opacity:0,duration:.5},.15)
          .from($('span',el),{opacity:0,y:10,duration:.55},.1)
          .from($('.object',el),{scale:.74,rotation:-12,opacity:0,ease:'back.out(1.4)'},.16)
          .from($('i',el),{scale:0,duration:.46},.25);
      }else if(el.matches('article,footer>div,.section-top,.bottom')){
        tl.from(el.children,{y:16,opacity:0,duration:.55,stagger:.075},.07);
      }
    });
    document.fonts.ready.then(()=>ScrollTrigger.refresh());
    return finish || undefined;
  });
}else document.documentElement.classList.remove('opening');
