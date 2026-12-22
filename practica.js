function initTraining(){
  const picker=document.getElementById('trainingMode');
  picker.onchange=()=>{
    state.training=picker.value;
    if(state.training==='exam')state.endCondition='questions';
    syncLearningControls();savePreferences();
  };
  document.getElementById('forgetTraining').onclick=()=>{
    if(confirm('¿Borrar el refuerzo del nombre actual en este navegador?')){
      localStorage.removeItem(trainingKey(refs.player1Input.value));
      state.weakTopics={};
    }
  };
}
function syncTraining(){
  const picker=document.getElementById('trainingMode');if(!picker)return;
  picker.querySelector('[value=smart]').disabled=state.mode!=='single';
  picker.value=state.training==='smart'&&state.mode!=='single'?'normal':state.training||'normal';
  const exam=picker.value==='exam',smart=picker.value==='smart';
  const end=document.getElementById('endConditionSelect');
  for(const opt of end.options)opt.disabled=exam&&!['questions','time'].includes(opt.value);
  if(exam&&['unlimited','correct'].includes(state.endCondition))state.endCondition='questions';
  document.getElementById('trainingNote').textContent=exam?'Un intento por pregunta. Sin ayudas, saltos ni eventos. Si no encontramos otra pregunta distinta, la ronda termina.':smart?'Entrenamiento individual: refuerza lo que más fallas. Usa siempre el mismo nombre en este navegador.':'';
  document.getElementById('forgetTraining').hidden=!smart;
}
function trainingKey(name){return 'dojo.refuerzo.1:'+safeName(name,'Ninja').toLowerCase();}
function beginTraining(){
  state.examActive=state.training==='exam'&&!state.reviewPractice?.length;
  state.smartActive=state.training==='smart'&&state.mode==='single'&&!state.reviewPractice?.length;
  state.examEndedEarly=false;
  state.retryQueue=[];
  state.weakTopics={};
  if(state.smartActive)try{
    const saved=JSON.parse(localStorage.getItem(trainingKey(state.players[0].name))||'{}');
    if(saved&&typeof saved==='object'&&!Array.isArray(saved))state.weakTopics=saved;
  }catch{}
  for(const player of state.players)player.examSeen=new Set();
}
function learnAttempt(player,op,correct){
  if(!state.smartActive)return;
  const topic=NinjaLearning.topic(op),old=Number(state.weakTopics[topic])||0;
  if(correct&&op.missed)return;
  if(!correct&&!op.missed){
    if(!op.problem)state.retryQueue.push({due:(player.questionIndex||0)+3,op:clonePlain(op)});
    op.missed=true;
  }
  state.weakTopics[topic]=Math.max(0,Math.min(8,old+(correct?-1:2)));
  try{localStorage.setItem(trainingKey(player.name),JSON.stringify(state.weakTopics));}catch{}
}
function trainingQuestion(make,player,previous){
  if(state.examActive){
    for(let i=0;i<80;i++){
      const op=make(),key=examKey(op);
      if(!player.examSeen.has(key)){player.examSeen.add(key);return op;}
    }
    return null;
  }
  if(state.smartActive&&state.retryQueue[0]?.due<=player.questionIndex){
    const {op}=state.retryQueue.shift();
    if(op.signature!==previous?.signature)return decorateOperation({...op,hintStage:0,solutionRevealed:false});
  }
  const op=make();
  if(!state.smartActive||Math.random()<.25)return op;
  const priority=q=>(Number(state.weakTopics[NinjaLearning.topic(q)])||0)-(previous?.signature===q.signature?10:0);
  let best=op;
  for(let i=0;i<5;i++){const candidate=make();if(priority(candidate)>priority(best))best=candidate;}
  return best;
}
function examKey(op){
  return op.problem?.text||op.expression||String(op.signature||op.html).replace(/:nivel\d+$/,'');
}
// Reconstruct the same sequence after a reconnect, without sending the answers.
let examDeck;
function examOnlineQuestion(index){
  const seed=state.online?.seed;
  if(!examDeck||examDeck.seed!==seed||examDeck.settings!==state.operationSettings)
    examDeck={seed,settings:state.operationSettings,items:[],seen:new Set()};
  if(!Number.isInteger(index)||index<0||index>1000)return null;
  while(examDeck.items.length<=index){
    const position=examDeck.items.length;
    let next=null;
    for(let attempt=0;attempt<80;attempt++){
      const candidate=rawOnlineOperation(position+attempt*1009,position);
      const key=examKey(candidate);
      if(!examDeck.seen.has(key)){examDeck.seen.add(key);next=candidate;break;}
    }
    if(!next)return null;
    examDeck.items.push(next);
  }
  return clonePlain(examDeck.items[index]);
}
function divisionModel({a,b}){
  if(!Number.isSafeInteger(a)||!Number.isSafeInteger(b)||a<0||b<=0)return null;
  let remainder=0,quotient='',history=[];
  const steps=[{note:'Empezamos por la izquierda. Buscamos cuántas veces cabe el divisor.',history:[],quotient:''}];
  for(const [index,digit] of [...String(a)].entries()){
    const current=remainder*10+Number(digit),q=Math.floor(current/b);
    remainder=current-q*b;
    if(q||quotient||index===String(a).length-1)quotient+=q;
    history.push({current,product:q*b,remainder,index});
    steps.push({quotient,history:history.slice(),revealsAnswer:index===String(a).length-1&&!remainder,
      note:(index?'Bajamos el '+digit+'. ':'')+b+' cabe '+q+' veces en '+current+'. Restamos '+current+' − '+q*b+' = '+remainder+'.'});
  }
  if(remainder)return null;
  steps.push({quotient,history,final:true,note:'Comprobamos: '+quotient+' × '+b+' = '+a+'. Resto 0.'});
  return {a,b,steps,kind:'div'};
}
function divisionHtml(data,index){
  const step=data.steps[index],width=String(data.a).length;
  const rows=step.history.map(h=>'<div style="padding-right:'+(width-h.index-1)+'ch"><div>'+h.current+'</div><div>−'+h.product+'</div><b style="border-top:1px solid">'+h.remainder+'</b></div>').join('');
  return '<section class="column-support"><strong>Paso '+(index+1)+' de '+data.steps.length+'</strong><div class="division-box"><div>'+data.a+rows+'</div><div><div>'+data.b+'</div><b>'+step.quotient+'</b></div></div><p class="column-note">'+step.note+'</p></section>';
}
