(function(root){
  const signs={add:'+',sub:'−',mul:'×',div:'÷'};
  const examples=[
    ['La biblioteca recibe {a} libros de cuentos y {b} de aventuras. Después presta {c} libros.','¿Cuántos libros recibió en total?','add','¿Cuántos de esos libros quedan?','sub','libros'],
    ['En el huerto hay {a} filas con {b} plantas en cada una. Hoy plantamos {c} más.','¿Cuántas plantas había al principio?','mul','¿Cuántas hay ahora?','add','plantas'],
    ['Repartimos {a} cromos por igual entre {b} amigos. Cada uno consigue después {c} cromos más.','¿Cuántos recibió cada amigo?','div','¿Cuántos tiene ahora cada uno?','add','cromos'],
    ['En una carrera participan {a} personas y se retiran {b}. En la segunda etapa se incorporan {c} más.','¿Cuántas terminaron la primera etapa?','sub','¿Cuántas empiezan la segunda?','add','personas'],
    ['La tienda recibe {a} paquetes con {b} cuadernos cada uno y vende {c} cuadernos.','¿Cuántos cuadernos recibió?','mul','¿Cuántos le quedan de ese pedido?','sub','cuadernos'],
    ['En el teatro hay {a} filas de {b} butacas. Se reserva el mismo número de plazas para cada uno de los {c} colegios.','¿Cuántas plazas hay?','mul','Si se reservan todas, ¿cuántas tendrá cada colegio?','div','plazas']
  ].map(([story,q,op,q2,op2,unit])=>({story,q,op,q2,op2,unit}));
  function clean(t){
    if(!t||!Object.hasOwn(signs,t.op)||t.q2&&!Object.hasOwn(signs,t.op2))return null;
    const out={op:t.op,op2:t.q2?t.op2:'add'};
    for(const key of ['story','q','q2','unit']){
      const value=String(t[key]||'').trim();
      if(value.length>({story:210,q:95,q2:95,unit:24})[key]||/[<>]/.test(value))return null;
      out[key]=value;
    }
    const text=out.story+' '+out.q;
    if(!out.story||!out.q||!text.includes('{a}')||!text.includes('{b}')||/[{}]/.test((text+out.q2).replace(/\{[ab]\}/g,'').replace(out.q2?/\{c\}/g:/$/,''))||out.q2&&!(out.story+out.q2).includes('{c}'))return null;
    return out;
  }
  function calculate(a,op,b){return {add:a+b,sub:a-b,mul:a*b,div:a/b}[op];}
  function build(t,index,seed,digits){
    const random=NinjaWorksheets.random((Number(seed)+index*9973)>>>0);
    const pick=max=>1+Math.floor(random()*max),max=10**digits-1;
    let a=pick(max),b=pick(max);
    if(t.op==='div')a*=b;
    if(t.op==='sub'&&a<b)[a,b]=[b,a];
    const first=calculate(a,t.op,b);
    let c=pick(max);
    if(t.op2==='sub')c=Math.min(first,c);
    if(t.op2==='div'&&first){
      const divisors=Array.from({length:Math.min(max,first)},(_,i)=>i+1).filter(n=>first%n===0);
      c=divisors[pick(divisors.length)-1];
    }
    const fill=s=>s.replace(/\{([abc])\}/g,(_,k)=>({a,b,c})[k]);
    function part(second){
      const x=second?first:a,y=second?c:b,op=second?t.op2:t.op,answer=calculate(x,op,y);
      const text=fill(t.story+' '+(t.q2?(second?'b) ':'a) '):'')+(second?t.q2:t.q));
      const steps=[fill(t.q)],calculations=[a+' '+signs[t.op]+' '+b+' = '+first];
      if(second){steps.push(fill(t.q2));calculations.push(x+' '+signs[op]+' '+y+' = '+answer);}
      return {kind:'problem',answer,answerExact:String(answer),signature:'taller:'+text,problem:{family:'taller',templateId:'taller-'+t.op,category:op,categories:[op],text,compactText:text,steps,calculations,unit:t.unit,question:fill(second?t.q2:t.q)}};
    }
    const op=part(false);if(t.q2)op.followUp=part(true);return op;
  }
  const engine=root.NinjaProblems,old={...engine};
  const special=k=>['apartados','propios'].includes(k);
  engine.normalize=(s={})=>{
    const cfg=old.normalize(s);
    if(special(s._family))cfg._family=s._family;
    cfg._storyDigits=[1,2,3].includes(Number(s._storyDigits))?Number(s._storyDigits):1;
    cfg._story=clean(s._story)||examples[0];
    return cfg;
  };
  engine.compatible=(s={},options)=>special(s._family)?(s._family==='propios'?[engine.normalize(s)._story]:examples).map(t=>({...t,categories:t.q2?[t.op,t.op2]:[t.op]})):old.compatible(s,options);
  engine.generate=(s,index,seed,options)=>{
    if(!special(s._family))return old.generate(s,index,seed,options);
    const cfg=engine.normalize(s),t=cfg._family==='propios'?cfg._story:examples[(index+(Number(seed)>>>0))%examples.length];
    return build(t,index,seed,cfg._storyDigits);
  };
  root.Taller={examples,clean,build,special};
})(globalThis);

