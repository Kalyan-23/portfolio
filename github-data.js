// The same sanitised summary is used in the Worker and the browser fallback.
export async function repositories(request=fetch) {
  const repos=[];
  for(let page=1;page<=5;page++){
    const res=await request('https://api.github.com/users/Kalyan-23/repos?type=owner&sort=pushed&per_page=100&page='+page,{
      headers:{Accept:'application/vnd.github+json','User-Agent':'KalyanPortfolio'},credentials:'omit',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(5200)
    });
    if(!res.ok)throw Error('GitHub unavailable');
    const batch=await res.json();
    for(const r of batch){
      if(r.private!==false||!r.pushed_at||!/^[\w.-]+$/.test(r.name))continue;
      repos.push({name:r.name,language:r.language||'',stars:r.stargazers_count||0,fork:!!r.fork,date:r.pushed_at.slice(0,10)});
    }
    if(batch.length<100)break;
  }
  if(!repos.length)throw Error('No public repositories');
  return {repos,asOf:Date.now()};
}
export function contributionDays(html) {
  const days=[];
  for(const [tag] of html.matchAll(/<td\b[^>]*data-date="[^"]+"[^>]*>/g)){
    const date=tag.match(/data-date="(\d{4}-\d\d-\d\d)"/)?.[1];
    const level=tag.match(/data-level="([0-4])"/)?.[1];
    if(date&&level!==undefined)days.push({date,level:+level});
  }
  return days.sort((a,b)=>a.date.localeCompare(b.date)).slice(-364);
}
