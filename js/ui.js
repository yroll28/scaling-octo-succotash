(function(){
  function show(){
    if(document.querySelector('.refresh-overlay')) return;
    const o=document.createElement('div');
    o.className='refresh-overlay';
    o.innerHTML='<div class="refresh-card"><div class="refresh-logo">🏛</div><div class="refresh-spinner"></div><strong>BarangayInfra</strong><span>Loading your community platform…</span></div>';
    document.body.appendChild(o);
    requestAnimationFrame(()=>o.classList.add('visible'));
    setTimeout(()=>{o.classList.remove('visible');setTimeout(()=>o.remove(),320)},650);
  }
  window.addEventListener('DOMContentLoaded',show,{once:true});

  // Touch-friendly pull-to-refresh. Only activates when the page is already
  // at the very top, so ordinary scrolling is unaffected.
  let startY=0,pulling=false,triggered=false,indicator=null;
  function ensureIndicator(){
    if(indicator) return indicator;
    indicator=document.createElement('div');
    indicator.className='pull-refresh-indicator';
    indicator.innerHTML='<div class="pull-refresh-card"><div class="pull-refresh-icon">↻</div><span class="pull-refresh-text">Pull to refresh</span></div>';
    document.body.appendChild(indicator);
    return indicator;
  }
  window.addEventListener('touchstart',e=>{
    if(window.scrollY>2||e.touches.length!==1) return;
    startY=e.touches[0].clientY; pulling=true; triggered=false;
  },{passive:true});
  window.addEventListener('touchmove',e=>{
    if(!pulling||window.scrollY>2||e.touches.length!==1) return;
    const dy=e.touches[0].clientY-startY;
    if(dy<=0) return;
    const pull=Math.min(dy,110);
    const ind=ensureIndicator();
    ind.style.setProperty('--pull',pull+'px');
    ind.classList.add('pulling');
    const text=ind.querySelector('.pull-refresh-text');
    if(pull>=72){triggered=true;text.textContent='Release to refresh';ind.classList.add('ready');}
    else {triggered=false;text.textContent='Pull to refresh';ind.classList.remove('ready');}
  },{passive:true});
  window.addEventListener('touchend',()=>{
    if(!pulling) return;
    pulling=false;
    if(!indicator) return;
    if(triggered){
      indicator.classList.add('refreshing');
      indicator.querySelector('.pull-refresh-text').textContent='Refreshing BarangayInfra…';
      setTimeout(()=>window.location.reload(),280);
    }else{
      indicator.classList.remove('pulling','ready');
      indicator.style.setProperty('--pull','0px');
    }
  },{passive:true});
  window.addEventListener('beforeunload',()=>{const o=document.createElement('div');o.className='refresh-overlay visible unload';o.innerHTML='<div class="refresh-card"><div class="refresh-logo">🏛</div><div class="refresh-spinner"></div><strong>BarangayInfra</strong><span>Refreshing…</span></div>';document.body.appendChild(o)});
})();