function initWorkshop(){
  const family=document.querySelector('[data-problem-extra="_family"]');
  family.add(new Option('Un enunciado, dos preguntas','apartados'));
  family.add(new Option('Mis problemas','propios'));
  const box=document.createElement('div');
  box.dataset.problemFamilies='apartados propios';box.className='workshop';
  box.innerHTML='<label>Datos de hasta <select data-problem-extra="_storyDigits"><option value="1">1 cifra</option><option value="2">2 cifras</option><option value="3">3 cifras</option></select></label><p>En los repartos, el total se calcula para que la división sea exacta. Cada apartado cuenta como una pregunta.</p><div data-problem-families="propios"><label>Plantilla activa <select id="storyPick"></select></label> <button type="button" class="btn-mini" id="editStory">Editar o crear</button><p id="storySample"></p></div>';
  family.closest('label').after(box);
  const dialog=document.createElement('dialog');dialog.className='learning-dialog workshop';dialog.id='storyEditor';
  const options='<option value="add">Sumar</option><option value="sub">Restar</option><option value="mul">Multiplicar</option><option value="div">Dividir</option>';
  dialog.innerHTML='<h3>Mis problemas</h3><p>Usa {a} y {b} en el enunciado. Si añades una segunda pregunta, incluye {c} en el enunciado o en esa pregunta. No incluyas datos personales: al jugar en línea se comparte la plantilla activa.</p><form><label>Enunciado<textarea name="story" maxlength="210" required></textarea></label><label>Primera pregunta<input name="q" maxlength="95" required></label><label>Operación de {a} con {b}<select name="op">'+options+'</select></label><label>Segunda pregunta (opcional)<input name="q2" maxlength="95"></label><label>Operación del primer resultado con {c}<select name="op2">'+options+'</select></label><label>Unidad de respuesta<input name="unit" maxlength="24"></label><p id="storyPreview" role="status"></p><div class="learning-actions"><button class="btn-mini" type="submit">Guardar y usar</button><button type="button" class="btn-mini" id="storyCopy">Guardar copia</button><button type="button" class="btn-mini" id="storyDelete">Eliminar</button><button type="button" class="btn-mini" id="storyCancel">Cancelar</button></div></form>';
  document.body.append(dialog);
  const form=dialog.querySelector('form'),pick=box.querySelector('#storyPick'),key='dojo.stories.v1';
  let list=[];
  try{list=JSON.parse(localStorage.getItem(key)||'[]').map(Taller.clean).filter(Boolean);}catch{}
  const match=()=>list.findIndex(t=>JSON.stringify(t)===JSON.stringify(Taller.clean(state.problemSettings._story)));
  const refresh=()=>{
    pick.replaceChildren(new Option('Ejemplo o plantilla actual','-1'));
    list.forEach((t,i)=>pick.add(new Option((i+1)+'. '+t.story.slice(0,55),i)));
    pick.value=String(match());box.querySelector('#storySample').textContent=state.problemSettings._story?.story||'';
  };
  box.refresh=refresh;
  const choose=t=>{state.problemSettings._story=t;refresh();syncProblemControls();savePreferences();};
  pick.onchange=()=>choose(list[Number(pick.value)]||Taller.examples[0]);
  const read=()=>Taller.clean(Object.fromEntries(new FormData(form)));
  const preview=()=>{
    const t=read(),op=t&&Taller.build(t,1,123,state.problemSettings._storyDigits);
    dialog.querySelector('#storyPreview').textContent=op?[op,op.followUp].filter(Boolean).map(p=>p.problem.text+' '+p.problem.calculations.at(-1)).join(' · '):'Revisa {a}, {b} y, solo si hay segunda pregunta, {c}. No uses < ni >.';
  };
  box.querySelector('#editStory').onclick=()=>{
    for(const [k,v] of Object.entries(state.problemSettings._story))form.elements.namedItem(k).value=v;
    dialog.querySelector('#storyDelete').disabled=match()<0;preview();dialog.showModal();
  };
  form.oninput=preview;
  function save(copy,remove=false){
    const t=read(),i=match(),next=list.slice();
    if(remove){if(i<0||!confirm('¿Eliminar esta plantilla?'))return;next.splice(i,1);}
    else if(!t){preview();return;}
    else if(i<0||copy)next.push(t);else next[i]=t;
    try{localStorage.setItem(key,JSON.stringify(next));}catch{alert('No se pudo guardar en este navegador.');return;}
    list=next;choose(remove?list[0]||Taller.examples[0]:t);dialog.close();
  }
  form.onsubmit=e=>{e.preventDefault();save(false);};
  dialog.querySelector('#storyCopy').onclick=()=>save(true);
  dialog.querySelector('#storyDelete').onclick=()=>save(false,true);
  dialog.querySelector('#storyCancel').onclick=()=>dialog.close();
}
