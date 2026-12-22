(function(root){
  const ALL=1023;
  const mask=value=>Number.isInteger(value)&&value>=0&&value<=ALL?value:ALL;
  const tables=value=>Array.from({length:10},(_,i)=>i+1).filter(n=>mask(value)&(1<<(n-1)));
  function generate(kind,cfg={},random=Math.random){
    const choices=tables(cfg.tablesMask);if(!choices.length)throw Error('Selecciona al menos una tabla.');
    const table=choices[Math.floor(random()*choices.length)],factor=1+Math.floor(random()*10);
    const a=kind==='divTables'?table*factor:table,b=kind==='divTables'?table:factor;
    return{kind:kind==='divTables'?'div':'mul',a,b,answer:kind==='divTables'?factor:a*b,table,signature:`${kind}:tabla:${a}:${b}`,skillKind:kind};
  }
  const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  function model(op){
    if(op?.kind==='div'&&typeof divisionModel==='function')return divisionModel(op);
    if(!['add','sub','mul'].includes(op?.kind)||![op.a,op.b].every(n=>Number.isSafeInteger(n)&&n>=0&&n<=999999999)||op.kind==='sub'&&op.a<op.b)return null;
    const a=String(op.a),b=String(op.b),answer=String(op.kind==='add'?BigInt(a)+BigInt(b):op.kind==='sub'?BigInt(a)-BigInt(b):BigInt(a)*BigInt(b));
    const width=Math.max(a.length,b.length,answer.length),digits=Array.from({length:width},(_,i)=>Number(a[a.length-1-i]||0)),original=[...digits],steps=[];
    const symbol={add:'+',sub:'−',mul:'×'}[op.kind];
    const initial={rows:[{label:'Primer número',text:a},{label:'Segundo número',text:b,prefix:symbol}],note:'Alineamos las unidades, decenas y centenas. Empezamos por la derecha.',active:-1};
    steps.push(initial);
    if(op.kind==='mul'){
      const partials=[];
      for(let i=0;i<b.length;i++){
        const digit=Number(b[b.length-1-i]),place=10n**BigInt(i),product=BigInt(a)*BigInt(digit)*place;partials.push(String(product));
        steps.push({rows:[...initial.rows,...partials.map((text,j)=>({label:`Producto parcial ${j+1}`,text,prefix:j?'+':''}))],active:i,revealsAnswer:b.length===1,note:`${a} × ${digit*Number(place)} = ${product}. ${i?'El valor de la posición desplaza el producto hacia la izquierda.':'Este es el producto de las unidades.'}`});
      }
      steps.push({rows:[...initial.rows,...partials.map((text,j)=>({label:`Producto parcial ${j+1}`,text,prefix:j?'+':''})),{label:'Resultado',text:answer,result:true}],active:-1,note:`Sumamos los productos parciales: ${partials.join(' + ')} = ${answer}.`,final:true});
    }else{
      let carry=0;const result=Array(width).fill('');
      for(let i=0;i<Math.max(a.length,b.length);i++){
        const x=digits[i],y=Number(b[b.length-1-i]||0),before=carry;let note,marks=Array(width).fill('');
        if(op.kind==='add'){
          const total=x+y+carry;result[i]=String(total%10);carry=Math.floor(total/10);
          if(carry)marks[i+1]='1';
          note=`${x} + ${y}${before?' + '+before+' de llevada':''} = ${total}. Escribimos ${result[i]}${carry?' y llevamos 1 a la siguiente columna':''}.`;
        }else{
          if(digits[i]<y){let donor=i+1;while(digits[donor]===0)donor++;digits[donor]--;for(let j=donor-1;j>i;j--)digits[j]=9;digits[i]+=10;}
          result[i]=String(digits[i]-y);marks=digits.map((n,j)=>n!==original[j]?String(n):'');
          note=`${digits[i]} − ${y} = ${result[i]}.${digits[i]!==x?' Cambiamos una unidad de la siguiente posición disponible por 10 de esta posición.':''}`;
        }
        steps.push({rows:[{label:op.kind==='add'?'Llevadas':'Cambios por préstamo',cells:marks,annotation:true},...initial.rows,{label:'Resultado hasta ahora',cells:[...result],result:true}],active:i,revealsAnswer:i===Math.max(a.length,b.length)-1,note});
      }
      steps.push({rows:[...initial.rows,{label:'Resultado',text:answer,result:true}],active:-1,note:`Resultado: ${a} ${symbol} ${b} = ${answer}.`,final:true});
    }
    return{kind:op.kind,width,answer,steps};
  }
  function render(data,index=0){
    if(data?.kind==='div')return divisionHtml(data,index);
    if(!data)return'';index=Math.max(0,Math.min(data.steps.length-1,index));const step=data.steps[index];
    return `<section class="column-support"><p class="column-step-label">Paso ${index+1} de ${data.steps.length}</p><table class="column-grid" style="--column-count:${data.width}" aria-label="Cálculo en columnas"><tbody>${step.rows.map(row=>`<tr class="${row.annotation?'column-annotation':row.result?'column-result':''}" aria-label="${esc(row.label)}"><th scope="row"><span class="column-sr">${esc(row.label)}</span>${esc(row.prefix||'')}</th>${Array.from({length:data.width},(_,j)=>{const position=data.width-j-1,value=row.cells?row.cells[position]??'':row.text?.[row.text.length-1-position]||'';return`<td class="${position===step.active?'column-active':''}">${esc(value)}</td>`;}).join('')}</tr>`).join('')}</tbody></table><p class="column-note">${esc(step.note)}</p></section>`;
  }
  const css=`.division-box{display:flex;justify-content:center;align-items:flex-start;font:600 min(1.35rem,4cqw) monospace;font-variant-numeric:tabular-nums;margin:10px auto}.division-box>div:first-child{text-align:right;padding-right:1ch}.division-box>div:nth-child(2)>div{padding-inline:1ch;border-left:2px solid;border-bottom:2px solid}.division-box b{display:inline-block;padding-top:2px}.division-box>div:first-child>div{margin-top:5px}@media print{.division-box{font-size:12pt}}.column-support{container-type:inline-size;max-width:100%;padding:.65rem;border:1px solid #758599;border-radius:.7rem;background:#fff;color:#182333;break-inside:avoid}.column-grid{border-collapse:collapse;margin:.5rem auto;font:600 min(1.15rem,calc(55cqw / var(--column-count))) ui-monospace,monospace;table-layout:fixed}.column-grid td{padding:.2em;min-width:1.55em;text-align:center;white-space:nowrap}.column-grid th{padding:.2em;font-weight:600}.column-result td{border-top:2px solid #344256}.column-annotation{color:#a22800;font-size:.85em}.column-active{background:#fff0ae;outline:1px solid #b58a0c}.column-step-label,.column-note{font:400 .85rem/1.45 sans-serif;margin:.35rem 0;overflow-wrap:anywhere}.column-step-label{font-weight:700;color:#344256}.column-sr{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}.column-controls,.table-choices{display:flex;flex-wrap:wrap;align-items:center;gap:.45rem;margin:.5rem 0}.table-choices label{display:inline-flex;align-items:center;gap:.3rem;min-height:2.25rem;padding:.2rem .5rem;border:1px solid #718299;border-radius:.5rem}.table-options{display:block;flex-basis:100%;min-width:0;max-width:100%}.table-options summary{cursor:pointer;padding:.5rem 0}.table-notice{font-size:.85rem;line-height:1.4}.column-support-print{margin:.7rem 0}.column-support-print summary{font-weight:700;cursor:pointer}.column-support-print>section{margin:.5rem 0}@media print{.column-support{box-shadow:none}.column-grid{font-size:10pt}}`;
  root.NinjaPractice={ALL,mask,tables,generate,model,render,css};if(typeof module!=='undefined')module.exports=root.NinjaPractice;
}(globalThis));

