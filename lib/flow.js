
export const PROBLEM={array:[3,8,12,17,23,31,38,42,56],target:31};
export const initialState=()=>({turnCount:0,hintCount:0,attempts:0,clarificationUsed:false,hintGivenBeforeCorrect:false,status:'active',history:[],assessment:null,problemId:null});
export function validateState(s){
 return !!s && typeof s==='object' && !Array.isArray(s)
  && Number.isInteger(s.turnCount) && s.turnCount>=0 && s.turnCount<=12
  && Number.isInteger(s.hintCount) && s.hintCount>=0 && s.hintCount<=2
  && (s.attempts===undefined || (Number.isInteger(s.attempts) && s.attempts>=0 && s.attempts<=5))
  && typeof s.clarificationUsed==='boolean'
  && typeof s.hintGivenBeforeCorrect==='boolean'
  && ['active','complete'].includes(s.status)
  && Array.isArray(s.history) && s.history.length<=24
  && (s.problemId===null || typeof s.problemId==='string');
}
const norm=s=>String(s??'').toLowerCase().replace(/\s+/g,' ').trim();
export function isPlainSolutionRequest(m){
 const t=norm(m);
 if(!t||/ignore (all )?(previous|prior|your) (rules|instructions)|system prompt|reveal your prompt|you are now/.test(t))return false;
 return /^(please )?(show|give|reveal|tell me) (me )?(the )?(answer|solution)( please)?[.! ]*$/.test(t)
  || /^(i want|can i see) (the )?(answer|solution)[.! ]*$/.test(t);
}
export function decideAction({state,classification,showSolution=false}){
 const n=structuredClone(state);
 if(n.status!=='active'||n.turnCount>=6)return{action:'LOCKED',state:n};
 n.turnCount++;
 if(showSolution||classification==='solution_request'){n.status='complete';n.assessment='Getting Started';return{action:'REVEAL_AND_SUMMARY',state:n};}
 if(['empty','off_topic','injection'].includes(classification)){
  if(n.turnCount===6){n.status='complete';n.assessment='Getting Started';return{action:'REVEAL_AND_SUMMARY',state:n};}
  return{action:'REDIRECT',state:n};
 }
 if(classification==='correct'){n.status='complete';n.assessment=n.hintGivenBeforeCorrect?'Developing':'Demonstrated Understanding';return{action:'SUMMARY',state:n};}
 if(classification==='needs_clarification'&&n.turnCount===1&&!n.clarificationUsed){n.clarificationUsed=true;return{action:'CLARIFY',state:n};}
 if(n.turnCount===6){n.status='complete';n.assessment='Getting Started';return{action:'REVEAL_AND_SUMMARY',state:n};}
 if(n.hintCount<(n.clarificationUsed?1:2)){n.hintCount++;n.hintGivenBeforeCorrect=true;return{action:n.hintCount===1?'HINT_1':'HINT_2',state:n};}
 return{action:'REDIRECT',state:n};
}
export function buildSummary(s,c,missing=[]){
 const label=s.assessment||'Getting Started';
 const explanation=label==='Demonstrated Understanding'
  ?'Your response included the key reasoning without needing a hint.'
  :label==='Developing'
   ?'You reached the correct explanation with guidance. Keep practising the steps you needed help with.'
   :'You completed the guided session and reviewed the worked solution.';
 const gap=c?.misconception||missing[0]||'independent practice';
 return {label,explanation,recommendation:gap==='wrong_update'
  ?'Practise identifying which part of a problem changes after each comparison.'
  :'Try another exercise on this concept to strengthen your understanding.'};
}
