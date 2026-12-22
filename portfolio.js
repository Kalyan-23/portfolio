'use strict';
const $ = selector => document.querySelector(selector);
const all = selector => [...document.querySelectorAll(selector)];
const nav = $('#nav'), menu = $('#menu');
function toggleMenu(open) {
  nav.toggleAttribute('data-open',open);
  menu.setAttribute('aria-expanded',String(open));
  menu.querySelector('path').setAttribute('d',open?'M5 5l14 14M5 19 19 5':'M3 7h18M3 17h18');
}
menu.onclick = () => toggleMenu(!nav.hasAttribute('data-open'));
document.addEventListener('click',e => {
  if (!menu.contains(e.target) && nav.hasAttribute('data-open')) toggleMenu(false);
});
document.addEventListener('keydown',e=>{
  if(e.key==='Escape' && nav.hasAttribute('data-open')){toggleMenu(false);menu.focus()}
});
const sections=all('main .section'), navLinks=all('nav a'), reading=$('#reading');
let waiting=false, current='';
function trackScroll() {
  waiting=false;
  reading.style.transform='scaleX('+ Math.min(1,Math.max(0,scrollY/Math.max(1,document.documentElement.scrollHeight-innerHeight)))+')';
  $('header').classList.toggle('scrolled',scrollY>8);
  let active = '#home';
  for(const section of sections)if(section.getBoundingClientRect().top<=130)active='#'+section.id;
  if(window.innerHeight+scrollY>=document.documentElement.scrollHeight-5){
    const section = ['#about','#education'].includes(location.hash) && $(location.hash);
    active=section && section.getBoundingClientRect().top>=56 ? location.hash : '#contact';
  }
  if(active==='#github-work')active='#projects';
  if(current===active)return;
  current=active;
  for(const link of navLinks){
    if(link.hash===active)link.setAttribute('aria-current','page');
    else link.removeAttribute('aria-current');
  }
}
window.addEventListener('scroll',()=>{if(!waiting){waiting=true;requestAnimationFrame(trackScroll)}},{passive:true});window.addEventListener("hashchange",trackScroll);trackScroll();
function theme(dark){
  document.documentElement.dataset.theme=dark?'dark':'light';
  $('#theme').setAttribute('aria-label',dark?'Switch to light mode':'Switch to dark mode');
  $('#theme use').setAttribute('href',dark?'#sun':'#moon');
  $('meta[name=theme-color]').content=dark?'#101116':'#fcfcfd';
}
theme(document.documentElement.dataset.theme==='dark');
$('#theme').onclick=()=>{
  theme(document.documentElement.dataset.theme!=='dark');
  try{localStorage.setItem('kalyan-theme',document.documentElement.dataset.theme)}catch{}
};
let feedbackTimer;
$('#copy-email').onclick=async()=>{
  let ok=false;
  try{await navigator.clipboard.writeText($('#email').textContent);ok=true}
  catch{
    const sel=window.getSelection();sel.selectAllChildren($('#email'));
    try{ok=document.execCommand('copy')}catch{}
    if(ok)sel.removeAllRanges();
  }
  $('#feedback').textContent=ok?'Email copied':'Email selected. Use Copy to save it.';
  clearTimeout(feedbackTimer);feedbackTimer=setTimeout(()=>$('#feedback').textContent='',3000);
};
function filterProjects(filter){
  for(const btn of all('[data-filter]'))btn.setAttribute('aria-pressed',String(btn.dataset.filter===filter));
  for(const card of all('#projects [data-cat]'))card.hidden=filter!=='all'&&filter!==card.dataset.cat;
}
all('[data-filter]').forEach(btn=>btn.onclick=()=>filterProjects(btn.dataset.filter));
function showLinkedProject(){
  if($('#mistral').hidden)filterProjects('all');
}
$('.lead a').addEventListener('click',showLinkedProject);
window.addEventListener('hashchange',()=>{
  if(location.hash==='#mistral'&&$('#mistral').hidden){
    showLinkedProject();
    $('#mistral').scrollIntoView();
  }
});
all('[data-skills]').forEach(btn=>btn.addEventListener('click',()=>{
  for(const b of all('[data-skills]'))b.setAttribute('aria-pressed',String(btn===b));
  for(const group of all('.skill-row'))group.hidden=btn.dataset.skills!=='all'&&btn.dataset.skills!==group.dataset.group;
  trackScroll();
}));
const form=$('#comment-form'), comment=form.elements.message, response=$('#response');
// Keep local previews isolated from the production inbox.
const production=location.origin==='https://kalyan-23.github.io';
form.querySelector('button[type=submit]').disabled=false;
function count(){ $('#count').textContent=comment.value.length+' / 2000' }
form.addEventListener('input',event=>{
  event.target.setCustomValidity('');
  response.textContent='';
  count();
});
form.addEventListener('submit',async e=>{
  e.preventDefault();
  const submit=form.querySelector('button');
  if(submit.disabled)return;
  for(const field of [form.elements.name,comment]){
    if(!field.value.trim()){
      field.setCustomValidity('Please enter a '+(field===comment?'comment.':'name.'));
      field.reportValidity();return;
    }
  }
  if(!production){
    response.textContent='Local preview only. No comment was sent.';
    return;
  }
  const fields=Object.fromEntries(new FormData(form));
  submit.disabled=true;
  response.removeAttribute('data-error');
  response.textContent='Sending…';
  try{
    const {api}=await import('./api.js');
    const result=await api('comments',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(fields),signal:AbortSignal.timeout(14000)});
    const received=await result.json();
    if(!result.ok||received.saved!==true)throw new Error(result.status===429?'limited':'failed');
    if(Object.entries(fields).every(([key,value])=>form.elements[key].value===value)){form.reset();count()}
    response.textContent='Thank you! Your comment is in my private inbox.';
  }catch(error){
    response.setAttribute('data-error','');
    response.textContent=error.message==='limited'?'Please wait a few minutes before trying again.':'Delivery couldn’t be confirmed. Try again or email me directly.';
  }finally{submit.disabled=false}
});

