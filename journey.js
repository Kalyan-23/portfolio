const events=[
  ['2021','School','BookOpen','Class X · State Board','Dr. K.K.R’s Gowtham School','I completed Class X in Rajamahendravaram, Andhra Pradesh, with 93.1%.','#schools','Education'],
  ['2023','Degree','GraduationCap','August 2023','From MPC to computer science','After scoring 88.9% in Class XII, I began my B.Tech in Computer Science and Engineering at SRMIST, specializing in data science.','#schools','Education'],
  ['2024','Award','Trophy','18 April 2024','First prize in Basic Mechanical Workshop','My team won first prize in the Basic Mechanical Workshop at SRMIST.','#workshop-award','View award'],
  ['2025','Internship','code','April – June 2025','Web Full Stack Developer','I completed a ten-week virtual internship with AICTE and EduSkills. Explore the web projects where I’ve applied my skills.','#projects','Web projects'],
  ['2025','Certificates','Award','September – November 2025','Cloud and machine learning','I earned the Oracle Cloud Infrastructure Data Science Professional certification and completed NPTEL’s Introduction to Machine Learning.','#certifications','View certificates'],
  ['2026','Research','ChartNoAxesCombined','May 2026','Adapting Mistral 7B for finance','My teammate and I used LoRA to train less than 1% of the model. It classified 456 out of 500 financial texts correctly.','#mistral','Explore research'],
  ['2027','Graduation','GraduationCap','Expected August 2027','B.Tech in Computer Science and Engineering','I expect to graduate from SRMIST in 2027. I’m interested in internships and entry-level roles in software engineering and machine learning.','#contact','Get in touch']
];
export function mount(){
  const $=s=>document.querySelector(s);
  const rail=$('.rail'),panel=$('#milestone');
  let active=5;
  const tabs=events.map(([year,label],index)=>{
    const item=document.createElement('button');
    item.innerHTML=`<b>${year}</b><span>${label}</span>`;
    item.setAttribute('aria-controls','milestone');
    item.onclick=()=>select(index);
    item.onkeydown=e=>{
      const next={ArrowRight:index+1,ArrowLeft:index-1,Home:0,End:events.length-1}[e.key];
      if(next===undefined)return;
      e.preventDefault();select(next);tabs[active].focus({preventScroll:true});
    };
    rail.append(item);
    return item;
  });
  function select(index){
    active=(index+events.length)%events.length;
    const [,,icon,date,name,story,anchor,label]=events[active];
    tabs.forEach((t,i)=>{t.setAttribute('aria-pressed',String(i===active));t.tabIndex=i===active?0:-1});
    const tab=tabs[active];
    rail.scrollLeft=tab.offsetLeft+(tab.offsetWidth-rail.clientWidth)/2;
    panel.innerHTML=`<div class="stamp"><svg class="icon" aria-hidden="true"><use href="#${icon}"/></svg></div>
      <div><p class="category">${date}</p><h3>${name}</h3><p>${story}</p><a href="${anchor}">${label} →</a></div>`;
    if(anchor==='#projects')panel.querySelector('a').onclick=()=>document.querySelector('[data-filter="web"]').click();
    if(anchor==='#mistral')panel.querySelector('a').onclick=()=>document.querySelector('[data-filter="all"]').click();
  }
  $('#prev').onclick=()=>select(active-1);
  $('#next').onclick=()=>select(active+1);
  $('#journey').hidden=false;select(active);
}
