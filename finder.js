// The same index powers skill links, project search, and shareable URLs.
export const projects = [
  ['Mistral', 'mistral-finance', 'Mistral for finance', 'PEFT / LoRA · NLP · Python', 'machine learning financial sentiment language model 7b ai classification'],
  ['RoundCue', 'roundcue', 'RoundCue', 'React · TypeScript · Audio', 'voice recording interview practice web'],
  ['ResumeIQ', 'resumeiq', 'ResumeIQ', 'Java · Spring Boot · React', 'document scoring resume matching pdf docx web'],
  ['BusReservationSystem', 'godavari-travels', 'Godavari Travels', 'React · Express.js · MongoDB', 'node.js javascript booking bus reservation seats web'],
  ['Bike_Rental_Demand_Prediction', 'seoul-bikes', 'Seoul Bike Demand', 'Python · Streamlit · Power BI', 'machine learning forecast regression data rental scikit-learn'],
  ['Text-Summarizer-Using-NLP', 'text-summarizer', 'Text Summarizer', 'Python · TextRank · NLP', 'sentence ranking summary summarization natural language processing streamlit'],
  ['Social-Network', 'socio', 'Socio', 'Next.js · Redux Toolkit · MongoDB', 'react javascript node.js express.js social network bookmarks web'],
  ['Retail', 'retailsense', 'RetailSense AI', 'pandas · scikit-learn · Matplotlib', 'retail data sales revenue dashboard machine learning python']
].map(([key,slug,title,stack,keywords])=>({key,slug,title,stack,keywords}));

function words(text){
  return text.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'')
    .replace(/\bml\b/g,'machine learning')
    .replace(/[^a-z0-9]+/g,' ').trim().split(/ +/).filter(Boolean);
}
export function matchProjects(text){
  const terms=words(text);
  return projects.filter(project=>{
    const source=words([project.title,project.stack,project.key,project.keywords].join(' '));
    return terms.every(t=>source.some(w=>t==='java'?w===t:w.startsWith(t)));
  });
}
export function fromHash(hash){
  return projects.find(p=>hash==='#demo/'+p.slug);
}
export function setup({openProject,closeDialog}){
  const $=s=>document.querySelector(s);
  const finder=$('#finder'), input=$('#find-query'), list=$('#find-results');
  closeDialog(finder,'.icon-button');
  function render(){
    const results=matchProjects(input.value);
    $('#matches').textContent=results.length+(results.length===1?' project':' projects');
    for(const chip of finder.querySelectorAll('#find-chips button')){
      chip.setAttribute('aria-pressed',String(chip.textContent.toLowerCase()===input.value.trim().toLowerCase()));
    }
    list.replaceChildren();
    for(const p of results){
      const button=document.createElement('button');
      button.type='button';
      const art=document.createElement('span');
      art.className='find-art';
      const source=document.querySelector('[data-id="'+p.key+'"]')?.closest('article')?.querySelector('img');
      if(source){
        const img=new Image();
        img.src=source.src;img.alt='';art.append(img);
      }else{
        const icon=$(p.key==='Mistral'?'.research-art svg':'#retail svg').cloneNode(true);
        if(p.key==='Mistral'){
          icon.querySelector('defs')?.remove();
          icon.querySelectorAll('[id]').forEach(el=>el.removeAttribute('id'));
        }
        art.append(icon);
      }
      art.setAttribute('aria-hidden','true');
      const copy=document.createElement('span'),title=document.createElement('b'),stack=document.createElement('small');
      title.textContent=p.title;stack.textContent=p.stack;copy.append(title,stack);
      const arrow=document.createElement('span');arrow.textContent='↗';arrow.setAttribute('aria-hidden','true');
      button.append(art,copy,arrow);
      button.onclick=()=>{finder.close();openProject(p.key)};
      list.append(button);
    }
    if(!results.length){
      const empty=document.createElement('p');
      empty.textContent='No matching demos. Try a different skill or ';
      const reset=document.createElement('button');
      reset.type='button';reset.textContent='show all projects';reset.onclick=()=>show('');
      empty.append(reset,'.');list.append(empty);
    }
    list.scrollTop=0;
  }
  function show(term=''){
    input.value=term;
    render();
    if(!finder.open)finder.showModal();
    input.focus({preventScroll:true});
    input.select();
  }
  input.oninput=render;
  $('#find-project').onclick=()=>show();
  for(const chip of finder.querySelectorAll('#find-chips button')){
    chip.onclick=()=>show(chip.getAttribute('aria-pressed')==='true'?'':chip.textContent);
  }
  document.addEventListener('keydown',e=>{
    if(e.defaultPrevented||e.isComposing||e.altKey||$('dialog[open]')||
      e.target.closest('textarea,input,select,[contenteditable]'))return;
    if((e.key==='/'&&!e.ctrlKey&&!e.metaKey)||((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k')){
      e.preventDefault();show();
    }
  });
  finder.addEventListener('keydown',e=>{
    if(e.isComposing)return;
    const buttons=[...list.querySelectorAll(':scope > button')];
    if(!buttons.length)return;
    if(e.key==='Enter'&&e.target===input){e.preventDefault();buttons[0].click();return}
    const index=buttons.indexOf(e.target);
    if(e.key==='ArrowDown'||e.key==='ArrowUp'){
      e.preventDefault();
      const next=e.key==='ArrowDown'?index+1:index===-1?buttons.length-1:index-1;
      (buttons[next]||input).focus();
    }
  });
  for(const skill of document.querySelectorAll('.skill-items > span')){
    const level=skill.querySelector('.proficiency')?.textContent;
    const label=Array.from(skill.childNodes).filter(n=>n.nodeType===Node.TEXT_NODE).map(n=>n.textContent).join('').trim();
    if(!label||label.length===1||!matchProjects(label).length)continue;
    const link=document.createElement('button');
    link.type='button';
    link.setAttribute('aria-label','Find projects using '+label+(level?', '+level+' level':''));
    link.setAttribute('aria-haspopup','dialog');
    link.onclick=()=>show(label);
    skill.replaceWith(link);link.append(skill);
  }
  const share=$('#share-demo'), next=$('#next-demo'), fallback=$('#share-url');
  let resetTimer;
  function selectProject(key){
    const i=projects.findIndex(p=>p.key===key);
    if(i===-1)return;
    const p=projects[i], following=projects[(i+1)%projects.length];
    clearTimeout(resetTimer);
    fallback.hidden=true;
    const text=share.querySelector('span');
    text.textContent='Copy demo link';
    share.onclick=async()=>{
      const url=new URL('#demo/'+p.slug,$('link[rel="canonical"]').href).href;
      try{
        await navigator.clipboard.writeText(url);
        if($('#detail').dataset.project!==key)return;
        text.textContent='Link copied';
        clearTimeout(resetTimer);resetTimer=setTimeout(()=>text.textContent='Copy demo link',2400);
      }catch{
        fallback.value=url;fallback.hidden=false;fallback.select();
      }
    };
    next.title=following.title;
    next.onclick=()=>openProject(following.key);
  }
  const modal=$('#detail');
  modal.addEventListener('projectchange',()=>selectProject(modal.dataset.project));
  if(modal.open)selectProject(modal.dataset.project);
  function followLink(){
    const p=fromHash(location.hash);
    if(p&&!modal.open)openProject(p.key);
  }
  window.addEventListener('hashchange',followLink);
  modal.addEventListener('close',()=>{
    if(fromHash(location.hash))history.replaceState(null,'',location.pathname+location.search);
  });
  followLink();
}