// Optional tools are downloaded on first use.
const modal=$('#detail'), guide=$('#assistant');
let release, token=0;
function closeDialog(dlg,button){
  dlg.querySelector(button).onclick=()=>dlg.close();
  dlg.addEventListener('click',event=>{if(event.target===dlg){
    const r=dlg.getBoundingClientRect();
    if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)dlg.close();
  }});
}
closeDialog(guide,'.icon-button');closeDialog(modal,'.dismiss');
modal.onclose=()=>{++token;release?.();release=null;$('.demo').replaceChildren()};
async function openProject(key){
  const turn=++token;
  release?.();release=null;
  modal.dataset.project=key;
  modal.dispatchEvent(new Event('projectchange'));
  if(!document.getElementById('demo-css')){const css=document.createElement('link');css.id='demo-css';css.rel='stylesheet';css.href='demo.css?v=8';document.head.append(css)}
  const card=key==='Retail'?$('#retail'):key==='Mistral'?$('#mistral'):$('[data-id="'+key+'"]').closest('.project');
  $('#project-title').textContent=card.querySelector('.open-detail,h3').textContent.trim();
  $('.links').replaceChildren();$('.explain').textContent='';
  $('.category').textContent='Interactive demo';
  $('.demo').textContent='Loading demo…';
  if(!modal.open)modal.showModal();
  else modal.querySelector('.dismiss').focus({preventScroll:true});
  modal.scrollTop=0;
  try{
    const module=await import('./demos.js?v=13');
    if(turn===token&&modal.open)release=module.mount(key,card,modal);
  }catch{
    if(turn===token)$('.demo').textContent='Couldn’t open this demo. Check your connection and try again.';
  }
}
all('.open-detail,[data-example]').forEach(el=>el.onclick=()=>openProject(el.dataset.id||el.dataset.example));
$('#ask').onclick=async()=>{
  guide.showModal();
  $('#query').focus({preventScroll:true});
  try{
    (await import('./assistant.js?v=14')).start(guide,openProject,showLinkedProject);
  }catch{$('#chat').textContent='Couldn’t load the assistant. Please reconnect and try again.'}
};
$('#ask-form').onsubmit=e=>e.preventDefault();
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
function nearby(selector,init,margin=500){
  const el=$(selector);
  if(!('IntersectionObserver' in window)){init(el);return}
  const observer=new IntersectionObserver(events=>{
    if(events[0].isIntersecting){observer.disconnect();init(el)}
  },{rootMargin:margin+'px 0px'});
  observer.observe(el);
}
nearby('#dashboard',el=>import('./dashboard.js?v=13').then(m=>m.show(el)).catch(()=>el.textContent='Open the GitHub profile above for public repositories.'));
nearby('#education',()=>import('./journey.js?v=8').then(m=>m.mount()).catch(()=>$('.step-tools').hidden=true),950);
if('IntersectionObserver' in window){
  const heroObserver=new IntersectionObserver(entries=>{
    $('#ask').classList.toggle('compact',!entries[0].isIntersecting);
  });
  heroObserver.observe($('.hero'));
  if(!reduce.matches){
    const reveal=new IntersectionObserver(items=>{
      for(const entry of items)if(entry.isIntersecting){
        reveal.unobserve(entry.target);
        entry.target.classList.add('arrive');
      }
    },{rootMargin:'0px 0px -4% 0px'});
    for(const el of all('.project,.research,.skill-row,.credential,.degree,.prize,.retail,#milestone,.section-heading,#comment-form')){
      if(el.getBoundingClientRect().top>innerHeight*.8)reveal.observe(el);
    }
  }
}
if(matchMedia('(hover:hover) and (pointer:fine)').matches){
  for(const card of all('.project,.research-art')){
    const art=card.querySelector('.preview')||card;
    let frame=0,x,y;
    card.onpointermove=e=>{
      if(reduce.matches||e.pointerType==='touch')return;
      x=e.clientX;y=e.clientY;
      if(!frame)frame=requestAnimationFrame(()=>{
        frame=0;
        const rect=art.getBoundingClientRect();
        const u=(x-rect.left)/rect.width-.5,v=(y-rect.top)/rect.height-.5;
        if(Math.abs(u)>.54||Math.abs(v)>.54){reset();return}
        art.style.cssText='--rx:'+(-v*10)+'deg;--ry:'+(u*12)+'deg;--px:'+((u+.5)*100)+'%;--py:'+((v+.5)*100)+'%';
        art.classList.add('tilted');
      });
    };
    function reset(){
      cancelAnimationFrame(frame);frame=0;
      art.classList.remove('tilted');art.removeAttribute('style');
    }
    card.onpointerleave=reset;
    card.onpointercancel=reset;
  }
}

import('./finder.js?v=14').then(module=>module.setup({openProject,closeDialog})).catch(()=>{
  $('#find-project').hidden=true;
  $('.demo-tools').hidden=true;
  $('.skill-hint').hidden=true;
});
