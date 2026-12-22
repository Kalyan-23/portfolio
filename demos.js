const descriptions={
  "RoundCue": "An interview practice studio with 48 prompts. I kept audio in the browser tab so you can listen to two attempts in a row without creating an account. The full app supports recording and playback.",
  "ResumeIQ": "A React interface shows the skills a résumé shares with a job description and the terms it misses. I used Spring Boot to process PDF and DOCX files and break down the score into five parts.",
  "BusReservationSystem": "When two passengers ask for the same seat, the first request may still be waiting for payment review. I used a MongoDB index to prevent duplicate reservations on the same bus and date, even when requests arrive together.",
  "Bike_Rental_Demand_Prediction": "I compared nine regression models using a year of hourly bike rentals in Seoul. The test set covers the final 1,752 hours so the models only learn from earlier observations. Extra Trees had the lowest mean absolute error in that comparison.",
  "Text-Summarizer-Using-NLP": "I built a Streamlit app that scores sentences and keeps the top selections in their original order. Comparing four methods on the same passage shows when an unusual detail can outweigh the central idea.",
  "Social-Network": "Socio brings posts, stories, and friend requests into one app. A Redux action sends the post ID to the Express API. Pairing that ID with the signed-in user keeps each reader’s saved collection separate.",
  "Mistral": "Explore the results from our 500-example financial sentiment test. These are recorded evaluation results from the report.",
  "Retail": "Filter a sample of retail orders to compare revenue, units and the average value per order."
};

