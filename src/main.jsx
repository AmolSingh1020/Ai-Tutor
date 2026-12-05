import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { ArrowLeft, ArrowRight, BookOpen, BrainCircuit, Check, ChevronRight, Code2, Compass, Lightbulb, Play, RotateCcw, Search, Sparkles, Target, Trophy } from 'lucide-react';
import './styles.css';
import { problems } from './data/problems.js';

const courses = [
  { id:'python', name:'Python', group:'Programming', level:'Beginner', lessons:10, icon:'🐍', description:'Variables, conditions and loops', topics:['Variables & data types','Loops'], color:'lavender' },
  { id:'math', name:'Mathematics', group:'School subjects', level:'Beginner', lessons:10, icon:'∑', description:'Algebra and mathematical reasoning', topics:['Linear equations'], color:'mint' },
  { id:'physics', name:'Physics', group:'Science', level:'Beginner', lessons:10, icon:'⚛', description:'Understand motion and forces', topics:['Motion'], color:'blue' },
  { id:'chemistry', name:'Chemistry', group:'Science', level:'Beginner', lessons:10, icon:'🧪', description:'Explore atoms and chemical reactions', topics:['Chemical equations'], color:'peach' },
  { id:'biology', name:'Biology', group:'Science', level:'Beginner', lessons:10, icon:'🌱', description:'Discover how living systems work', topics:['Photosynthesis'], color:'mint' },
  { id:'history', name:'History', group:'Social Sciences', level:'Beginner', lessons:10, icon:'🏛', description:'Understand events and their causes', topics:['World history'], color:'peach' },
  { id:'geography', name:'Geography', group:'Social Sciences', level:'Beginner', lessons:10, icon:'🌍', description:'Learn about Earth and its systems', topics:['Water cycle'], color:'blue' },
  { id:'english', name:'English', group:'Languages', level:'Beginner', lessons:10, icon:'Aa', description:'Strengthen grammar and comprehension', topics:['Sentence structure'], color:'lavender' },
  { id:'java', name:'Java', group:'Programming', level:'Beginner', lessons:10, icon:'☕', description:'Build logic with Java fundamentals', topics:['Conditions'], color:'peach' },
  { id:'cpp', name:'C++', group:'Programming', level:'Beginner', lessons:10, icon:'⚙️', description:'Understand arrays and core syntax', topics:['Arrays'], color:'blue' },
  { id:'dsa', name:'Data Structures', group:'Computer Science', level:'Beginner', lessons:10, icon:'🧩', description:'Learn how data is organised', topics:['Stacks'], color:'peach' },
  { id:'algo', name:'Algorithms', group:'Computer Science', level:'Beginner', lessons:10, icon:'⌘', description:'Explore sorting, recursion and graphs', topics:['Searching','Sorting','Graphs'], color:'lavender' },
  { id:'binary', name:'Binary Search', group:'Algorithms', level:'Beginner', lessons:10, icon:'⌕', description:'Master midpoint logic and search ranges', topics:['Sorted input','Midpoint calculation','Range updates','Tracing','Not found','Duplicates','Time complexity','Debugging'], color:'mint' }
];

const homeBinaryArray = [3, 7, 12, 18, 23, 29, 34, 41, 56, 68, 75];
const homeBinaryTrace = [
  {
    low: 0, high: 10, mid: 5, found: false,
    title: "Start with the middle",
    description: "The middle value is 29. Since 29 is smaller than 41, keep the right half.",
    code: "low = mid + 1",
    comparison: "29 < 41 · move right"
  },
  {
    low: 6, high: 10, mid: 8, found: false,
    title: "Narrow the range",
    description: "The new middle value is 56. It is greater than 41, so keep the left part of this range.",
    code: "high = mid - 1",
    comparison: "56 > 41 · move left"
  },
  {
    low: 6, high: 7, mid: 6, found: false,
    title: "Check the remaining values",
    description: "The middle value is 34. It is smaller than 41, so move the lower boundary forward.",
    code: "low = mid + 1",
    comparison: "34 < 41 · move right"
  },
  {
    low: 7, high: 7, mid: 7, found: true,
    title: "Target found!",
    description: "The middle value is 41, which matches the target. Binary Search found it at index 7.",
    code: "arr[mid] === target",
    comparison: "41 = 41 · found at index 7"
  }
];