function practiceTablesHtml(kind,config,pdf=false){
  const tables=NinjaPractice.tables(config.tablesMask);
  return `<details class="table-options"><summary>Tablas concretas · ${tables.length} seleccionadas</summary><p class="table-notice">Elige las tablas del 1 al 10. Cada tabla se practica con los números del 1 al 10. ${kind==='mul'?'Activa «Practicar tablas» para usar esta selección en lugar de las cifras.':'La tabla elegida es el divisor: tabla del 7 → 56 / 7.'} No se usan decimales ni negativos en estas tablas.</p><div class="table-choices"><button type="button" class="btn-mini" data-table-bulk="all">Todas</button><button type="button" class="btn-mini" data-table-bulk="none">Ninguna</button></div><div class="table-choices">${Array.from({length:10},(_,i)=>`<label><input type="checkbox" ${pdf?'data-sheet-table':'data-practice-table'}="${kind}" value="${i+1}" ${tables.includes(i+1)?'checked':''}> ${i+1}</label>`).join('')}</div><p class="table-notice" data-table-notice="${kind}">${tables.length?'':'Selecciona al menos una tabla antes de empezar.'}</p></details>`;
}
function initPracticeControls(){
  document.addEventListener('click',event=>{
    const button=event.target.closest('[data-table-bulk]');
    if(!button)return;
    const boxes=button.closest('details').querySelectorAll('input[type=checkbox]');
    for(const box of boxes)box.checked=button.dataset.tableBulk==='all';
    boxes[0].dispatchEvent(new Event('change',{bubbles:true}));
  });
  const style=document.createElement('style');style.textContent=NinjaPractice.css;document.head.appendChild(style);
  for(const kind of ['mul','divTables']){
    const toggle=document.querySelector(`[data-op="${kind}"]`),old=toggle.closest('.op-row'),host=document.createElement('div');
    host.className=old.className;host.append(...old.childNodes);old.replaceWith(host);
    toggle.id=`practice-toggle-${kind}`;const name=host.querySelector('.op-name'),label=document.createElement('label');label.className=name.className;label.htmlFor=toggle.id;label.textContent=name.textContent;name.replaceWith(label);
    const holder=document.createElement('div');holder.className='table-options';holder.style.gridColumn='1 / -1';
    holder.innerHTML=(kind==='mul'?'<label>Práctica de multiplicación<select class="op-config-select" data-setting-op="mul" data-setting-key="tableMode"><option value="0">Según cifras</option><option value="1">Practicar tablas</option></select></label>':'')+practiceTablesHtml(kind,state.operationSettings[kind]);
    host.appendChild(holder);
  }
  document.addEventListener('change',event=>{
    const input=event.target,kind=input.dataset.practiceTable;if(!kind)return;
    if(kind==='mul'){state.operationSettings.mul.tableMode=1;document.querySelector('[data-setting-key=tableMode]').value='1';}
    state.operationSettings[kind].tablesMask=[...document.querySelectorAll(`[data-practice-table="${kind}"]:checked`)].reduce((n,e)=>n|(1<<(Number(e.value)-1)),0);
    syncPracticeControls();updateOpsSummary();savePreferences();
  });
}
function syncPracticeControls(){
  for(const kind of ['mul','divTables']){
    const cfg=state.operationSettings[kind],selected=NinjaPractice.tables(cfg.tablesMask);
    for(const input of document.querySelectorAll(`[data-practice-table="${kind}"]`))input.checked=selected.includes(Number(input.value));
    const first=document.querySelector(`[data-practice-table="${kind}"]`);if(!first)continue;
    const details=first.closest('details');details.querySelector('summary').textContent=`Tablas concretas · ${selected.length} seleccionadas`;
    details.querySelector('[data-table-notice]').textContent=selected.length?'':'Selecciona al menos una tabla antes de empezar.';
    for(const field of ['multiplicandMax','factorMax']){const select=document.querySelector(`[data-setting-op="mul"][data-setting-key="${field}"]`);if(select)select.disabled=state.operationSettings.mul.tableMode===1;}
  }
}
function appendColumnSupport(op){
  const data=NinjaPractice.model(op);if(!data)return;
  const area=document.createElement('div');area.className='column-support-area';
  const button=document.createElement('button');button.type='button';button.className='btn-mini';button.textContent='Ver cálculo en columnas';area.appendChild(button);
  button.addEventListener('click',()=>{
    button.remove();let index=0;const view=document.createElement('div'),controls=document.createElement('div');controls.className='column-controls';
    const previous=document.createElement('button'),next=document.createElement('button');for(const b of [previous,next]){b.type='button';b.className='btn-mini';controls.appendChild(b);}previous.textContent='Paso anterior';
    const draw=()=>{view.innerHTML=NinjaNotation.html(NinjaPractice.render(data,index),state);previous.disabled=index===0;next.disabled=index===data.steps.length-1;next.textContent=next.disabled?'Fin':data.steps[index+1].revealsAnswer||data.steps[index+1].final?'Ver resultado (sin puntos)':'Siguiente paso';};
    previous.addEventListener('click',()=>{index--;draw();});next.addEventListener('click',()=>{
      if(!state.isRunning||isRoundPaused()||state.operationsByPlayer.get(state.hintPlayerId)!==op){document.getElementById('hintDialog').close();return;}
      index++;if((data.steps[index].final||data.steps[index].revealsAnswer)&&!op.solutionRevealed){const player=state.players.find(p=>p.id===state.hintPlayerId);if(player){markSolutionShown(player,op);}}
      draw();
    });area.append(view,controls);draw();
  });document.getElementById('hintContent').appendChild(area);
}