const $=q=>document.querySelector('#detail '+q);
let demo;
function render(markup){
  demo.innerHTML=markup;
}
function link(label,url,main=false){
  const a=document.createElement('a');a.textContent=label;a.href=url;
  a.className='pill '+(main?'primary':'outline');a.target='_blank';a.rel='noopener noreferrer';
  $('.links').append(a);
}
function choose(labels,update){
  const group=$('.choices');
  const buttons=labels.map((name,i)=>{
    const b=document.createElement('button');
    b.textContent=name;
    b.onclick=()=>{
      buttons.forEach(el=>el.setAttribute('aria-pressed',String(b===el)));
      update(i);
    };
    group.append(b);return b;
  });
  buttons[0].click();
}
const examples={
  Mistral(){
    render(`<h3>Inside the evaluation</h3><div class="choices"></div><output></output><div class="meter"><i></i></div><p class="caption" id="meaning"></p><hr>
      <label>LoRA rank <b id="rank"></b><input type="range" min="1" max="6" value="4" id="lora"></label>
      <div id="estimate" class="result" role="status"></div><p class="caption">Our run used rank 16. Other ranks estimate parameter counts for the same adapter layers. Only rank 16 was evaluated.</p>`);
    const data=[
      [91.2,'456 of 500 examples were classified correctly. The other 44 were misclassified.'],
      [91.41,'The average F1 score gives equal weight to positive, neutral and negative sentiment.'],
      [91.25,'Macro precision measures how often each predicted label was correct, averaged across classes.'],
      [91.63,'Macro recall measures the share of each class that the model identified, averaged across classes.']
    ];
    choose(['Accuracy','F1','Precision','Recall'],i=>{
      $('output').textContent=data[i][0]+'%';
      $('.meter i').style.width=data[i][0]+'%';$('#meaning').textContent=data[i][1];
    });
    const input=$('#lora');
    input.oninput=()=>{
      const rank=2**input.value, parameters=58720256*rank/16;
      $('#rank').textContent=rank+(rank===16?' · reported':' · estimate');
      $('#estimate').textContent=(parameters/1e6).toFixed(2)+'M trainable · '+(100*parameters/(7183028224+parameters)).toFixed(2)+'% of total';
    };
    input.oninput();
  },
  RoundCue(){
    render(`<h3>Practice a 45-second answer</h3><p id="prompt"></p><output id="clock" aria-live="off">00:45</output>
      <div class="choices"><button id="timer">Start timer</button><button id="record">Record answer</button><button id="reset">Reset</button><button id="again">Next question</button></div>
      <p class="caption" id="note" role="status">Recording is optional. Your last two takes stay in this tab until you close the demo or change the prompt.</p><div id="takes"></div>`);
    const prompts=['Explain an API to someone who has never written code.','Tell me about a bug you found and how you fixed it.','How would you prevent two customers from booking the same seat?','When would you choose a simpler model?'];
    const clock=$('#clock'),note=$('#note'),toggle=$('#timer'),rec=$('#record'),prompt=$('#prompt'),takes=$('#takes');
    let left=45000,end,ticker,stream,recorder,index=0,closed=false,requestId=0,take=0;
    const urls=[];
    prompt.textContent=prompts[index];
    function display(){clock.textContent='00:'+String(Math.ceil(left/1000)).padStart(2,'0')}
    function halt(){
      clearInterval(ticker);ticker=null;
      if(recorder?.state==='recording')recorder.stop();
      stream?.getTracks().forEach(t=>t.stop());stream=null;recorder=null;
      rec.textContent='Record answer';rec.disabled=false;toggle.disabled=false;
      toggle.textContent=left===45000?'Start timer':left?'Resume':'Try again';
    }
    function start(){
      if(!left)left=45000;
      end=Date.now()+left;display();
      toggle.textContent='Pause';
      ticker=setInterval(()=>{
        left=Math.max(0,end-Date.now());display();
        if(!left){halt();note.textContent='Time’s up. Did you include a concrete example?'}
      },150);
    }
    function clearAudio(){
      takes.querySelectorAll('audio').forEach(a=>a.pause());
      while(urls.length)URL.revokeObjectURL(urls.pop());
      takes.replaceChildren();take=0;
    }
    toggle.onclick=()=>{if(ticker){halt();return}note.textContent='Timer only. Your microphone is off.';start()};
    rec.onclick=async()=>{
      if(recorder){halt();left=45000;display();toggle.textContent='Start timer';note.textContent='Listen to your take or record another.';return}
      halt();left=45000;display();
      rec.disabled=toggle.disabled=true;note.textContent='Waiting for microphone permission…';
      const id=++requestId;
      try{
        const mic=await navigator.mediaDevices.getUserMedia({audio:true});
        if(closed||id!==requestId){mic.getTracks().forEach(t=>t.stop());return}
        stream=mic;
        const session=recorder=new MediaRecorder(mic),parts=[];
        session.ondataavailable=e=>{if(e.data.size)parts.push(e.data)};
        session.onstop=()=>{
          if(closed||id!==requestId||!parts.length)return;
          const url=URL.createObjectURL(new Blob(parts,{type:session.mimeType}));
          urls.push(url);
          const wrap=document.createElement('div'),audio=document.createElement('audio');
          audio.src=url;audio.controls=true;wrap.textContent='Take '+(++take);
          wrap.append(audio);takes.append(wrap);
          if(urls.length>2){takes.firstChild.remove();URL.revokeObjectURL(urls.shift())}
        };
        takes.querySelectorAll('audio').forEach(a=>a.pause());
        session.start();rec.disabled=false;rec.textContent='Stop recording';
        note.textContent='Recording in this tab…';start();
      }catch{
        if(!closed&&id===requestId){halt();note.textContent='Microphone unavailable. You can still use the timer.'}
      }
    };
    $('#reset').onclick=()=>{requestId++;left=45000;halt();display();note.textContent='Timer reset. Ready to try again.'};
    $('#again').onclick=()=>{$('#reset').click();clearAudio();index=(index+1)%prompts.length;prompt.textContent=prompts[index]};
    return ()=>{closed=true;halt();clearAudio()};
  },
  ResumeIQ(){
    render(`<h3>Compare skills</h3>
      <label>Job description<textarea maxlength="5000" id="job">Looking for a developer with React, Java, Spring Boot, SQL and Docker.</textarea></label>
      <label>Résumé excerpt<textarea maxlength="5000" id="cv">I built a React app with Java, Spring Boot and MongoDB.</textarea></label>
      <output></output><div class="meter"><i></i></div><p id="found"></p><p id="missing"></p>
      <p class="caption">This browser demo checks a list of technology keywords. Your text stays on this device. The percentage measures keyword overlap only.</p>`);
    const job=$('#job'),cv=$('#cv');
    function compute(){
      const terms=skillsIn(job.value),cvSkills=skillsIn(cv.value);
      const found=terms.filter(s=>cvSkills.includes(s)),missing=terms.filter(s=>!cvSkills.includes(s));
      const score=terms.length?Math.round(100*found.length/terms.length):0;
      $('output').textContent=terms.length?score+'% overlap · '+found.length+' of '+terms.length+' skills':'Try adding a skill like Python, SQL or React to the job description.';
      $('.meter i').style.width=score+'%';
      $('#found').textContent=found.length?'Matched · '+found.join(', '):'';
      $('#missing').textContent=missing.length?'Missing · '+missing.join(', '):'';
    }
    job.oninput=cv.oninput=compute;compute();
  },
  BusReservationSystem(){
    render(`<h3>Chennai to Bengaluru · 22:30</h3><p class="caption">Simulated booking. Select any free seat. Grey seats are taken.</p>
      <div class="seats" role="group" aria-label="Choose a seat"></div>
      <div class="choices"><button id="hold">Hold seat</button><button id="other">Try second booking</button><button id="cancel">Release</button></div>
      <output></output>`);
    const select=$('.seats'),hold=$('#hold'),cancel=$('#cancel'),other=$('#other');
    const booked=new Set([2,5,6,15,17,20]);
    let seat=12,state=0;
    function update(message){
      [...select.children].forEach((b,i)=>{
        b.disabled=booked.has(i+1)||state>0;
        b.setAttribute('aria-pressed',String(i+1===seat));
      });
      hold.textContent=['Hold seat','Confirm seat','Confirmed'][state];
      hold.disabled=state===2;other.disabled=cancel.disabled=!state;
      $('output').textContent='Seat '+seat+' · '+message;
    }
    for(let i=1;i<=20;i++){
      const b=document.createElement('button');b.textContent=i;
      b.setAttribute('aria-label','Seat '+i+(booked.has(i)?', booked':''));
      b.onclick=()=>{seat=i;update('Available')};select.append(b);
    }
    hold.onclick=()=>{state++;update(state===1?'Held for payment review. Try another booking.':'Reserved for the first passenger.')};
    cancel.onclick=()=>{state=0;update('Released. Another passenger can book now.')};
    other.onclick=()=>update('Second booking declined. The seat is already '+(state===1?'on hold.':'confirmed.'));
    update('Available');
  },
  Bike_Rental_Demand_Prediction(){
    render(`<h3>Plan for Seoul’s rush hour</h3><p class="caption">Compare the hourly fleet with historical citywide averages from December 2017 to November 2018.</p>
      <div class="choices"></div><label>Available bikes <b></b><input type="range" min="0" max="2000" value="1000" step="10"></label>
      <div class="meter"><i></i></div><output></output><p class="caption">This planning exercise assumes one trip per bike per hour and uses the observed demand at three times of day.</p>`);
    const input=$('input');
    let index=0;
    function plan(){
      const avg=[132.6,1015.7,1502.9][index],shortfall=Math.ceil(avg)-input.value;
      $('label b').textContent=input.value;
      $('.meter i').style.width=Math.min(input.value/avg*100,100)+'%';
      $('output').textContent=avg.toLocaleString('en-US')+' rentals/hour · '+(shortfall>0?'Add '+shortfall+' bikes':-shortfall+' spare bikes');
    }
    input.oninput=plan;
    choose(['04:00','08:00','18:00'],i=>{index=i;plan()});
  },
  'Text-Summarizer-Using-NLP'(){
    render(`<h3>Summarize a passage</h3><label>Source text<textarea id="article" maxlength="4000" rows="5">The library opens at eight. Students asked for longer library hours during exams. The library added evening hours for students. The café closes at six.</textarea></label>
      <div class="choices"></div><label>Sentences to keep <b></b><input type="range" min="1" max="4" value="2"></label><output></output><p class="caption">This extractive demo ranks sentences locally and keeps them in their original order.</p>`);
    let method=0;
    const article=$('#article'),slider=$('input');
    function update(){
      const sentences=splitSentences(article.value);
      slider.max=Math.max(1,Math.min(sentences.length,8));$('label b').textContent=slider.value;
      $('output').textContent=summarize(sentences,+slider.value,method)||'Add a few sentences to see a summary.';
    }
    article.oninput=slider.oninput=update;
    choose(['TextRank','TF-IDF','Frequency','LexRank'],i=>{method=i;update()});
  },
  'Social-Network'(){
    render(`<h3>Build a personal feed</h3><label>New post<input maxlength="140" placeholder="Share a thought…" autocomplete="off"></label>
      <div class="choices"><button id="publish">Add post</button><button id="saved" aria-pressed="false">Saved only</button></div>
      <p class="caption">This feed is private to the demo and clears when you close it.</p><div id="posts"></div>`);
    const posts=[{text:'The first version of my portfolio is live!',liked:false,saved:false},{text:'Today I learned how a database index prevents duplicate reservations.',liked:false,saved:true}];
    const input=$('input'),saved=$('#saved'),feed=$('#posts');
    let only=false;
    function show(){
      feed.replaceChildren();saved.setAttribute('aria-pressed',String(only));
      for(const p of posts){
        if(only&&!p.saved)continue;
        const row=document.createElement('div'),txt=document.createElement('p'),tools=document.createElement('div');
        txt.textContent=p.text;tools.className='choices';row.append(txt,tools);feed.append(row);
        for(const [key,label] of [['liked','Like'],['saved','Save']]){
          const b=document.createElement('button');b.textContent=p[key]?label+'d':label;
          b.setAttribute('aria-pressed',String(p[key]));
          b.onclick=()=>{p[key]=!p[key];if(only&&key==='saved'){show();saved.focus();return}b.textContent=p[key]?label+'d':label;b.setAttribute('aria-pressed',String(p[key]))};
          tools.append(b);
        }
      }
      if(!feed.childElementCount)feed.textContent='No saved posts yet.';
    }
    saved.onclick=()=>{only=!only;show()};
    const publish=$('#publish');publish.disabled=true;
    input.oninput=()=>publish.disabled=!input.value.trim();
    input.onkeydown=e=>{if(e.key==='Enter')publish.click()};
    publish.onclick=()=>{posts.unshift({text:input.value.trim(),liked:false,saved:false});only=false;input.value='';publish.disabled=true;show()};
    show();
  },
  Retail(){
    render(`<h3>Sales by category</h3><div class="choices"></div>
      <label>Minimum order value <b></b><input type="range" min="0" max="2000" step="100" value="0"></label>
      <output></output><p class="caption"></p><div class="bars"></div>`);
    const rows=[[1,2,480],[1,1,1290],[1,3,2090],[2,4,720],[2,1,320],[2,3,1450],[3,2,1990],[3,1,2200],[3,3,690]];
    const cats=['All','Home','Books','Tech'];
    const format=n=>'₹'+Math.round(n).toLocaleString('en-IN');
    const input=$('input');
    let cat=0;
    function draw(){
      const orders=rows.filter(r=>(!cat||r[0]===cat)&&r[2]>=input.value);
      const total=orders.reduce((n,r)=>n+r[2],0);
      $('label b').textContent=format(input.value);
      $('output').textContent=orders.length?format(total)+' revenue · '+orders.reduce((n,r)=>n+r[1],0)+' units':'No orders in this selection.';
      $('.caption').textContent=orders.length?orders.length+' orders · '+format(total/orders.length)+' average order value':'Lower the minimum order value.';
      const bars=$('.bars');bars.replaceChildren();
      for(const [i,order] of orders.entries()){
        const row=document.createElement('div');
        row.style.setProperty('--width',order[2]/22+'%');row.textContent=cats[order[0]]+' · '+format(order[2]);
        bars.append(row);
      }
    }
    input.oninput=draw;choose(cats,i=>{cat=i;draw()});
  }
};
export function mount(key,card,modal){
  demo=modal.querySelector('.demo');
  $('.explain').textContent=descriptions[key];
  $('.category').textContent=key==='Mistral'?'Results explorer':'Live browser demo';
  if(key==='Mistral')link('View Project',card.querySelector('.report-link').href,true);
  if(card.querySelector('.source'))link('View code',card.querySelector('.source').href,true);
  return examples[key]();
}