function App(){
 const [screen,setScreen]=useState('home');
 const [homePreviewMode,setHomePreviewMode]=useState('solve');
 const [homePreviewStep,setHomePreviewStep]=useState(0);
 const [homeTracePlaying,setHomeTracePlaying]=useState(false);
 const [selectedCourse,setSelectedCourse]=useState('all');
 const [selectedTopic,setSelectedTopic]=useState('all');
 const [activeProblem,setActiveProblem]=useState(null);
 const [response,setResponse]=useState('');
 const [hintLevel,setHintLevel]=useState(0);
 const [feedback,setFeedback]=useState('');
 const [done,setDone]=useState([]);
 const [query,setQuery]=useState('');
 const [showSolution,setShowSolution]=useState(false);
 const [busy,setBusy]=useState(false);
 const [sessionToken,setSessionToken]=useState(null);
 const [hintMessages,setHintMessages]=useState([]);
 const [solutionData,setSolutionData]=useState(null);
 const [feedbackKind,setFeedbackKind]=useState('');
 const [problemSolved,setProblemSolved]=useState(false);
 const [mentorOpen,setMentorOpen]=useState(false);
 const [mentorMode,setMentorMode]=useState('solve');
 const [mentorStarted,setMentorStarted]=useState(false);
 const [mentorQuestion,setMentorQuestion]=useState('');
 const [mentorWork,setMentorWork]=useState('');
 const [mentorAttempt,setMentorAttempt]=useState('');
 const [mentorSubject,setMentorSubject]=useState('General');
 const [mentorBusy,setMentorBusy]=useState(false);
 const [mentorToken,setMentorToken]=useState(null);
 const [mentorMessages,setMentorMessages]=useState([]);
 const [mentorError,setMentorError]=useState('');
 const [mentorAttempts,setMentorAttempts]=useState(0);
 const [mentorSolved,setMentorSolved]=useState(false);
 const [mentorOutcome,setMentorOutcome]=useState(null);
 const [mentorSolution,setMentorSolution]=useState('');
 const [mentorConcept,setMentorConcept]=useState('');
 const mentorThreadRef=useRef(null);
 const topicOptions=useMemo(()=>selectedCourse==='all'?[]:[...new Set(problems.filter(p=>p.course===selectedCourse).map(p=>p.topic))],[selectedCourse]);
 const filtered=useMemo(()=>problems.filter(p=>(selectedCourse==='all'||p.course===selectedCourse)&&(selectedTopic==='all'||p.topic===selectedTopic)&&(!query||[p.title,p.topic,p.prompt,p.learningObjective].join(' ').toLowerCase().includes(query.toLowerCase()))),[selectedCourse,selectedTopic,query]);
 const current=problems.find(p=>p.id===activeProblem);
 function showLibrary(course='all'){
  setSelectedCourse(course);
  setSelectedTopic('all');
  setQuery('');
  setScreen('library');
  window.scrollTo(0,0);
 }
 const completedCount=done.length;
 const activeHomeTrace=homeBinaryTrace[homePreviewStep]||homeBinaryTrace[0];
 useEffect(()=>{
  if(screen!=='home'||homePreviewMode!=='solve')setHomeTracePlaying(false);
 },[screen,homePreviewMode]);
 useEffect(()=>{
  if(!homeTracePlaying||screen!=='home'||homePreviewMode!=='solve')return;
  const timer=window.setInterval(()=>{
   setHomePreviewStep(step=>{
    if(step>=homeBinaryTrace.length-1){
     setHomeTracePlaying(false);
     return 0;
    }
    return step+1;
   });
  },1750);
  return ()=>window.clearInterval(timer);
 },[homeTracePlaying,screen,homePreviewMode]);
 useLayoutEffect(()=>{
  // Each destination screen starts at its heading rather than retaining the
  // previous page's scroll position (notably the subject list).
  window.scrollTo(0,0);
 },[screen]);
 useEffect(()=>{
  if(mentorOpen&&mentorStarted&&mentorThreadRef.current){
   mentorThreadRef.current.scrollTop=mentorThreadRef.current.scrollHeight;
  }
 },[mentorOpen,mentorStarted,mentorMessages,mentorBusy]);
 useEffect(()=>{
  if(!mentorOpen)return;
  const previousOverflow=document.body.style.overflow;
  const handleEscape=event=>{if(event.key==='Escape')setMentorOpen(false)};
  document.body.style.overflow='hidden';
  window.addEventListener('keydown',handleEscape);
  return ()=>{
   document.body.style.overflow=previousOverflow;
   window.removeEventListener('keydown',handleEscape);
  };
 },[mentorOpen]);
 function openProblem(p){setActiveProblem(p.id);setResponse('');setHintLevel(0);setFeedback('');setFeedbackKind('');setShowSolution(false);setSessionToken(null);setHintMessages([]);setSolutionData(null);setProblemSolved(false);setScreen('lesson');}
 async function tutorRequest(action){
  if(!current||busy)return;
  if(problemSolved&&action!=='solution'){setFeedback('You have solved this practice run. Review the explanation or reopen the exercise to practise again.');setFeedbackKind('notice');return;}
  if(action==='attempt'&&!response.trim()){setFeedback('Write down your thinking first. An incomplete attempt is a useful starting point.');setFeedbackKind('notice');return;}
  setBusy(true);setFeedback('');setFeedbackKind('');
  try{
   const res=await fetch('/api/tutor',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({problemId:current.id,action,message:response,sessionToken})});
   const raw=await res.text();
   let data={};
   try{data=raw?JSON.parse(raw):{};}catch{}
   if(!res.ok)throw new Error(data.error||'Tutor server returned HTTP '+res.status+'. Check the serverless function logs.');
   if(!data.message)throw new Error('The tutor endpoint returned an empty reply. Check the serverless function logs.');
   setSessionToken(data.sessionToken||null);
   if(action==='attempt'){setFeedback(data.message);setFeedbackKind(data.classification||'notice');if(data.classification==='correct')setProblemSolved(true);}
   if(action==='hint'){setHintMessages(items=>[...items,data.message]);setHintLevel(data.hintCount||hintLevel+1);setFeedbackKind('hint');}
   if(action==='solution'){setSolutionData(data);setShowSolution(true);setProblemSolved(true);}
  }catch(err){setFeedback(err.message||'Could not connect to the AI tutor. Please check the deployment and try again.');setFeedbackKind('error');}
  finally{setBusy(false);}
 }
 function checkAnswer(){return tutorRequest('attempt');}
 function requestHint(){return tutorRequest('hint');}
 function requestSolution(){if(showSolution){setShowSolution(false);return;}return tutorRequest('solution');}
 async function startMentorSession(){
  const question=mentorQuestion.trim();
  const initialWork=mentorWork.trim();
  if(!question||mentorBusy)return;
  if(mentorMode==='analyse'&&!initialWork){
   setMentorError('Add the answer or solution you want Mindbridge to analyse.');
   return;
  }
  setMentorError('');
  setMentorBusy(true);
  setMentorMessages([]);
  try{
   const res=await fetch('/api/mentor',{
    method:'POST',
    headers:{'Content-Type':'application/json'},
    body:JSON.stringify({
     action:'start',
     mode:mentorMode,
     subject:mentorSubject,
     topic:current?current.topic+' — '+current.title:'',
     question,
     work:initialWork,
     sessionToken:null
    })
   });
   const raw=await res.text();
   let data={};
   try{data=raw?JSON.parse(raw):{};}catch{}
   if(!res.ok)throw new Error(data.error||'Study buddy returned HTTP '+res.status+'. Please try again.');
   if(!data.message||!data.sessionToken)throw new Error('The study buddy returned an incomplete reply. Please try again.');
   setMentorToken(data.sessionToken);
   setMentorStarted(true);
   setMentorAttempts(data.attemptsUsed||0);
   const studentText='Question: '+question+(initialWork?'\\n\\n'+(mentorMode==='analyse'?'My answer to analyse: ':'What I have tried: ')+initialWork:'');
   setMentorMessages([
    {role:'student',text:studentText},
    {role:'mentor',text:data.message,analysis:data.analysis||null}
   ]);
   setMentorQuestion(question);
   setMentorWork('');
   if(data.solved){
    setMentorOutcome('solved');
    setMentorSolved(true);
   }else{
    setMentorOutcome(null);
    setMentorSolved(false);
   }
  }catch(error){
   setMentorError(error.message||'Could not connect to the study buddy. Please try again.');
  }finally{
   setMentorBusy(false);
  }
 }
 async function submitMentorAttempt(){
  const attempt=mentorAttempt.trim();
  if(!attempt||mentorBusy||mentorSolved)return;
  setMentorMessages(items=>[...items,{role:'student',text:attempt}]);
  setMentorAttempt('');
  setMentorError('');
  setMentorBusy(true);
  try{
   const res=await fetch('/api/mentor',{
    method:'POST',
    headers:{'Content-Type':'application/json'},
    body:JSON.stringify({
     action:'attempt',
     mode:mentorMode,
     subject:mentorSubject,
     topic:current?current.topic+' — '+current.title:'',
     question:mentorQuestion,
     work:attempt,
     sessionToken:mentorToken
    })
   });
   const raw=await res.text();
   let data={};
   try{data=raw?JSON.parse(raw):{};}catch{}
   if(!res.ok)throw new Error(data.error||'Study buddy returned HTTP '+res.status+'. Please try again.');
   setMentorToken(data.sessionToken||null);
   setMentorAttempts(data.attemptsUsed||mentorAttempts+1);
   if(data.solutionReady){
    setMentorMessages(items=>[...items,
     {role:'mentor',text:data.message||'You have submitted three versions. Let us review the worked solution.',analysis:data.analysis||null},
     {role:'solution',text:data.solution||'The worked solution was not returned. Please start a new session or try again.'}
    ]);
    setMentorSolution(data.solution||'');
    setMentorConcept(data.concept||'');
    setMentorOutcome('solution-revealed');
    setMentorSolved(true);
   }else{
    setMentorMessages(items=>[...items,{role:'mentor',text:data.message,analysis:data.analysis||null}]);
    if(data.solved){
     setMentorOutcome('solved');
     setMentorSolved(true);
     setMentorMessages(items=>[...items,{role:'mentor',text:mentorMode==='analyse'?'Your answer has been checked and is correct. You can start another question whenever you are ready.':'You solved it. Nice work! You can start another question whenever you are ready.'}]);
    }
   }
  }catch(error){
   setMentorError(error.message||'Could not connect to the study buddy. Please try again.');
  }finally{
   setMentorBusy(false);
  }
 }
 function resetMentor(){
  setMentorStarted(false);
  setMentorQuestion('');
  setMentorWork('');
  setMentorAttempt('');
  setMentorToken(null);
  setMentorMessages([]);
  setMentorError('');
  setMentorAttempts(0);
  setMentorSolved(false);
  setMentorOutcome(null);
  setMentorSolution('');
  setMentorConcept('');
 }
 function finish(){if(!done.includes(current.id))setDone(d=>[...d,current.id]);setScreen('library');setActiveProblem(null);}
 return <div className="app-shell">
  <header className="topbar"><button className="brand" onClick={()=>setScreen('home')}><span className="brand-mark"><BrainCircuit size={21}/></span><span>mind<span className="brand-accent">bridge</span></span></button><nav><button className={screen==='home'?'nav-active':''} onClick={()=>setScreen('home')}>Home</button><button className={screen==='library'?'nav-active':''} onClick={()=>showLibrary()}>Explore learning</button><button onClick={()=>setScreen('progress')}>My progress</button></nav><div className="profile-chip"><span className="profile-dot">L</span><span>My learning</span></div></header>
  {screen==='home'&&<main className="page home-page">
   <section className="hero">
    <div className="hero-copy">
     <span className="eyebrow"><Sparkles size={14}/> LEARN BY THINKING, NOT MEMORISING</span>
     <h1>Make mistakes.<br/><span>Make progress.</span></h1>
     <p>Learn programming and school subjects like mathematics, science, history and English through {problems.length} topic-focused practice problems. Try first, get AI guidance when you are stuck, and understand why a solution works.</p>
     <div className="hero-actions">
      <button className="primary-button" onClick={()=>showLibrary()}>Explore subjects <ArrowRight size={17}/></button>
      <button className="secondary-button" onClick={()=>setScreen('progress')}>View my progress</button>
     </div>
     <div className="trust-row"><span><Check size={14}/> Beginner friendly</span><span><Check size={14}/> Learn at your pace</span><span><Check size={14}/> Mistakes are welcome</span></div>
     <div className="home-live-stats" aria-label="Your learning activity">
      <div><b>{problems.length}</b><span>practice questions</span></div>
      <div><b>{courses.length}</b><span>learning areas</span></div>
      <div><b>{completedCount}</b><span>finished this visit</span></div>
     </div>
    </div>
    <div className="hero-panel home-demo-panel">
     <div className="panel-top"><span className="panel-icon"><Target size={18}/></span><span>YOUR LEARNING LOOP</span><span className="live-pill"><span className="live-dot"/> INTERACTIVE PREVIEW</span></div>
     <div className="hero-illustration"><img src="/images/learning-illustration.svg" alt="A book, laptop, globe, atom, plant and light bulb representing different subjects"/><div><b>Curiosity has no subject limits.</b><span>Explore code, maths, science, languages and more.</span></div></div>
     <div className="home-preview-tabs" role="tablist" aria-label="Preview learning modes">
      <button type="button" role="tab" aria-selected={homePreviewMode==='solve'} className={homePreviewMode==='solve'?'active':''} onClick={()=>{setHomePreviewMode('solve');setHomePreviewStep(0);setHomeTracePlaying(false);}}>Solve the question</button>
      <button type="button" role="tab" aria-selected={homePreviewMode==='analyse'} className={homePreviewMode==='analyse'?'active':''} onClick={()=>{setHomePreviewMode('analyse');setHomePreviewStep(0);setHomeTracePlaying(false);}}>Analyse an answer</button>
     </div>
     {homePreviewMode==='solve'?<div className="home-preview-stage" key={'solve-'+homePreviewStep}>
      <div className="home-preview-meta"><span>BINARY SEARCH · LIVE TRACE</span><span>{homePreviewStep+1} / {homeBinaryTrace.length}</span></div>
      <div className="home-binary-demo" key={'binary-'+homePreviewStep}>
       <div className="home-binary-target"><span>SEARCHING FOR</span><b>41</b><small>{activeHomeTrace.comparison}</small></div>
       <div className="home-binary-array" aria-label="Binary Search array with moving boundaries">
        {homeBinaryArray.map((value,index)=>{
         const active=index>=activeHomeTrace.low&&index<=activeHomeTrace.high;
         const midpoint=index===activeHomeTrace.mid;
         const found=activeHomeTrace.found&&midpoint;
         return <div key={value} className={'home-binary-cell '+(active?'in-range':'out-range')+(midpoint?' is-mid':'')+(found?' is-found':'')} style={{animationDelay:(index*22)+'ms'}}>
          <small>{index}</small><b>{value}</b><em>{midpoint?(found?'FOUND':'MID'):index===activeHomeTrace.low?'LOW':index===activeHomeTrace.high?'HIGH':''}</em>
         </div>;
        })}
       </div>
       <div className="home-binary-bounds"><span>LOW <b>{activeHomeTrace.low}</b></span><span>MID <b>{activeHomeTrace.mid}</b></span><span>HIGH <b>{activeHomeTrace.high}</b></span></div>
      </div>
      <h3>{activeHomeTrace.title}</h3>
      <p>{activeHomeTrace.description}</p>
      <div className="home-code-chip">{activeHomeTrace.code}</div>
      <div className="home-preview-controls">
       <button type="button" className="preview-arrow" disabled={homePreviewStep===0} onClick={()=>{setHomeTracePlaying(false);setHomePreviewStep(step=>Math.max(0,step-1));}} aria-label="Previous search step"><ArrowLeft size={15}/></button>
       <div className="preview-dots" aria-label={'Preview step '+(homePreviewStep+1)+' of '+homeBinaryTrace.length}>
        {homeBinaryTrace.map((step,index)=><button key={index} type="button" aria-label={'Show search step '+(index+1)} aria-current={homePreviewStep===index?'step':undefined} className={homePreviewStep===index?'active':''} onClick={()=>{setHomeTracePlaying(false);setHomePreviewStep(index);}}/>)}
       </div>
       <button type="button" className="preview-arrow next" onClick={()=>{setHomeTracePlaying(false);setHomePreviewStep(step=>(step+1)%homeBinaryTrace.length);}} aria-label="Next search step"><ArrowRight size={15}/></button>
       <button type="button" className={'home-trace-play '+(homeTracePlaying?'is-playing':'')} onClick={()=>{if(homeTracePlaying){setHomeTracePlaying(false);}else{setHomePreviewStep(0);setHomeTracePlaying(true);}}}><span>{homeTracePlaying?'Pause':'Play trace'}</span>{homeTracePlaying?<span className="play-pause-icon">Ⅱ</span>:<Play size={12}/>}</button>
      </div>
      <button type="button" className="preview-try-link" onClick={()=>showLibrary('binary')}>Try a Binary Search problem <ChevronRight size={14}/></button>
     </div>:<div className="home-preview-stage analysis-preview" key="analyse-preview">
      <div className="home-preview-meta"><span>EXAMPLE ANSWER REVIEW</span><span className="preview-verdict">PARTIALLY CORRECT</span></div>
      <h3>Check the search direction</h3>
      <div className="preview-submission"><small>STUDENT'S ANSWER</small><code>arr[mid] = 23; target = 41<br/>high = mid - 1</code></div>
      <div className="preview-analysis-note"><b>What needs attention</b><p>23 is smaller than 41, so move <code>low</code> to <code>mid + 1</code>.</p></div>
      <button type="button" className="preview-try-link" onClick={()=>{resetMentor();setMentorMode('analyse');setMentorSubject('Binary Search');setMentorOpen(true);}}>Analyse your own answer <ChevronRight size={14}/></button>
     </div>}
     <div className="panel-footer"><BrainCircuit size={17}/> Teach, don't tell. <span>Explore a preview above</span></div>
    </div>
   </section>
   <section className="home-progress-strip">
    <div className="home-progress-copy"><span className="section-kicker">YOUR LEARNING ACTIVITY</span><b>{completedCount===0?'Your first step starts here':completedCount+' lesson'+(completedCount===1?'':'s')+' completed this visit'}</b><small>{completedCount===0?'Complete a practice problem and your progress will appear here.':'Keep going — every completed challenge builds understanding.'}</small></div>
    <div className="home-progress-meter"><div><strong>{Math.round((completedCount/Math.max(problems.length,1))*100)}%</strong><span>session progress</span></div><div className="home-progress-track"><i style={{width:Math.min(completedCount/Math.max(problems.length,1)*100,100)+'%'}}/></div></div>
    <button type="button" className="home-progress-link" onClick={()=>setScreen('progress')}>View progress <ArrowRight size={15}/></button>
   </section>
   <section className="section-block home-subjects-block">
    <div className="section-head"><div><span className="section-kicker">CHOOSE YOUR STARTING POINT</span><h2>What would you like to learn?</h2><p>Pick a subject. You can change it whenever you like.</p></div><button className="plain-link" onClick={()=>showLibrary()}>See all subjects <ArrowRight size={15}/></button></div>
    <div className="course-grid">{courses.slice(0,3).map((c,i)=><button className="course-card home-course-card" style={{animationDelay:(i*70)+'ms'}} key={c.id} onClick={()=>showLibrary(c.id)}><span className={'course-icon '+c.color}>{c.icon}</span><span className="course-group">{c.group}</span><b>{c.name}</b><small>{c.description}</small><span className="course-bottom">{c.lessons} practice problems <ChevronRight size={15}/></span></button>)}</div>
    <div className="extra-subjects">{courses.slice(3).map((c,i)=><button className="home-extra-course" style={{'--card-order':i}} key={c.id} onClick={()=>showLibrary(c.id)}><span>{c.icon}</span><b>{c.name}</b><small>{c.description}</small><ChevronRight size={16}/></button>)}</div>
   </section>
   <section className="how-strip home-how-strip"><div><span className="section-kicker">A DIFFERENT WAY TO LEARN</span><h2>Your mistakes are part of the lesson.</h2><p>Mindbridge is designed to help you reason through a problem, not just copy an answer.</p></div><div className="how-points"><div><span>1</span><p><b>Attempt it yourself</b><small>Every lesson starts with a clear challenge.</small></p></div><div><span>2</span><p><b>Get guidance</b><small>Use progressive hints when you need them.</small></p></div><div><span>3</span><p><b>Understand the idea</b><small>Finish with a worked explanation and concept recap.</small></p></div></div></section>
  </main>}
  {screen==='library'&&<main className="page library-page"><button className="back-link" onClick={()=>setScreen('home')}><ArrowLeft size={15}/> Home</button><div className="library-heading"><div><span className="section-kicker">YOUR LEARNING LIBRARY</span><h1>Explore and practise.</h1><p>Choose a subject, filter by topic and work through ten exercises at three difficulty levels.</p></div><div className="stat-pill"><BookOpen size={16}/><b>{problems.length}</b> practice problems</div></div><div className="filter-row"><button className={selectedCourse==='all'?'filter-active':''} onClick={()=>showLibrary()}>All subjects</button>{courses.map(c=><button key={c.id} className={selectedCourse===c.id?'filter-active':''} onClick={()=>showLibrary(c.id)}>{c.name}</button>)}<label className="search-box"><Search size={15}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search problems"/></label></div>{selectedCourse!=='all'&&<div className="topic-filter"><span>Filter by topic</span><button className={selectedTopic==='all'?'topic-active':''} onClick={()=>setSelectedTopic('all')}>All topics</button>{topicOptions.map(topic=><button key={topic} className={selectedTopic===topic?'topic-active':''} onClick={()=>setSelectedTopic(topic)}>{topic}</button>)}</div>}<div className="problem-count">{filtered.length} exercises shown · {selectedCourse==='all'?'13 subjects':courses.find(c=>c.id===selectedCourse)?.name}</div><div className="problem-list">{filtered.map((p,i)=>{const c=courses.find(x=>x.id===p.course);return <article className="problem-card" key={p.id}><div className={'problem-icon '+c.color}>{c.icon}</div><div className="problem-info"><div className="problem-meta"><span>{c.name}</span><i>·</i><span>Topic: {p.topic}</span></div><h3>{p.title}</h3><p>{p.prompt}</p><div className="problem-tags"><span>{p.difficulty}</span><span>{p.time}</span>{done.includes(p.id)&&<span className="completed-tag"><Check size={12}/> Completed</span>}</div></div><button className="start-problem" onClick={()=>openProblem(p)}>{done.includes(p.id)?'Practise again':'Start problem'} <ArrowRight size={15}/></button></article>})}{filtered.length===0&&<div className="empty-state">No problems match that search. Try another subject or keyword.</div>}</div></main>}
  {screen==='lesson'&&current&&<main className="page lesson-page"><button className="back-link" onClick={()=>showLibrary(selectedCourse)}><ArrowLeft size={15}/> Back to problems</button><div className="lesson-topline"><span className="section-kicker">{courses.find(c=>c.id===current.course).name.toUpperCase()} · {current.topic.toUpperCase()}</span><span className="difficulty-pill">{current.difficulty} · {current.time}</span></div><h1>{current.title}</h1><p className="lesson-intro">Take your time. Show what you think, even if you're unsure. Your first attempt does not need to be perfect.</p><div className="focus-banner"><span>TOPIC FOCUS</span><b>{current.topic}</b><p>{current.learningObjective}</p></div><div className="lesson-columns"><section className="challenge-card"><div className="card-heading"><div><span className="card-kicker">THE CHALLENGE</span><h2>Try it yourself first</h2></div><span className="target-pill"><Target size={14}/> Your attempt</span></div><p className="challenge-prompt">{current.prompt}</p>{current.starter&&<><span className="card-kicker given-label">USEFUL INFORMATION</span><pre className="starter-code">{current.starter}</pre></>}<label className="answer-label" htmlFor="answer">Your thinking / answer</label><textarea id="answer" value={response} onChange={e=>{setResponse(e.target.value);setFeedback('')}} placeholder="Write your answer or explain how you would solve it..."/><div className="lesson-actions"><button className="primary-button" onClick={checkAnswer} disabled={busy||problemSolved}>{busy?'Asking your tutor...':problemSolved?'Answer accepted':'Check my attempt'} <ArrowRight size={16}/></button><button className="secondary-button" onClick={requestHint} disabled={busy||hintLevel>=2||problemSolved}><Lightbulb size={15}/> {hintLevel===0?'Get a hint':hintLevel===1?'Get another hint':'Hints used'}</button></div>{feedback&&<div className={'tutor-feedback '+feedbackKind}><BrainCircuit size={18}/><p><b>Your learning guide</b><span>{feedback}</span></p></div>}{hintMessages.map((hint,i)=><div className="hint-box" key={i}><Lightbulb size={17}/><div><b>Hint {i+1} of 2</b><p>{hint}</p></div></div>)}<button className="solution-toggle" onClick={requestSolution} disabled={busy}>{showSolution?'Hide worked solution':'I want to review the worked solution'}</button>{showSolution&&solutionData&&<div className="solution-box"><b>Worked solution</b><pre>{solutionData.solution}</pre><p>{solutionData.concept}</p></div>}<button className="complete-button" onClick={finish}><Check size={16}/> Mark lesson reviewed</button></section><aside className="guide-card"><div className="guide-icon"><BrainCircuit size={22}/></div><span className="card-kicker">HOW TO LEARN HERE</span><h2>It's okay to get stuck.</h2><p>Don't rush to the solution. Use these steps to make the most of the challenge.</p><ol><li><b>Make an attempt</b><span>Write what you know, even if it is incomplete.</span></li><li><b>Ask for a hint</b><span>Hints reveal one useful next step at a time.</span></li><li><b>Review the idea</b><span>Understand the reasoning, not just the final answer.</span></li></ol><div className="guide-note"><Lightbulb size={16}/> A wrong answer is useful information. It shows what to work on next.</div></aside></div></main>}
  {screen==='progress'&&<main className="page progress-page"><span className="section-kicker">YOUR LEARNING JOURNEY</span><h1>Every attempt counts.</h1><p className="lesson-intro">Your progress is saved during this session on this device.</p><div className="progress-overview"><div><span className="progress-number">{completedCount}</span><b>Problems reviewed</b><small>out of {problems.length} across 13 subjects</small></div><div><span className="progress-number">{Math.round(completedCount/problems.length*100)}%</span><b>Library progress</b><small>Keep practising one concept at a time</small></div></div><h2>Continue learning</h2><div className="problem-list">{problems.filter(p=>!done.includes(p.id)).slice(0,3).map(p=><article className="problem-card" key={p.id}><div className="problem-icon lavender"><Code2 size={20}/></div><div className="problem-info"><h3>{p.title}</h3><p>{p.topic} · {courses.find(c=>c.id===p.course).name}</p></div><button className="start-problem" onClick={()=>openProblem(p)}>Continue <ArrowRight size={15}/></button></article>)}</div></main>}
  <footer className="footer"><span className="footer-brand">mind<span>bridge</span></span><span>Teach, don't tell.</span><span>Learning is a process, not a race.</span></footer>
  <div className="mentor-widget">
   {mentorOpen&&<div className="mentor-overlay" role="presentation" onClick={event=>{if(event.target===event.currentTarget)setMentorOpen(false);}}>
    <section className="mentor-panel" role="dialog" aria-modal="true" aria-label="Mindbridge guided study room">
     <header className="mentor-panel-head">
      <img src="/images/mindbridge-mascot.svg" alt="" />
      <div className="mentor-heading-copy"><b>Your Mindbridge study room</b><small>Try it. Get a hint. Try again. Learn the idea.</small></div>
      <div className="mentor-head-status"><span className="mentor-status-dot"/> {mentorSolved?(mentorOutcome==='solution-revealed'?'SOLUTION REVIEWED':'SOLVED'):mentorStarted?'GUIDED SESSION':'READY TO HELP'}</div>
      <button type="button" className="mentor-close" onClick={()=>setMentorOpen(false)} aria-label="Close study room">×</button>
     </header>
     {!mentorStarted?<div className={'mentor-start-layout '+(mentorMode==='analyse'?'mode-analyse':'mode-solve')}>
      <div className="mentor-start-main">
       <span className="mentor-kicker">{mentorMode==='analyse'?'CHECK YOUR REASONING':'YOUR QUESTION, YOUR JOURNEY'}</span>
       <h2>{mentorMode==='analyse'?'Let’s check your solution.':'What are you stuck on?'}</h2>
       <p>{mentorMode==='analyse'?'Share the original question and your completed answer. Mindbridge will check the reasoning, highlight correct parts and identify what needs improving.':'Bring any question, code issue, calculation or concept. Your buddy will help you work through it rather than doing it for you.'}</p>
       <div className="mentor-mode-picker" role="group" aria-label="Choose tutoring mode">
        <button type="button" className={mentorMode==='solve'?'mentor-mode-card active':'mentor-mode-card'} aria-pressed={mentorMode==='solve'} onClick={()=>{setMentorMode('solve');setMentorError('');}}>
         <span className="mentor-mode-icon solve"><Compass size={19}/></span>
         <span className="mentor-mode-copy"><b>Solve the Question</b><small>Get hints, make attempts, then review the solution if needed.</small></span>
         <span className="mentor-mode-radio">{mentorMode==='solve'?'✓':''}</span>
        </button>
        <button type="button" className={mentorMode==='analyse'?'mentor-mode-card active':'mentor-mode-card'} aria-pressed={mentorMode==='analyse'} onClick={()=>{setMentorMode('analyse');setMentorError('');}}>
         <span className="mentor-mode-icon analyse"><BookOpen size={19}/></span>
         <span className="mentor-mode-copy"><b>Analyse the Answer</b><small>Submit your solution to check correctness, gaps and improvements.</small></span>
         <span className="mentor-mode-radio">{mentorMode==='analyse'?'✓':''}</span>
        </button>
       </div>
       <form className="mentor-start-form" onSubmit={event=>{event.preventDefault();startMentorSession();}}>
        <label htmlFor="mentor-subject">Choose a subject</label>
        <select id="mentor-subject" value={mentorSubject} onChange={event=>setMentorSubject(event.target.value)}>
         <option>General</option><option>Programming</option><option>Python</option><option>Java</option><option>C++</option><option>Mathematics</option><option>Physics</option><option>Chemistry</option><option>Biology</option><option>History</option><option>Geography</option><option>English</option><option>Data Structures</option><option>Algorithms</option><option>Binary Search</option>
        </select>
        <label htmlFor="mentor-question">{mentorMode==='analyse'?'Question or task to check':'Your question or problem'}</label>
        <textarea id="mentor-question" rows="4" value={mentorQuestion} onChange={event=>setMentorQuestion(event.target.value)} placeholder={mentorMode==='analyse'?'Paste the original question or task so the buddy can compare your answer against it…':'Paste the question, describe what you are trying to do, or explain the concept that is confusing you…'} />
        <label htmlFor="mentor-work">{mentorMode==='analyse'?'Your answer or solution':'What have you tried so far'} <span>{mentorMode==='analyse'?'(required)':'(optional)'}</span></label>
        <textarea id="mentor-work" rows="5" value={mentorWork} onChange={event=>setMentorWork(event.target.value)} placeholder={mentorMode==='analyse'?'Paste your completed answer, calculations, explanation or code here. Include the steps you used…':'Add your attempt, code, calculation or error message…'} />
        <p className="mentor-mode-help">{mentorMode==='analyse'?'Mindbridge will check your work, point out what is right, find the first important issue and suggest how to improve it.':'Mindbridge will give you a starting hint, then respond to each attempt. The worked solution appears after three unsuccessful attempts.'}</p>
        {mentorError&&<div className="mentor-error">{mentorError}</div>}
        <button className="mentor-send mentor-start-button" type="submit" disabled={mentorBusy||!mentorQuestion.trim()||(mentorMode==='analyse'&&!mentorWork.trim())}>{mentorBusy?(mentorMode==='analyse'?'Analysing your answer…':'Preparing your study room…'):(mentorMode==='analyse'?'Analyse my answer':'Start guided practice')} <ArrowRight size={16}/></button>
       </form>
      </div>
      <aside className="mentor-start-aside">
       <img src="/images/mindbridge-mascot.svg" alt="Mindbridge owl study buddy" />
       <h3>{mentorMode==='analyse'?'Understand your own solution.':'I’ll guide. You do the thinking.'}</h3>
       <p>{mentorMode==='analyse'?'Get a clear review of what is correct, what needs work and how to improve it.':'You’ll get a hint after each attempt. The full explanation appears after three tries if you are still stuck.'}</p>
       {mentorMode==='analyse'?<div className="mentor-analysis-checklist">
        <b>What I’ll check</b>
        <div><Check size={15}/> Correctness and accuracy</div>
        <div><Check size={15}/> Completeness of the answer</div>
        <div><Check size={15}/> Reasoning and method</div>
        <div><Check size={15}/> Code logic and edge cases</div>
        <small>You'll get a verdict and a specific next step, not just a score.</small>
       </div>:<>
        <div className="mentor-attempt-preview"><span>1</span><span>2</span><span>3</span></div>
        <small>Three attempts before the worked solution</small>
       </>}
      </aside>
     </div>:<div className="mentor-room">
      <section className="mentor-conversation">
       <div className="mentor-conversation-bar">
        <div><b>{mentorMode==='analyse'?'Let’s improve your answer':'Let’s solve it together'}</b><small>{mentorMode==='analyse'?'Solution analysis': 'Guided problem solving'} · {mentorSubject}{current?' · '+current.topic:''}</small></div>
        <button type="button" className="mentor-reset" onClick={resetMentor}>New question</button>
       </div>
       <div className="mentor-thread" ref={mentorThreadRef} aria-live="polite">
        {mentorMessages.map((item,i)=><div key={i} className={'mentor-message-row '+(item.role==='student'?'from-student':'from-mentor')}>
         {item.role!=='student'&&<img className="mentor-message-avatar" src="/images/mindbridge-mascot.svg" alt="Study buddy"/>}
         <div className={'mentor-bubble '+(item.role==='student'?'mentor-student':item.role==='solution'?'mentor-solution':'mentor-reply')}>
          {item.role==='solution'&&<b className="mentor-solution-label">WORKED SOLUTION</b>}
          <span>{item.text}</span>
          {item.analysis&&<div className="mentor-analysis-card">
           <div className={'mentor-analysis-verdict '+(item.analysis.verdict==='Correct'?'is-correct':item.analysis.verdict==='Partially correct'?'is-partial':'needs-work')}>{item.analysis.verdict||'Answer review'}</div>
           {item.analysis.strengths&&<div><b>What you got right</b><p>{item.analysis.strengths}</p></div>}
           {item.analysis.issues&&<div><b>What needs attention</b><p>{item.analysis.issues}</p></div>}
           {item.analysis.nextStep&&<div><b>Suggested improvement</b><p>{item.analysis.nextStep}</p></div>}
          </div>}
         </div>
        </div>)}
        {mentorBusy&&<div className="mentor-message-row from-mentor"><img className="mentor-message-avatar" src="/images/mindbridge-mascot.svg" alt=""/><div className="mentor-bubble mentor-reply mentor-thinking">Thinking through your attempt…</div></div>}
        {mentorError&&<div className="mentor-error">{mentorError}</div>}
        {mentorSolved&&mentorConcept&&<div className="mentor-concept-card"><b>Key idea to remember</b><p>{mentorConcept}</p></div>}
       </div>
       {mentorSolved?<div className="mentor-finished-panel">
        <div className="mentor-finished-copy">
         <b>{mentorOutcome==='solution-revealed'?'Worked solution reviewed':mentorMode==='analyse'?'Your answer was checked':'You solved it independently'}</b>
         <p>{mentorOutcome==='solution-revealed'?'You made three submissions and the tutor showed you the worked solution. This is recorded as solution review, not an independent solve.':mentorMode==='analyse'?'Your submitted answer was assessed as correct. Review the feedback above, then try another question.':'Your reasoning was marked correct before the solution was revealed. Great work.'}</p>
        </div>
        <button type="button" className="mentor-new-question" onClick={resetMentor}>Try another question <ArrowRight size={16}/></button>
       </div>:<form className="mentor-attempt-form" onSubmit={event=>{event.preventDefault();submitMentorAttempt();}}>
        <div className="mentor-attempt-label"><label htmlFor="mentor-attempt">{mentorMode==='analyse'?'Your revised answer':'Your next attempt'}</label><span>{mentorMode==='analyse'?'Answer version ':'Attempt '}{Math.min(mentorAttempts+1,3)} of 3</span></div>
        <textarea id="mentor-attempt" rows="3" value={mentorAttempt} onChange={event=>setMentorAttempt(event.target.value)} disabled={mentorBusy} placeholder={mentorMode==='analyse'?'Revise your answer here. You can replace the full answer or submit only the corrected steps…':'Show your next step, working, code change or reasoning here…'} />
        <div className="mentor-attempt-actions">
         <span>Try to explain your thinking. A partial attempt is welcome.</span>
         <button className="mentor-send" type="submit" disabled={mentorBusy||!mentorAttempt.trim()}>{mentorBusy?(mentorMode==='analyse'?'Checking answer…':'Checking…'):(mentorMode==='analyse'?'Analyse revision':'Submit attempt')} <ArrowRight size={15}/></button>
        </div>
       </form>}
      </section>
      <aside className="mentor-progress-side">
       <div className="mentor-side-question"><span className="mentor-kicker">QUESTION</span><h3>Your challenge</h3><p>{mentorQuestion}</p></div>
       <div className="mentor-progress-card">
        <span className="mentor-kicker">{mentorMode==='analyse'?'ANSWER VERSIONS':'YOUR ATTEMPTS'}</span>
        <div className="mentor-progress-number"><b>{mentorAttempts}</b><span>/ 3</span></div>
        <div className="mentor-progress-track"><i style={{width:(Math.min(mentorAttempts/3,1)*100)+'%'}}/></div>
        <div className="mentor-step-list">
         {[1,2,3].map(n=><div key={n} className={mentorAttempts>=n?'mentor-step-done':''}><span>{mentorAttempts>=n?'✓':n}</span><div><b>{mentorMode==='analyse'?(n===1?'Initial analysis':n===2?'Revised answer':mentorOutcome==='solution-revealed'?'Solution review':'Final revision'):(n===1?'First attempt':n===2?'Second attempt':mentorOutcome==='solution-revealed'?'Solution review':'Final attempt')}</b><small>{mentorMode==='analyse'?(n<3?'Your answer is checked and guided for revision':mentorOutcome==='solution-revealed'?'Worked answer shown for comparison':'Your final revision is reviewed'):(n<3?'A hint follows your attempt':mentorOutcome==='solution-revealed'?'Tutor solution revealed; not marked as independently solved':'The worked explanation follows if you are still stuck')}</small></div></div>)}
        </div>
       </div>
       <div className="mentor-side-note"><img src="/images/mindbridge-mascot.svg" alt=""/><div><b>Remember</b><p>Wrong turns are useful. Each hint will help you decide what to try next.</p></div></div>
      </aside>
     </div>}
    </section>
   </div>}
   <button className={'mentor-launcher '+(mentorOpen?'mentor-launcher-open':'')} type="button" onClick={()=>setMentorOpen(open=>!open)} aria-label={mentorOpen?'Close study room':'Ask your questions here'}>
    <img src="/images/mindbridge-mascot.svg" alt="" />
    <span className="mentor-callout">{mentorOpen?'Close helper':'Ask your queries here!'}</span>
   </button>
  </div>
 </div>
}
createRoot(document.getElementById('root')).render(<App/>);
