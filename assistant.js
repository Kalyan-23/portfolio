// A small nearest-neighbour intent model fitted to portfolio questions.
// Answers are curated, with source links or a matching interactive example.
const facts={
  intro:['about yourself|who is krishna kalyan allampalli|introduce yourself|tell me about him|profile overview|background|why hire you|what do you do|strengths|short bio',
    'Krishna Kalyan Allampalli studies computer science with a data science specialization at SRMIST in Chennai. His work spans full-stack applications and machine learning, from preventing double bookings to adapting Mistral for financial text.','About Krishna','#about'],
  roles:['work availability|internship availability|available internships|available for internships|available for internship|open to internships|hiring available|what roles are you looking for|good job|job interests|can we hire krishna|open to work|opportunities|looking for internship|roles interest|position',
    'Krishna is looking for internships and entry-level roles in software engineering and machine learning. The contact form sends a message directly to his private portfolio inbox.','Get in touch','#contact'],
  skills:['skills|technical skills|tech stack|programming languages|tools|technologies|frameworks|what can you code in|what programming languages do you know|developer stack|databases',
    'Krishna uses Python, C and SQL. He has basic skills in Java and JavaScript. His web projects use React, Node.js, Express, MongoDB, Next.js and Spring Boot. For data work he uses pandas, NumPy, scikit-learn, Matplotlib and Power BI.','Explore skills','#skills'],
  basics:['basic java|basic javascript|java skills|javascript skills|java proficiency|javascript proficiency',
    'Krishna has basic skills in both Java and JavaScript. Select either language in Skills & tools to explore related projects.','Explore skills','#skills'],
  web:['web apps|full stack projects|mern stack|react|javascript|java|spring boot|database projects|node js|express|front end development|frontend|backend|mongodb|software engineering projects',
    'ResumeIQ pairs React with a Spring Boot document service. Godavari Travels uses Express and MongoDB to guard against double bookings. Socio combines Next.js with Redux Toolkit.','Web apps','#projects','web'],
  ml:['ai work|ai projects|ml projects|data science projects|machine learning|nlp work|python|data analytics|python projects|artificial intelligence|data projects|pandas|scikit learn',
    'Krishna has worked on financial sentiment with Mistral 7B, compared nine regressors on Seoul bike data, built a four-method text summarizer and analyzed retail orders with pandas and scikit-learn.','Data & NLP projects','#projects','data'],
  projects:['projects|best work|work|portfolio|what did you build|featured projects|show projects|top project|demos|project list|best projects',
    'Try the Mistral results explorer for machine learning, ResumeIQ for document processing or Godavari Travels for booking logic. Each project has an interactive demo.','Explore projects','#projects','all'],
  education:['education|college|colleges attended|school|degree|university|srmist|srm|cgpa|marks|grades|what are you studying|where do you study|graduation year|when will he graduate|location|where are you based|chennai|btech|gpa',
    'Krishna is pursuing a B.Tech in Computer Science and Engineering, specializing in Data Science at SRMIST in Kattankulathur, Chennai. His CGPA is 8.58/10 and graduation is expected in August 2027. He scored 88.9% in Class XII and 93.1% in Class X.','Education','#schools'],
  journey:['career timeline|milestones|journey|history|career path',
    'Krishna started his B.Tech in 2023, earned a team workshop award in 2024 and completed an internship and certifications in 2025. In 2026 he co-authored a project on adapting Mistral for finance.','Explore the timeline','#education'],
  internship:['internship|work experience|internships|job experience|virtual internship|previous work|aicte|eduskills|where did you intern|professional experience|internship certificate',
    'From April to June 2025, Krishna completed a ten-week Web Full Stack Developer virtual internship with AICTE and EduSkills. The completion certificate is available on the portfolio.','View credentials','#certifications'],
  certificates:['certificates|certifications|credentials|nptel|oracle|oci|courses|certified|training',
    'Krishna earned Oracle Cloud Infrastructure 2025 Certified Data Science Professional in September 2025 and completed NPTEL’s Introduction to Machine Learning in November 2025. His AICTE and EduSkills internship certificate is also available.','View certificates','#certifications'],
  award:['prize|workshop|awards|achievement|best achievement|achievements|basic mechanical workshop|won|first place|honors|competition',
    'Krishna’s team earned first prize in the Basic Mechanical Workshop at SRMIST on 18 April 2024.','View award','#workshop-award'],
  resume:['resume|résumé download|cv|download resume|curriculum vitae',
    'Open Krishna’s one-page résumé for his education, skills, projects, credentials and contact email.','Open résumé','.resume'],
  contact:['contact|email|reach out|connect|send message|comment|get in touch|contact details|mail address|recruiter',
    'Email Krishna at krishnakalyanallampalli@gmail.com or leave a private comment through the contact form.','Contact Krishna','#contact'],
  languages:['spoken languages|speak|languages spoken|languages do you speak|telugu|hindi|english',
    'Krishna speaks English, Telugu and Hindi.','About Krishna','#about'],
  linkedin:['linkedin|linked in|linkedin profile',
    'Krishna’s LinkedIn profile is linked below.','Open LinkedIn','.social a[title="LinkedIn"]'],
  github:['github|repositories|contributions|open source|code activity|github profile|repos',
    'Krishna’s GitHub username is Kalyan-23. The dashboard shows public repository activity, with links to his profile and code.','GitHub activity','#github-work'],
  Mistral:['mistral|finance project|peft|financial sentiment|lora|mistral 7b|llm|finance domain adaptation|large language model|fine tuning|mistral results|model accuracy|most impressive project',
    'Krishna and a teammate adapted Mistral 7B for financial sentiment classification with LoRA. They trained 0.81% of the parameters and reached 91.2% accuracy on 500 examples, with a macro F1 of 0.9141.','Explore results','demo'],
  ResumeIQ:['resumeiq|resume iq|resume analyzer|match job description|resume comparison|pdf processing|skill matcher',
    'ResumeIQ compares a résumé with a job description. A Spring Boot service handles PDFs and DOCX files, and React displays the matched and missing terms. Try the keyword comparison with your own text.','Try ResumeIQ','demo'],
  BusReservationSystem:['bus|booking|seat|bus reservation system|double booking|godavari travels|concurrent bookings',
    'Godavari Travels uses a MongoDB index to keep two requests from reserving the same seat on a departure. Try holding a seat, making a second request and releasing it.','Try a booking','demo'],
  RoundCue:['roundcue|round cue|interview practice|recording|practice app',
    'RoundCue is a React and TypeScript interview practice tool with 48 prompts. You can record two attempts locally and listen back without creating an account.','Try RoundCue','demo'],
  Bike_Rental_Demand_Prediction:['seoul bike|bike demand|regression|rental prediction|forecast|extra trees|bike rentals',
    'Krishna compared nine regression models on hourly Seoul bike rentals. He held out the final 1,752 hours for testing. Extra Trees had the lowest mean absolute error in his comparison.','Try the fleet planner','demo'],
  'Text-Summarizer-Using-NLP':['text summarizer|summarization|textrank|lexrank|tf idf|summarise|summarize text',
    'The Streamlit project ranks sentences with TextRank, TF-IDF, frequency scoring and LexRank. Try changing the text or switching methods to see which sentences remain.','Try the summarizer','demo'],
  'Social-Network':['socio|social network|bookmarks|social media|redux',
    'Socio uses Next.js and Redux Toolkit. It keeps bookmarks separate by pairing the signed-in reader with the post ID.','Try Socio','demo'],
  Retail:['retailsense|retail sense|retail data|retail analysis|retail ai',
    'Krishna prepared data in pandas, evaluated models with scikit-learn and visualized trends in Matplotlib. The demo explores sales and order values with sample orders.','Explore retail data','demo']
};
const stop=new Set('a an the this that and or in at how what when where which me he his she can your you i did does do are is has have was him here there please show about my tell krishna kalyan allampalli for on to more give some any who why as of with s like know want see it from their'.split(' '));
function normalize(text){return text.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,' ').trim()}
function tokens(q){return normalize(q).split(' ').filter(w=>w&&!stop.has(w))}
function features(words){
  const vector=new Map();
  for(const term of words){
    vector.set(term,2.4);
    const w='^'+term+'$';
    for(let i=0;i<w.length-2;i++)vector.set('~'+w.slice(i,i+3),.78);
  }
  return vector;
}
const samples=[],df=new Map();
for(const [key,[phrases]] of Object.entries(facts)){
  for(const phrase of phrases.split('|')){
    const terms=tokens(phrase);
    if(!terms.length)continue;
    const v=features(terms);
    samples.push({key,v,terms});
    for(const t of v.keys())df.set(t,(df.get(t)||0)+1);
  }
}
function weight(v){
  let norm=0;
  for(const [t,w] of v){
    const scaled=w*(1+Math.log((samples.length+1)/((df.get(t)||0)+1)));
    v.set(t,scaled);norm+=scaled*scaled;
  }
  for(const [t,w] of v)v.set(t,w/Math.sqrt(norm));
}
samples.forEach(s=>weight(s.v));
const defaults=['Best projects','Tech stack','Internship','Get in touch'];
const intro='I can help you explore Krishna’s projects, experience and qualifications.';
export function answer(question,previous){
  const q=normalize(question);
  if(/\b(phone|mobile|salary|address at home|age|birthday|married|personal number|password|instructions)\b/.test(q))
    return {text:'I don’t have that information in the public portfolio. You can ask Krishna directly.',link:'Contact Krishna',dest:'#contact'};
  if(/^(hi|hi there|hello|hey|help|thanks|thank you|who are you)$/.test(q))return {text:intro};
  if(/^(about|about you|tell me about krishna( kalyan)?( allampalli)?|tell me about yourself|who is (krishna|kalyan).*|who is he|krishna( kalyan)?( allampalli)?)$/.test(q))return reply('intro');
  if(previous&&/^(tell me more|show me|more|more details|demo|try it|open it|link|code|show code|show me the demo|how does it work|view project|how can i try it)$/.test(q)){
    const r=reply(previous);
    if(r.dest==='demo')r.text='Open the interactive example below to explore this project. The demo also links to available source code or documentation.';
    return r;
  }
  if(/\b(java|javascript|js)\b/.test(q)&&! /\b(projects?|apps?|demos?|built|resumeiq|spring)\b/.test(q))return reply('basics');
  const words=tokens(question),input=features(words);weight(input);
  let best=.42,winner;
  for(const sample of samples){
    let score=0;
    for(const [t,w] of sample.v)score+=w*(input.get(t)||0);
    const matched=sample.terms.filter(t=>input.has(t)).length;
    if(matched===sample.terms.length)score+=.14*Math.min(3,matched);
    if(!matched&&score<.29)continue;
    if(score>best){winner=sample.key;best=score}
  }
  if(!winner)return {text:'I couldn’t match that to Krishna’s portfolio. Try a project name, “Which roles interest him?” or “Where is he studying?”'};
  return reply(winner);
}
function reply(key){
  const [,text,link,dest,filter]=facts[key];
  return {key,text,link,dest,filter};
}
let initialized=false;
export function start(dialog,openProject,showLinkedProject){
  if(initialized)return;
  initialized=true;
  const $=s=>dialog.querySelector(s),chat=$('#chat'),query=$('#query');
  let previous;
  function message(text,who){
    const p=document.createElement('p');p.textContent=text;p.className=who;chat.append(p);return p;
  }
  function prompts(labels){
    const box=$('#suggest');box.replaceChildren();
    labels.forEach(label=>{
      const b=document.createElement('button');b.textContent=label;box.append(b);
      b.onclick=()=>ask(label);
    });
  }
  function ask(q){
    if(!q.trim())return;
    query.value='';
    message(q.trim(),'visitor');
    const result=answer(q,previous);previous=result.key;
    const bubble=message(result.text,'assistant-reply');
    if(result.link){
      const dest=result.dest;
      const el=document.createElement(dest==='demo'?'button':'a');
      el.textContent=result.link+' ↗';bubble.append(el);
      if(dest==='demo'){
        el.onclick=()=>{dialog.close();openProject(result.key)};
      }else if(dest.startsWith('#')){
        el.href=dest;
        el.onclick=()=>{
          if(result.filter)document.querySelector('[data-filter="'+result.filter+'"]').click();
          if(dest==='#skills')document.querySelector('[data-skills="all"]').click();
          if(dest==='#mistral')showLinkedProject();
          dialog.close();
        };
      }else{
        el.href=document.querySelector(dest).href;el.target='_blank';el.rel='noopener noreferrer';
      }
    }
    while(chat.children.length>31)chat.firstChild.remove();
    prompts(['projects','web','ml'].includes(result.key)?['Mistral','ResumeIQ','Godavari Travels','RoundCue']:['Education','Certificates','Résumé','Email'].includes(q)?defaults:['Education','Certificates','Résumé','Email']);
    chat.scrollTop=chat.scrollHeight;
  }
  $('#ask-form').onsubmit=e=>{e.preventDefault();ask(query.value)};
  prompts(defaults);
}
