if('serviceWorker' in navigator && window.isSecureContext && location.protocol!=='file:'){
  const bar=document.createElement('div');bar.className='install-line';
  bar.innerHTML='<span role="status"></span> <button class="btn-mini" hidden type="button">Instalar Dojo</button>';
  document.querySelector('.worksheet-entry').after(bar);
  const button=bar.querySelector('button'),status=bar.querySelector('span');
  let ready=false;
  function show(){
    status.textContent=ready?(navigator.onLine?'Disponible sin conexión':'Sin conexión: juego local y fichas disponibles. Las salas requieren internet.'):'Preparando el juego sin conexión…';
  }
  show();window.addEventListener('online',show);window.addEventListener('offline',show);
  window.addEventListener('beforeinstallprompt',event=>{
    event.preventDefault();button.hidden=false;
    button.onclick=async()=>{button.hidden=true;await event.prompt();};
  });
  window.addEventListener('appinstalled',()=>button.hidden=true);
  navigator.serviceWorker.register('./sw.js').then(reg=>{
    const report=()=>{if(!ready)status.textContent='Sin copia sin conexión. Vuelve a abrir la web con internet.';};
    reg.installing?.addEventListener('statechange',e=>{if(e.target.state==='redundant')report();});
    return navigator.serviceWorker.ready;
  }).then(()=>{ready=true;show();}).catch(()=>{status.textContent='No se pudo preparar la copia sin conexión.';});
}
