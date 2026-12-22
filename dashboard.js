const profile='https://github.com/Kalyan-23';
const dateText=(date,year=true)=>new Date(date).toLocaleDateString('en-GB',{month:'short',day:'numeric',year:year?'numeric':undefined,timeZone:'UTC'});
const paint=['#3459ff','#19b6a2','#b78bf6','#e49636','#8d99b0'];
function node(tag,cls,content,root){
  const el=document.createElement(tag);
  if(cls)el.className=cls;
  if(content!=null)el.textContent=content;
  root.append(el);return el;
}
function render(root,{repos,days,asOf}){
  root.replaceChildren();
  const own=repos.filter(r=>!r.fork);
  const stats=node('div','gh-stats','',root);
  const languages={};
  for(const {language} of own)if(language)languages[language]=(languages[language]||0)+1;
  for(const [label,n] of [['Public repos',repos.length],['Original repos',own.length],['Languages',Object.keys(languages).length]]){
    const cell=node('div','',null,stats);node('b','',n,cell);node('span','',label,cell);
  }
  const work=node('div','gh-work',null,root);
  if(days?.length>=91){
    const count=days.filter(d=>d.level>0).length;
    node('h3','',count+' active days in '+Math.round(days.length/7)+' weeks',work);
    const grid=node('div','heat',null,work);
    grid.setAttribute('aria-hidden','true');
    for(const {date,level} of days){
      const day=node('i','level'+level,null,grid);
      day.title=dateText(date)+' · '+['No activity','Light','Moderate','High','Highest'][level];
    }
    const legend=node('div','gh-meta',null,work);
    node('span','',dateText(days[0].date),legend);
    node('span','',dateText(days.at(-1).date),legend);
  }else{
    node('h3','','Latest pushes',work);
    for(const repo of repos.slice(0,3)){
      const link=node('a','push',null,work);
      link.href=profile+'/'+encodeURIComponent(repo.name);link.target='_blank';link.rel='noopener noreferrer';
      node('b','',repo.name,link);node('span','',dateText(repo.date),link);
    }
  }
  const lang=node('div','gh-langs',null,root);
  node('h3','','Primary languages by repository',lang);
  const sorted=Object.entries(languages).sort((a,b)=>b[1]-a[1]);
  const bar=node('div','stack',null,lang);
  const list=node('div','repos',null,lang);
  for(const [i,[name,n]] of sorted.entries()){
    const color=paint[Math.min(i,paint.length-1)];
    const seg=node('i','',null,bar);seg.style.flex=n;seg.style.background=color;
    const bullet=node('span','',name+' · '+n,list);bullet.style.setProperty('--tint',color);
  }
  if(!sorted.length)list.textContent='No primary language listed yet.';
  const footer=node('div','gh-note',null,root);
  node('span','', 'Language counts exclude forks. Updated '+dateText(asOf)+'.',footer);
  const link=node('a','','All repositories ↗',footer);
  link.href=profile+'?tab=repositories';link.target='_blank';link.rel='noopener noreferrer';
}
export async function show(root){
  let snapshot;
  try{snapshot=JSON.parse(localStorage.getItem('kk-public-v8'));if(snapshot?.repos?.length)render(root,snapshot)}catch{}
  try{
    let data;
    try{
      const {api}=await import('./api.js');
      const res=await api('github',{signal:AbortSignal.timeout(6900)});
      if(!res.ok)throw Error();
      data=await res.json();
      if(!data.repos?.length)throw Error();
    }catch{
      const {repositories}=await import('./github-data.js?v=8');
      data=await repositories();
    }
    render(root,data);
    try{localStorage.setItem('kk-public-v8',JSON.stringify(data))}catch{}
  }catch{
    if(!snapshot?.repos?.length){
      root.replaceChildren();
      const box=node('div','gh-fallback',null,root);
      node('p','','GitHub’s live counts are unavailable right now. Browse the project repositories directly.',box);
      const links=node('div','repos',null,box);
      for(const source of document.querySelectorAll('.project .source')){
        const link=node('a','',source.parentElement.querySelector('button').textContent+' ↗',links);
        link.href=source.href;link.target='_blank';link.rel='noopener noreferrer';
      }
      const retry=node('button','outline','Refresh activity',box);
      retry.onclick=()=>{retry.disabled=true;retry.textContent='Refreshing…';show(root)};
    }
  }
}
