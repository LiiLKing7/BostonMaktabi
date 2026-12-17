'use strict';
(() => {
  const form=$('#ariza');
  const parent=$('#parent');
  const phone=$('#phone-input');
  const gradeRadios=all('.choices input',form);
  const review=$('.review');
  const paper=$('.paper');
  const preview=$('#draft');
  const copy=$('#copy');
  const send=$('#send');
  const telegram='https://t.me/boston_maktabi_admin';
  let copyTimer;
  const tidy=s=>s.trim().replace(/\s+/gu,' ');

  function phoneParts(){
    const raw=phone.value.trim();
    let digits=raw.replace(/\D/g,'');
    if(digits.startsWith('998') && digits.length===12) digits=digits.slice(3);
    if(!/^[\d\s()+-]+$/.test(raw) || !/^[1-9]\d{8}$/.test(digits) || (/^\+/.test(raw)&&!raw.startsWith('+998'))) return '';
    return digits.replace(/(\d{2})(\d{3})(\d{2})(\d{2})/,'$1 $2 $3 $4');
  }
  function validate(key){
    let error='';
    if(key==='parent'){
      const name=tidy(parent.value);
      if(!/^[\p{L}\p{M}’‘ʻʼ`' .-]+$/u.test(name) || name.split(' ').filter(part=>/\p{L}/u.test(part)).length<2)
        error='Iltimos, ism va familiyangizni kiriting.';
    }
    if(key==='phone' && !phoneParts()) error='Telefon raqamini 90 123 45 67 shaklida kiriting.';
    if(key==='grade' && !form.elements.grade.value) error='Sinfni tanlang.';
    $('#'+key+'-error').textContent=error;
    all('[name="'+key+'"]',form).forEach(input=>input.setAttribute('aria-invalid',error?'true':'false'));
    return !error;
  }
  function showGrade(){
    const n=form.elements.grade.value;
    $('#grade-note').textContent=n?n+'-sinfga qabul '+(['3','4'].includes(n)?'imtihon':'suhbat')+' asosida o‘tkaziladi.':'';
  }
  function changeStage(isReview){
    form.hidden=isReview;
    review.hidden=!isReview;
    if(!isReview){
      send.href=telegram;
      preview.textContent='';
      copy.textContent='Matnni nusxalash';
    }
    const view=isReview?review:form;
    if(!reduced.matches && window.gsap){
      gsap.fromTo(view,{opacity:0,y:12},{opacity:1,y:0,duration:.37,clearProps:'transform,opacity',ease:'power3.out',overwrite:true});
    }
    if(paper.getBoundingClientRect().top<0)paper.scrollIntoView({block:'start',behavior:reduced.matches?'instant':'smooth'});
    (isReview?$('h2',review):parent).focus({preventScroll:true});
  }

  gradeRadios.forEach(radio=>{
    radio.setAttribute('aria-label',radio.value+'-sinf');
    radio.addEventListener('change',()=>{validate('grade');showGrade()});
  });
  showGrade();
  phone.addEventListener('blur',()=>{
    const formatted=phoneParts();
    if(formatted)phone.value=formatted;
  });
  for(const input of [parent,phone]){
    input.addEventListener('input',()=>{
      if(input.getAttribute('aria-invalid')==='true')validate(input.name);
    });
  }
  form.addEventListener('submit',e=>{
    e.preventDefault();
    if(!['parent','phone','grade'].map(validate).every(Boolean)){
      $('[aria-invalid=true]',form).focus();
      return;
    }
    const message=[
      'Assalomu alaykum! Farzandimni Boston maktabining '+form.elements.grade.value+'-sinfiga yozmoqchiman.',
      'Ism va familiyam — '+tidy(parent.value),
      'Telefon raqamim — +998 '+phoneParts(),
      tidy($('#comment').value)
    ].filter(Boolean).join('\n');
    preview.textContent=message;
    send.href=telegram+'?text='+encodeURIComponent(message);
    changeStage(true);
  });
  $('.edit').addEventListener('click',()=>changeStage(false));
  copy.addEventListener('click',async()=>{
    clearTimeout(copyTimer);
    try{
      await navigator.clipboard.writeText(preview.textContent);
      copy.textContent='Nusxalandi';
    }catch{
      const r=document.createRange();
      r.selectNodeContents(preview);
      const s=window.getSelection();
      s.removeAllRanges();
      s.addRange(r);
      copy.textContent='Belgilangan matnni nusxalang';
    }
    copyTimer=setTimeout(()=>{copy.textContent='Matnni nusxalash'},3500);
  });
  if(window.gsap && !reduced.matches && !$('.registration').hidden){
    gsap.timeline({defaults:{ease:'power3.out',duration:.65,clearProps:'transform,opacity'}})
      .from('header',{opacity:0,y:-12})
      .from('.invite h1,.invite p',{opacity:0,y:16,stagger:.07},.04)
      .from('.admission-photo',{opacity:0,scale:.95,rotation:-4},.14)
      .from('.paper',{opacity:0,y:24},.12)
      .from('#ariza > *',{opacity:0,y:14,stagger:.045},.17)
      .from('.pin-clip,.helper',{opacity:0,scale:.65,rotation:10,stagger:.12,ease:'back.out(1.7)'},.33)
      .from('footer>div,.bottom',{opacity:0,y:10,stagger:.06},.46);
  }
})();
