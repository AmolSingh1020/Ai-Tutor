import React, { useMemo, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { ArrowLeft, ArrowRight, BookOpen, BrainCircuit, Check, ChevronRight, Code2, Compass, Lightbulb, Play, RotateCcw, Search, Sparkles, Target, Trophy } from 'lucide-react';
import './styles.css';
import { problems } from './data/problems.js';

const courses = [
  { id:'python', name:'Python', group:'Programming', level:'Beginner', lessons:100, icon:'🐍', description:'Variables, conditions and loops', topics:['Variables & data types','Loops'], color:'lavender' },
  { id:'math', name:'Mathematics', group:'School subjects', level:'Beginner', lessons:1, icon:'∑', description:'Algebra and mathematical reasoning', topics:['Linear equations'], color:'mint' },
  { id:'physics', name:'Physics', group:'Science', level:'Beginner', lessons:1, icon:'⚛', description:'Understand motion and forces', topics:['Motion'], color:'blue' },
  { id:'chemistry', name:'Chemistry', group:'Science', level:'Beginner', lessons:1, icon:'🧪', description:'Explore atoms and chemical reactions', topics:['Chemical equations'], color:'peach' },
  { id:'biology', name:'Biology', group:'Science', level:'Beginner', lessons:1, icon:'🌱', description:'Discover how living systems work', topics:['Photosynthesis'], color:'mint' },
  { id:'history', name:'History', group:'Social Sciences', level:'Beginner', lessons:1, icon:'🏛', description:'Understand events and their causes', topics:['World history'], color:'peach' },
  { id:'geography', name:'Geography', group:'Social Sciences', level:'Beginner', lessons:1, icon:'🌍', description:'Learn about Earth and its systems', topics:['Water cycle'], color:'blue' },
  { id:'english', name:'English', group:'Languages', level:'Beginner', lessons:1, icon:'Aa', description:'Strengthen grammar and comprehension', topics:['Sentence structure'], color:'lavender' },
  { id:'java', name:'Java', group:'Programming', level:'Beginner', lessons:1, icon:'☕', description:'Build logic with Java fundamentals', topics:['Conditions'], color:'peach' },
  { id:'cpp', name:'C++', group:'Programming', level:'Beginner', lessons:1, icon:'⚙️', description:'Understand arrays and core syntax', topics:['Arrays'], color:'blue' },
  { id:'dsa', name:'Data Structures', group:'Computer Science', level:'Beginner', lessons:1, icon:'🧩', description:'Learn how data is organised', topics:['Stacks'], color:'peach' },
  { id:'algo', name:'Algorithms', group:'Computer Science', level:'Beginner', lessons:1, icon:'⌘', description:'Solve problems step by step', topics:['Binary Search'], color:'lavender' }
];

function App(){
 const [screen,setScreen]=useState('home');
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
 const [mentorQuestion,setMentorQuestion]=useState('');
 const [mentorWork,setMentorWork]=useState('');
 const [mentorSubject,setMentorSubject]=useState('General');
 const [mentorBusy,setMentorBusy]=useState(false);
 const [mentorToken,setMentorToken]=useState(null);
 const [mentorMessages,setMentorMessages]=useState([]);
 const [mentorError,setMentorError]=useState('');
 const topicOptions=useMemo(()=>selectedCourse==='all'?[]:[...new Set(problems.filter(p=>p.course===selectedCourse).map(p=>p.topic))],[selectedCourse]);
 const filtered=useMemo(()=>problems.filter(p=>(selectedCourse==='all'||p.course===selectedCourse)&&(selectedTopic==='all'||p.topic===selectedTopic)&&(!query||[p.title,p.topic,p.prompt,p.learningObjective].join(' ').toLowerCase().includes(query.toLowerCase()))),[selectedCourse,selectedTopic,query]);
 const current=problems.find(p=>p.id===activeProblem);
 const completedCount=done.length;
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
 async function sendMentorMessage(){
  const question=mentorQuestion.trim();
  if(!question||mentorBusy)return;
  const work=mentorWork.trim();
  const visibleText=work?question+'\\n\\nWhat I tried / code / error:\\n'+work:question;
  setMentorMessages(items=>[...items,{role:'student',text:visibleText}]);
  setMentorQuestion('');
  setMentorWork('');
  setMentorError('');
  setMentorBusy(true);
  try{
   const res=await fetch('/api/mentor',{
    method:'POST',
    headers:{'Content-Type':'application/json'},
    body:JSON.stringify({
     subject:mentorSubject,
     topic:current?current.topic+' — '+current.title:'',
     question,
     work,
     sessionToken:mentorToken
    })
   });
   const raw=await res.text();
   let data={};
   try{data=raw?JSON.parse(raw):{};}catch{}
   if(!res.ok)throw new Error(data.error||'Study buddy returned HTTP '+res.status+'. Please try again.');
   if(!data.message)throw new Error('The study buddy returned an empty reply. Please try again.');
   setMentorToken(data.sessionToken||null);
   setMentorMessages(items=>[...items,{role:'mentor',text:data.message}]);
  }catch(error){
   setMentorError(error.message||'Could not connect to the study buddy. Please try again.');
  }finally{
   setMentorBusy(false);
  }
 }
 function resetMentor(){
  setMentorMessages([]);
  setMentorToken(null);
  setMentorError('');
  setMentorQuestion('');
  setMentorWork('');
 }
 function finish(){if(!done.includes(current.id))setDone(d=>[...d,current.id]);setScreen('library');setActiveProblem(null);}
 return <div className="app-shell">
  <header className="topbar"><button className="brand" onClick={()=>setScreen('home')}><span className="brand-mark"><BrainCircuit size={21}/></span><span>mind<span className="brand-accent">bridge</span></span></button><nav><button className={screen==='home'?'nav-active':''} onClick={()=>setScreen('home')}>Home</button><button className={screen==='library'?'nav-active':''} onClick={()=>setScreen('library')}>Explore learning</button><button onClick={()=>setScreen('progress')}>My progress</button></nav><div className="profile-chip"><span className="profile-dot">L</span><span>My learning</span></div></header>
  {screen==='home'&&<main className="page home-page">
   <section className="hero"><div className="hero-copy"><span className="eyebrow"><Sparkles size={14}/> LEARN BY THINKING, NOT MEMORISING</span><h1>Make mistakes.<br/><span>Make progress.</span></h1><p>Learn programming and school subjects like mathematics, science, history and English through 120 topic-focused practice problems. Try first, get AI guidance when you are stuck, and understand why a solution works.</p><div className="hero-actions"><button className="primary-button" onClick={()=>setScreen('library')}>Explore subjects <ArrowRight size={17}/></button><button className="secondary-button" onClick={()=>setScreen('progress')}>View my progress</button></div><div className="trust-row"><span><Check size={14}/> Beginner friendly</span><span><Check size={14}/> Learn at your pace</span><span><Check size={14}/> Mistakes are welcome</span></div></div><div className="hero-panel"><div className="panel-top"><span className="panel-icon"><Target size={18}/></span><span>YOUR LEARNING LOOP</span><span className="live-pill">PRACTISE</span></div><div className="hero-illustration"><img src="/images/learning-illustration.svg" alt="A book, laptop, globe, atom, plant and light bulb representing different subjects" /><div><b>Curiosity has no subject limits.</b><span>Explore code, maths, science, languages and more.</span></div></div><div className="loop-step"><span>01</span><div><b>Try a real problem</b><small>Start with what you know</small></div><Check size={16}/></div><div className="loop-line"/><div className="loop-step"><span>02</span><div><b>Get a useful hint</b><small>Understand your mistake</small></div><Lightbulb size={16}/></div><div className="loop-line"/><div className="loop-step"><span>03</span><div><b>Build understanding</b><small>Explain the idea in your own words</small></div><Trophy size={16}/></div><div className="panel-footer"><BrainCircuit size={17}/> Teach, don't tell.</div></div></section>
   <section className="section-block"><div className="section-head"><div><span className="section-kicker">CHOOSE YOUR STARTING POINT</span><h2>What would you like to learn?</h2><p>Pick a subject. You can change it whenever you like.</p></div><button className="plain-link" onClick={()=>setScreen('library')}>See all subjects <ArrowRight size={15}/></button></div><div className="course-grid">{courses.slice(0,3).map(c=><button className="course-card" key={c.id} onClick={()=>{setSelectedCourse(c.id);setSelectedTopic('all');setScreen('library')}}><span className={'course-icon '+c.color}>{c.icon}</span><span className="course-group">{c.group}</span><b>{c.name}</b><small>{c.description}</small><span className="course-bottom">{c.lessons} practice problems <ChevronRight size={15}/></span></button>)}</div><div className="extra-subjects">{courses.slice(3).map(c=><button key={c.id} onClick={()=>{setSelectedCourse(c.id);setScreen('library')}}><span>{c.icon}</span><b>{c.name}</b><small>{c.description}</small><ChevronRight size={16}/></button>)}</div></section>
   <section className="how-strip"><div><span className="section-kicker">A DIFFERENT WAY TO LEARN</span><h2>Your mistakes are part of the lesson.</h2><p>Mindbridge is designed to help you reason through a problem, not just copy an answer.</p></div><div className="how-points"><div><span>1</span><p><b>Attempt it yourself</b><small>Every lesson starts with a clear challenge.</small></p></div><div><span>2</span><p><b>Get guidance</b><small>Use progressive hints when you need them.</small></p></div><div><span>3</span><p><b>Understand the idea</b><small>Finish with a worked explanation and concept recap.</small></p></div></div></section>
  </main>}
  {screen==='library'&&<main className="page library-page"><button className="back-link" onClick={()=>setScreen('home')}><ArrowLeft size={15}/> Home</button><div className="library-heading"><div><span className="section-kicker">YOUR LEARNING LIBRARY</span><h1>Explore and practise.</h1><p>Choose a subject, filter by topic and work through ten exercises at three difficulty levels.</p></div><div className="stat-pill"><BookOpen size={16}/><b>{problems.length}</b> practice problems</div></div><div className="filter-row"><button className={selectedCourse==='all'?'filter-active':''} onClick={()=>{setSelectedCourse('all');setSelectedTopic('all')}}>All subjects</button>{courses.map(c=><button key={c.id} className={selectedCourse===c.id?'filter-active':''} onClick={()=>{setSelectedCourse(c.id);setSelectedTopic('all')}}>{c.name}</button>)}<label className="search-box"><Search size={15}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search problems"/></label></div>{selectedCourse!=='all'&&<div className="topic-filter"><span>Filter by topic</span><button className={selectedTopic==='all'?'topic-active':''} onClick={()=>setSelectedTopic('all')}>All topics</button>{topicOptions.map(topic=><button key={topic} className={selectedTopic===topic?'topic-active':''} onClick={()=>setSelectedTopic(topic)}>{topic}</button>)}</div>}<div className="problem-count">{filtered.length} exercises shown · {selectedCourse==='all'?'12 subjects':courses.find(c=>c.id===selectedCourse)?.name}</div><div className="problem-list">{filtered.map((p,i)=>{const c=courses.find(x=>x.id===p.course);return <article className="problem-card" key={p.id}><div className={'problem-icon '+c.color}>{c.icon}</div><div className="problem-info"><div className="problem-meta"><span>{c.name}</span><i>·</i><span>Topic: {p.topic}</span></div><h3>{p.title}</h3><p>{p.prompt}</p><div className="problem-tags"><span>{p.difficulty}</span><span>{p.time}</span>{done.includes(p.id)&&<span className="completed-tag"><Check size={12}/> Completed</span>}</div></div><button className="start-problem" onClick={()=>openProblem(p)}>{done.includes(p.id)?'Practise again':'Start problem'} <ArrowRight size={15}/></button></article>})}{filtered.length===0&&<div className="empty-state">No problems match that search. Try another subject or keyword.</div>}</div></main>}
  {screen==='lesson'&&current&&<main className="page lesson-page"><button className="back-link" onClick={()=>setScreen('library')}><ArrowLeft size={15}/> Back to problems</button><div className="lesson-topline"><span className="section-kicker">{courses.find(c=>c.id===current.course).name.toUpperCase()} · {current.topic.toUpperCase()}</span><span className="difficulty-pill">{current.difficulty} · {current.time}</span></div><h1>{current.title}</h1><p className="lesson-intro">Take your time. Show what you think, even if you're unsure. Your first attempt does not need to be perfect.</p><div className="focus-banner"><span>TOPIC FOCUS</span><b>{current.topic}</b><p>{current.learningObjective}</p></div><div className="lesson-columns"><section className="challenge-card"><div className="card-heading"><div><span className="card-kicker">THE CHALLENGE</span><h2>Try it yourself first</h2></div><span className="target-pill"><Target size={14}/> Your attempt</span></div><p className="challenge-prompt">{current.prompt}</p>{current.starter&&<><span className="card-kicker given-label">USEFUL INFORMATION</span><pre className="starter-code">{current.starter}</pre></>}<label className="answer-label" htmlFor="answer">Your thinking / answer</label><textarea id="answer" value={response} onChange={e=>{setResponse(e.target.value);setFeedback('')}} placeholder="Write your answer or explain how you would solve it..."/><div className="lesson-actions"><button className="primary-button" onClick={checkAnswer} disabled={busy||problemSolved}>{busy?'Asking your tutor...':problemSolved?'Answer accepted':'Check my attempt'} <ArrowRight size={16}/></button><button className="secondary-button" onClick={requestHint} disabled={busy||hintLevel>=2||problemSolved}><Lightbulb size={15}/> {hintLevel===0?'Get a hint':hintLevel===1?'Get another hint':'Hints used'}</button></div>{feedback&&<div className={'tutor-feedback '+feedbackKind}><BrainCircuit size={18}/><p><b>Your learning guide</b><span>{feedback}</span></p></div>}{hintMessages.map((hint,i)=><div className="hint-box" key={i}><Lightbulb size={17}/><div><b>Hint {i+1} of 2</b><p>{hint}</p></div></div>)}<button className="solution-toggle" onClick={requestSolution} disabled={busy}>{showSolution?'Hide worked solution':'I want to review the worked solution'}</button>{showSolution&&solutionData&&<div className="solution-box"><b>Worked solution</b><pre>{solutionData.solution}</pre><p>{solutionData.concept}</p></div>}<button className="complete-button" onClick={finish}><Check size={16}/> Mark lesson reviewed</button></section><aside className="guide-card"><div className="guide-icon"><BrainCircuit size={22}/></div><span className="card-kicker">HOW TO LEARN HERE</span><h2>It's okay to get stuck.</h2><p>Don't rush to the solution. Use these steps to make the most of the challenge.</p><ol><li><b>Make an attempt</b><span>Write what you know, even if it is incomplete.</span></li><li><b>Ask for a hint</b><span>Hints reveal one useful next step at a time.</span></li><li><b>Review the idea</b><span>Understand the reasoning, not just the final answer.</span></li></ol><div className="guide-note"><Lightbulb size={16}/> A wrong answer is useful information. It shows what to work on next.</div></aside></div></main>}
  {screen==='progress'&&<main className="page progress-page"><span className="section-kicker">YOUR LEARNING JOURNEY</span><h1>Every attempt counts.</h1><p className="lesson-intro">Your progress is saved during this session on this device.</p><div className="progress-overview"><div><span className="progress-number">{completedCount}</span><b>Problems reviewed</b><small>out of {problems.length} across 12 subjects</small></div><div><span className="progress-number">{Math.round(completedCount/problems.length*100)}%</span><b>Library progress</b><small>Keep practising one concept at a time</small></div></div><h2>Continue learning</h2><div className="problem-list">{problems.filter(p=>!done.includes(p.id)).slice(0,3).map(p=><article className="problem-card" key={p.id}><div className="problem-icon lavender"><Code2 size={20}/></div><div className="problem-info"><h3>{p.title}</h3><p>{p.topic} · {courses.find(c=>c.id===p.course).name}</p></div><button className="start-problem" onClick={()=>openProblem(p)}>Continue <ArrowRight size={15}/></button></article>)}</div></main>}
  <footer className="footer"><span className="footer-brand">mind<span>bridge</span></span><span>Teach, don't tell.</span><span>Learning is a process, not a race.</span></footer>
  <div className="mentor-widget">
   {mentorOpen&&<section className="mentor-panel" role="dialog" aria-label="Mindbridge study buddy">
    <div className="mentor-panel-head">
     <img src="/images/mindbridge-mascot.svg" alt="" />
     <div><b>Your Mindbridge buddy</b><small>Hints, not complete answers</small></div>
     <button type="button" className="mentor-close" onClick={()=>setMentorOpen(false)} aria-label="Close study buddy">×</button>
    </div>
    <div className="mentor-intro">Bring me a question you're stuck on, your code, or an error message. I'll help you find the next step without doing the work for you.</div>
    <div className="mentor-thread" aria-live="polite">
     {mentorMessages.length===0&&<div className="mentor-bubble mentor-reply">Hi! What are you finding tricky today? Choose a subject, describe the issue, and tell me what you've tried.</div>}
     {mentorMessages.map((item,i)=><div key={i} className={'mentor-bubble '+(item.role==='student'?'mentor-student':'mentor-reply')}>{item.text}</div>)}
     {mentorBusy&&<div className="mentor-bubble mentor-reply mentor-thinking">Thinking of a helpful hint…</div>}
     {mentorError&&<div className="mentor-error">{mentorError}</div>}
    </div>
    <form className="mentor-compose" onSubmit={event=>{event.preventDefault();sendMentorMessage();}}>
     <label htmlFor="mentor-subject">Subject</label>
     <select id="mentor-subject" value={mentorSubject} onChange={event=>setMentorSubject(event.target.value)}>
      <option>General</option><option>Programming</option><option>Python</option><option>Java</option><option>C++</option><option>Mathematics</option><option>Physics</option><option>Chemistry</option><option>Biology</option><option>History</option><option>Geography</option><option>English</option><option>Data Structures</option><option>Algorithms</option>
     </select>
     <label htmlFor="mentor-question">What's confusing you?</label>
     <textarea id="mentor-question" rows="3" value={mentorQuestion} onChange={event=>setMentorQuestion(event.target.value)} placeholder="Paste your own question, describe the issue, or tell me what isn't making sense…" />
     <details className="mentor-extra"><summary>Add your attempt, code or error (optional)</summary><textarea rows="3" value={mentorWork} onChange={event=>setMentorWork(event.target.value)} placeholder="What have you tried? Paste the relevant code, working or error message…" /></details>
     <button className="mentor-send" type="submit" disabled={mentorBusy||!mentorQuestion.trim()}>{mentorBusy?'Finding a hint…':'Help me think it through'} <ArrowRight size={15}/></button>
     <div className="mentor-compose-foot"><span>I'll guide you; I won't give away the whole answer.</span><button type="button" onClick={resetMentor}>New chat</button></div>
    </form>
   </section>}
   <button className={'mentor-launcher '+(mentorOpen?'mentor-launcher-open':'')} type="button" onClick={()=>setMentorOpen(open=>!open)} aria-label={mentorOpen?'Close study buddy':'Ask your questions here'}>
    <img src="/images/mindbridge-mascot.svg" alt="" />
    <span className="mentor-callout">{mentorOpen?'Close helper':'Ask your queries here!'}</span>
   </button>
  </div>
 </div>
}
createRoot(document.getElementById('root')).render(<App/>);
