const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { spawn } = require('node:child_process');
async function main() {
  const root = path.resolve(__dirname, '..'), profile = fs.mkdtempSync(path.join(os.tmpdir(), 'dojo-startup-'));
  const child = spawn(process.env.CHROME_PATH || 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe', ['--headless', '--disable-gpu', '--no-first-run', '--remote-debugging-port=0', `--user-data-dir=${profile}`], { windowsHide: true, stdio: 'ignore' });
  let ws;
  try {
    const portFile = path.join(profile, 'DevToolsActivePort');
    for (let i = 0; !fs.existsSync(portFile) && i < 100; i++) await new Promise(r => setTimeout(r, 100));
    const [port, endpoint] = fs.readFileSync(portFile, 'utf8').trim().split(/\r?\n/);
    ws = new WebSocket(`ws://127.0.0.1:${port}${endpoint}`); await new Promise((r, reject) => { ws.onopen = r; ws.onerror = reject; });
    let next = 0; const pending = new Map(), errors = [];
    ws.onmessage = ({ data }) => {
      const v = JSON.parse(data);
      if (v.method === 'Runtime.exceptionThrown') errors.push(v.params.exceptionDetails.exception?.description || v.params.exceptionDetails.text);
      const task = pending.get(v.id); if (!task) return; pending.delete(v.id); clearTimeout(task.timer); v.error ? task.reject(Error(JSON.stringify(v.error))) : task.resolve(v.result);
    };
    const send = (method, params = {}, sessionId) => new Promise((resolve, reject) => { const id = ++next, timer = setTimeout(() => { pending.delete(id); reject(Error('Tiempo agotado: ' + method)); }, 60000); pending.set(id, { resolve, reject, timer }); ws.send(JSON.stringify({ id, method, params, ...(sessionId ? { sessionId } : {}) })); });
    const { targetId } = await send('Target.createTarget', { url: 'about:blank' }); const { sessionId } = await send('Target.attachToTarget', { targetId, flatten: true });
    await send('Runtime.enable', {}, sessionId); await send('Page.enable', {}, sessionId);
    await send('Network.enable', {}, sessionId); await send('Network.setBlockedURLs', { urls: ['*fonts.googleapis.com*', '*googletagmanager.com*', '*google-analytics.com*'] }, sessionId);
    const evalJS = async expression => { const r = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true }, sessionId); if (r.exceptionDetails) throw Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text); return r.result.value; };
    await send('Page.navigate', { url: process.env.DOJO_TEST_URL || pathToFileURL(path.join(root, 'index.html')).href }, sessionId);
    for (let i = 0; i < 200; i++) { if (await evalJS('document.readyState === "complete" && typeof state === "object"')) break; await new Promise(r => setTimeout(r, 100)); }
    await evalJS(`document.querySelector('[data-mode="single"]').click();document.querySelector('[data-activity="calculo"]').click();document.querySelector('[data-op="addNoCarry"]').click();document.getElementById('startBtn').click();`);
    for (let i = 0; i < 65; i++) { if (await evalJS('state.isRunning')) break; await new Promise(r => setTimeout(r, 100)); }
    const local = await evalJS(`(()=>{const running=state.isRunning;const op=state.operationsByPlayer.get(0);if(op){state.players[0].input=String(op.answer);submitPlayerAnswer(0);}stopTimer();return {running,score:state.players[0]?.score,firebaseLoaded:typeof window.firebase!=='undefined'};})()`);
    assert.equal(local.running, true); assert.equal(local.score, 10); assert.equal(local.firebaseLoaded, false);
    console.log('OK: index.html directo, inicio real con cuenta atras, teclado y puntuacion local sin Firebase.');
    if(process.argv.includes('--practice-only')){
      const setup=await evalJS(`(()=>{goHome();const select=document.querySelector('[data-setting-op="mul"][data-setting-key="tableMode"]');select.value='1';select.dispatchEvent(new Event('change',{bubbles:true}));for(const e of document.querySelectorAll('[data-practice-table="mul"]')){e.checked=e.value==='7';e.dispatchEvent(new Event('change',{bubbles:true}));}state.operationSettings.mul.enabled=true;const cfg=buildOnlineConfig();applyOnlineConfig(cfg);syncSettingsUIFromState();return {mask:state.operationSettings.mul.tablesMask,mode:state.operationSettings.mul.tableMode,prefs:JSON.parse(localStorage.getItem(STORAGE_PREFS)).operationSettings.mul.tablesMask,ops:Array.from({length:40},()=>createBaseOperation('mul')).every(op=>op.a===7&&op.b>=1&&op.b<=10),disabled:document.querySelector('[data-setting-op="mul"][data-setting-key="factorMax"]').disabled};})()`);
      assert.deepEqual(setup,{mask:64,mode:1,prefs:64,ops:true,disabled:true});
      const bulk=await evalJS(`(()=>{
        const values=[];
        for(const pdf of [false,true]){
          if(pdf)sheetEl('worksheetHomeBtn').click();
          const box=document.querySelector(pdf?'[data-sheet-table="divTables"]':'[data-practice-table="divTables"]').closest('details');
          for(const action of ['none','all']){
            box.querySelector('[data-table-bulk="'+action+'"]').click();
            values.push((pdf?worksheetDraft.settings:state.operationSettings).divTables.tablesMask);
          }
          if(pdf)sheetEl('sheetClose').click();
        }
        return values;
      })()`);
      assert.deepEqual(bulk,[0,1023,0,1023]);
      for(const [width,height]of [[360,740],[390,844],[768,1024],[1366,768],[1920,1080]]){
        await send('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:width<500},sessionId);
        const result=await evalJS(`(()=>{document.getElementById('operationsBox').querySelectorAll('details').forEach(e=>e.open=true);const outer=document.documentElement.scrollWidth<=innerWidth+1;state.isRunning=true;state.operationsByPlayer.set(0,decorateOperation({kind:'sub',a:1000,b:1,answer:999}));state.players=[{id:0,name:'Prueba',input:'',score:0,streak:0}];showProgressiveHint(0);document.querySelector('.column-support-area>button').click();const controls=document.querySelectorAll('.column-controls button');for(let i=0;i<4;i++)controls[1].click();const dialog=document.getElementById('hintDialog'),grid=dialog.querySelector('.column-grid');const r=grid.getBoundingClientRect(),d=dialog.getBoundingClientRect();const ok={outer,fits:r.left>=d.left&&r.right<=d.right,assisted:state.operationsByPlayer.get(0).solutionRevealed===true};dialog.close();state.isRunning=false;goHome();return ok;})()`);
        assert.deepEqual(result,{outer:true,fits:true,assisted:true},'visual practice '+width);
      }
      await send('Emulation.setDeviceMetricsOverride',{width:360,height:740,deviceScaleFactor:1,mobile:true},sessionId);
      const wide=await evalJS(`(()=>{const dialog=document.getElementById('hintDialog');dialog.showModal();const area=document.createElement('div');area.innerHTML=NinjaPractice.render(NinjaPractice.model({kind:'mul',a:999999999,b:999999999}),10);dialog.appendChild(area);const a=area.querySelector('table').getBoundingClientRect(),b=area.getBoundingClientRect();const fits=a.left>=b.left&&a.right<=b.right;area.remove();dialog.close();return fits;})()`);assert.equal(wide,true,'18-digit visual product fits mobile');
      const sheet=await evalJS(`(()=>{document.getElementById('worksheetHomeBtn').click();worksheetDraft.selected=new Set(['calc:mul','calc:divTables']);worksheetDraft.settings.mul.tableMode=1;worksheetDraft.settings.mul.tablesMask=64;worksheetDraft.settings.divTables.tablesMask=16;sheetEl('sheetQuantity').value='3';sheetEl('sheetDistribution').value='balanced';sheetEl('sheetSource').value='calculo';sheetEl('sheetVisualSteps').checked=true;generateWorksheet();const html=worksheetDraft.html,ok=!!html&&worksheetDraft.items.length===6&&html.includes('column-support');sheetEl('sheetVisualSteps').checked=false;generateWorksheet();const noVisual=!!worksheetDraft.html&&!worksheetDraft.items.some(e=>e.solutionHtml.includes('column-support'));worksheetDraft.settings.mul.tablesMask=0;generateWorksheet();const empty=!worksheetDraft.html&&sheetEl('sheetNotice').textContent.includes('tabla');sheetEl('sheetClose').click();return {ok,noVisual,empty,gameMask:state.operationSettings.mul.tablesMask};})()`);
      assert.deepEqual(sheet,{ok:true,noVisual:true,empty:true,gameMask:64});
      console.log('OK: selected tables persist and share online configuration, five responsive hint views, assisted answers and independent PDF settings.');
    }
    if(process.argv.includes('--new-training')){
      await evalJS(`(()=>{
        goHome();
        const change=(e,v)=>{e.value=v;e.dispatchEvent(new Event('change',{bubbles:true}));};
        const check=(v,m)=>{if(!v)throw Error(m)};
        const current=()=>state.operationsByPlayer.get(0);
        const submit=v=>{state.players[0].input=String(v);submitPlayerAnswer(0)};
        const picker=sheetEl('trainingMode');
        change(picker,'exam');state.goalCount=3;
        launchGame(['addNoCarry'],0);
        check(getComputedStyle(document.querySelector('.hint-btn')).visibility==='hidden','exam hint');
        const first=current().signature;submit(999);
        check(state.players[0].resolvedCount===1&&current().signature!==first,'wrong attempt');
        submit(current().answer);submit(current().answer);
        check(!state.isRunning&&state.players[0].correctCount===2,'exam end');
        goHome();change(picker,'smart');state.goalCount=10;
        launchGame(['addNoCarry'],0);submit(999);
        check(state.weakTopics.addNoCarry===2,'learning');
        goHome();launchGame(['addNoCarry'],0);check(state.weakTopics.addNoCarry===2,'personal history');
        goHome();change(picker,'normal');
        document.querySelector('[data-activity="problemas"]').click();
        const family=document.querySelector('[data-problem-extra="_family"]');
        change(family,'propios');sheetEl('editStory').click();
        const f=sheetEl('storyEditor').querySelector('form');
        f.elements.story.value='Hay {a} manzanas. Recibo {b} y regalo {c}.';
        f.elements.q.value='Antes de regalar, cuantas tengo?';
        f.elements.q2.value='Cuantas quedan?';f.requestSubmit();
        check(!sheetEl('storyEditor').open&&sheetEl('storyPick').value==='0','save template');
        launchGame(['problem'],0);
        const op=current();check(op.followUp&&op.problem.text.includes('manzanas'),'custom generation');
        submit(op.answer);check(current().signature===op.followUp.signature,'second part');
        submit(current().answer);check(state.players[0].correctCount===2,'second answer');
        goHome();change(family,'apartados');
        for(let i=0;i<60;i++){
          const q=NinjaProblems.generate(state.problemSettings,i,123);
          check(q.followUp&&Number.isInteger(q.answer)&&Number.isInteger(q.followUp.answer),'integer stories');
        }
        const d=NinjaPractice.model({kind:'div',a:1206,b:6});
        check(d.steps.at(-1).quotient==='201'&&NinjaPractice.render(d,2).includes('division-box'),'long division');
        state.training='exam';state.online={seed:123};state.activity='calculo';
        const seq=Array.from({length:10},(_,i)=>createOnlineOperation(i).signature);
        examDeck=null;check(createOnlineOperation(9).signature===seq[9]&&new Set(seq).size===10,'exam seed');
        state.online=null;
      })()`);
      console.log('OK: exam, deterministic reconnect, smart practice, editor, two-part stories and long division.');
      if(process.env.DOJO_TEST_URL){
        await evalJS("Promise.race([navigator.serviceWorker.ready.then(()=>true),new Promise((_,reject)=>setTimeout(()=>reject(Error('worker failed')),30000))])");
        await send('Network.emulateNetworkConditions',{offline:true,latency:0,downloadThroughput:0,uploadThroughput:0},sessionId);
        await send('Page.reload',{ignoreCache:false},sessionId);
        await new Promise(resolve=>setTimeout(resolve,3000));
        assert.ok(await evalJS("!navigator.onLine && !!navigator.serviceWorker.controller && document.readyState==='complete' && typeof launchGame==='function' && typeof Taller==='object' && typeof NinjaWorksheets==='object' && sheetEl('storyPick').options.length>1"));
        await evalJS("state.mode='single';state.activity='calculo';launchGame(['addNoCarry'],0);stopTimer();if(!state.operationsByPlayer.get(0))throw Error('offline');");
        console.log('OK: offline reload, persisted editor and local play.');
      }
    }
    if (process.argv.includes('--live-auth') || process.argv.includes('--live-room')) {
      const auth = await evalJS(`(async()=>{goHome();try{const ready=await NinjaOnline.init();return {ready,auth:!!NinjaOnline.auth?.currentUser,database:typeof window.firebase?.database,db:!!NinjaOnline.db};}catch(e){return {error:e.code||e.message,database:typeof window.firebase?.database,auth:typeof window.firebase?.auth};}})()`);
      console.log(JSON.stringify({ liveInitialization: auth }));
      if (auth.error) throw Error(auth.error);
      assert.equal(auth.ready, true); assert.equal(auth.database, 'function');
      if (process.argv.includes('--live-room')) {
        const room = await evalJS(`(async()=>{const result=await NinjaOnline.createRoom({mode:'teacher',config:{activity:'calculo'},durationSeconds:60,hostName:'Prueba segura'});const code=result.code;try{const data=await NinjaOnline.getRoom(code);await NinjaOnline.startRoom(code);await NinjaOnline.resetRoom(code,{config:{activity:'problemas'},durationSeconds:0});return {codeLength:code.length,schema:data.schemaVersion,owned:data.hostUid===NinjaOnline.auth.currentUser.uid};}finally{await NinjaOnline.deleteRoom(code);}})()`);
        assert.equal(room.codeLength, 8); assert.equal(room.schema, 2); assert.equal(room.owned, true);
        console.log('OK: sala maestro real, lectura del propietario, inicio y revancha con reglas publicadas; sala de prueba eliminada.');
      }
      await evalJS('NinjaOnline.auth.currentUser.delete()');
    }
    const safeErrors = errors.map(e => String(e).replace(/AIza[\w-]+/g, '[API_KEY]').slice(0, 800));
    if (safeErrors.length) console.log(JSON.stringify({ runtimeErrors: safeErrors }));
    assert.deepEqual(safeErrors, []); await send('Browser.close');
  } finally { ws?.close(); child.kill(); }
}
main().catch(e => { console.error(String(e.message).replace(/AIza[\w-]+/g, '[API_KEY]')); process.exitCode = 1; });