export function skillsIn(text){
  const clean=' '+text.toLowerCase().replace(/\b(node|next|react|vue|express)\.?js\b/g,'$1').replace(/\bjs\b/g,'javascript').replace(/\bml\b/g,'machine learning').replace(/[^a-z0-9+#]+/g,' ')+' ';
  return 'React|Java|Spring Boot|SQL|Docker|Python|C|C++|C#|JavaScript|TypeScript|HTML|CSS|Next|Vue|Node|Express|MongoDB|MySQL|Redis|PostgreSQL|Machine learning|NLP|NumPy|pandas|scikit-learn|PyTorch|TensorFlow|AWS|Azure|GCP|Kubernetes|Git|GitHub|Excel|Power BI|Tableau|REST|GraphQL|FastAPI|PHP|Linux|Angular|Figma|Flask|Django|Go|Rust|Kotlin|Swift|Scala|Spark|Hadoop|Jira|R|Ruby|Selenium|Laravel|Bootstrap|Tailwind'.split('|')
    .filter(w=>clean.includes(' '+w.toLowerCase().replace('-',' ')+' '));
}
export function splitSentences(text){
  return (text.match(/[^.!?\n]+[.!?]*/gu)||[]).map(s=>s.trim()).filter(Boolean).slice(0,100);
}
export function summarize(lines,count,method){
  if(!lines.length)return '';
  const frequency=new Map(),df=new Map();
  const docs=lines.map(line=>{
    const words=(line.toLowerCase().match(/[\p{L}\p{N}]+/gu)||[]).filter(w=>w.length>1&&!/^(the|and|was|for|this|is|are|but|to|in|of|it|at|as|on|from|with|that|or|be|an|by|have)$/.test(w));
    const vector=new Map();
    for(const w of words){frequency.set(w,(frequency.get(w)||0)+1);vector.set(w,(vector.get(w)||0)+1)}
    for(const w of vector.keys())df.set(w,(df.get(w)||0)+1);
    return vector;
  });
  const vectors=docs.map(d=>[...d].map(([w,n])=>[w,n*(Math.log((1+lines.length)/(1+df.get(w)))+1)]));
  let scores;
  if(method===1||method===2){
    scores=vectors.map(v=>v.reduce((sum,[w,n])=>sum+(method===1?n:frequency.get(w)),0)/Math.max(1,v.length)**(method===1?1:.5));
  }else{
    const maps=vectors.map(v=>new Map(v)),norm=vectors.map(v=>Math.hypot(...v.map(x=>x[1]))||1);
    const edges=vectors.map((v,i)=>{
      const row=maps.map((m,j)=>{
        if(i===j)return 0;
        if(method===0)return v.filter(([w])=>m.has(w)).length/(Math.log(v.length+2)+Math.log(m.size+2));
        const similarity=v.reduce((s,[w,n])=>s+n*(m.get(w)||0),0)/(norm[i]*norm[j]);
        return similarity>.12?similarity:0;
      });
      const total=row.reduce((a,b)=>a+b,0);
      return row.map(w=>total?w/total:1/lines.length);
    });
    scores=lines.map(()=>1);
    for(let pass=0;pass<18;pass++)scores=lines.map((_,i)=>.15+.85*edges.reduce((s,row,j)=>s+row[i]*scores[j],0));
  }
  return lines.map((_,i)=>i).sort((a,b)=>scores[b]-scores[a]).slice(0,count).sort((a,b)=>a-b).map(i=>lines[i]).join(' ');
}
