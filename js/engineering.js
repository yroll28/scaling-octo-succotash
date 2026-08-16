(function(){
const BI=window.BI||{};
function esc(s){return BI.esc?BI.esc(s):String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
function money(n){return '₱'+Number(n||0).toLocaleString('en-PH',{minimumFractionDigits:2,maximumFractionDigits:2});}
window.BI_ENGINEERING={
 openHub:function(){
  const e=document.createElement('div');e.className='modal-backdrop open';
  e.innerHTML=`<div class="modal engineering-modal"><div class="modal-head"><h2>🏗️ Civil Engineering Hub</h2><button class="btn small" data-close>✕</button></div><div class="modal-body">
  <div class="grid3">
   <div class="card"><div style="font-size:30px">🧮</div><h3>Engineering Calculators</h3><p class="muted">Quick preliminary calculations for common civil engineering tasks.</p><button class="btn primary small" data-tool="concrete">Concrete Volume</button> <button class="btn small" data-tool="slope">Slope</button> <button class="btn small" data-tool="road">Road Area</button></div>
   <div class="card"><div style="font-size:30px">💰</div><h3>Preliminary Cost Estimator</h3><p class="muted">Create an early planning estimate. Final estimates must be reviewed by qualified professionals.</p><button class="btn primary small" data-tool="estimate">Open Estimator</button></div>
   <div class="card"><div style="font-size:30px">👷</div><h3>Engineering Services</h3><p class="muted">Connect communities with qualified engineers, surveyors, contractors and consultants.</p><button class="btn primary small" data-tool="services">Browse Services</button></div>
  </div>
  <div class="grid3" style="margin-top:16px">
   <div class="card"><h3>🗺️ Infrastructure Risk Mapping</h3><p class="muted">Organize flood, landslide, coastal erosion and other hazard exposure alongside infrastructure assets.</p><span class="badge red">Decision Support</span></div>
   <div class="card"><h3>📊 Infrastructure Health Index</h3><p class="muted">Track condition, age, inspection history and citizen reports to prioritize maintenance.</p><span class="badge green">Condition Monitoring</span></div>
   <div class="card"><h3>📸 Construction Monitoring</h3><p class="muted">Capture before, during and after photos with project progress and timestamps.</p><span class="badge blue">Progress Evidence</span></div>
  </div>
 </div></div>`;
 document.body.appendChild(e);
 const close=()=>e.remove();e.addEventListener('click',ev=>{if(ev.target===e||ev.target.closest('[data-close]'))close()});
 e.querySelectorAll('[data-tool]').forEach(b=>b.onclick=()=>this.tool(b.dataset.tool,e));
 },
 tool:function(type,parent){
  let title='',body='';
  if(type==='concrete') {title='Concrete Volume Calculator';body=`<div class="form-grid"><div class="field"><label>Length (m)</label><input id="a" type="number" step="0.01"></div><div class="field"><label>Width (m)</label><input id="b" type="number" step="0.01"></div><div class="field"><label>Depth (m)</label><input id="c" type="number" step="0.01"></div></div><button class="btn primary" id="calc">Calculate</button><div id="out" class="notice" style="margin-top:12px">Preliminary result.</div>`}
  if(type==='slope') {title='Slope Calculator';body=`<div class="form-grid"><div class="field"><label>Rise (m)</label><input id="a" type="number" step="0.01"></div><div class="field"><label>Run (m)</label><input id="b" type="number" step="0.01"></div></div><button class="btn primary" id="calc">Calculate</button><div id="out" class="notice" style="margin-top:12px">Preliminary result.</div>`}
  if(type==='road') {title='Road Area Calculator';body=`<div class="form-grid"><div class="field"><label>Length (m)</label><input id="a" type="number" step="0.01"></div><div class="field"><label>Width (m)</label><input id="b" type="number" step="0.01"></div></div><button class="btn primary" id="calc">Calculate</button><div id="out" class="notice" style="margin-top:12px">Preliminary result.</div>`}
  if(type==='estimate') {title='Preliminary Project Cost Estimator';body=`<div class="form-grid"><div class="field"><label>Quantity</label><input id="a" type="number" step="0.01"></div><div class="field"><label>Unit Cost (₱)</label><input id="b" type="number" step="0.01"></div><div class="field"><label>Contingency (%)</label><input id="c" type="number" value="10" step="0.1"></div></div><button class="btn primary" id="calc">Estimate</button><div id="out" class="notice" style="margin-top:12px">Planning estimate only.</div><p class="muted">This is not a final engineering estimate, bid price, or professional design.</p>`}
  if(type==='services') {title='Engineering Services Marketplace';body=`<div class="grid2"><div class="card"><h3>📐 Surveying & GIS</h3><p class="muted">Boundary/site surveys, topographic mapping and GIS support.</p><span class="badge blue">Request Service</span></div><div class="card"><h3>🏗️ Construction Monitoring</h3><p class="muted">Progress documentation, site observations and project records by qualified professionals.</p><span class="badge green">Request Service</span></div><div class="card"><h3>📊 Quantity & Cost Support</h3><p class="muted">Preliminary quantities, estimates and project documentation.</p><span class="badge gold">Request Service</span></div><div class="card"><h3>🧱 Infrastructure Assessment</h3><p class="muted">Condition inspections and engineering assessment through qualified professionals.</p><span class="badge red">Request Service</span></div></div>`}
  if(type==='services'){this.modal(title,body);return}
  this.modal(title,body,(out)=>{
   const q=id=>Number(out.querySelector('#'+id).value||0);out.querySelector('#calc').onclick=()=>{let r=0,label='';if(type==='concrete'){r=q('a')*q('b')*q('c');label=`Estimated concrete volume: <b>${r.toFixed(3)} m³</b>`}else if(type==='slope'){const run=q('b');r=run?((q('a')/run)*100):0;label=`Slope: <b>${r.toFixed(2)}%</b>`}else if(type==='road'){r=q('a')*q('b');label=`Road surface area: <b>${r.toFixed(2)} m²</b>`}else{r=q('a')*q('b');const total=r*(1+q('c')/100);label=`Base cost: <b>${money(r)}</b><br>With contingency: <b>${money(total)}</b>`}out.querySelector('#out').innerHTML=label};
  });
 },
 modal:function(title,body,onReady){const e=document.createElement('div');e.className='modal-backdrop open';e.innerHTML=`<div class="modal"><div class="modal-head"><h2>${esc(title)}</h2><button class="btn small" data-close>✕</button></div><div class="modal-body">${body}</div></div>`;document.body.appendChild(e);const close=()=>e.remove();e.addEventListener('click',ev=>{if(ev.target===e||ev.target.closest('[data-close]'))close()});if(onReady)onReady(e);}
};
})();
