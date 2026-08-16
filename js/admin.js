(function(){
const {getData,saveData,getSession,setSession,clearSession,logAction,mapsLink,mapsEmbed,money,esc,compressImage,parseMapsLink,authenticate}=BI;
let data=getData(),session=getSession();
const app=document.querySelector('#app');

// Barangay Admin uses the same login-first policy as Platform Admin.
// A direct visit to admin.html while logged out must show the login screen,
// never the dashboard and never an automatic redirect loop.
if(!session||session.role!=='barangay_admin'){
 renderLogin();
 return;
}

let brgy=data.barangays.find(b=>b.id===session.barangayId);
if(!brgy){clearSession();location.href='index.html';return}

function renderLogin(){
 app.innerHTML=`
 <div class="auth-page">
   <div class="auth-shell">
     <div class="auth-brand" style="justify-content:space-between">
       <div style="display:flex;align-items:center;gap:12px">
       <div class="brandmark">🏛</div>
       <div><strong>BARANGAYINFRA</strong><small>Barangay Administrator Center</small></div>
       </div>
       ${BI.themeToggleHTML()}
     </div>
     <div class="login-card auth-card">
       <span class="badge blue">SECURE ADMINISTRATOR ACCESS</span>
       <h1 style="margin-top:12px">Barangay Administrator Login</h1>
       <p class="muted">Sign in to manage your assigned barangay. Access is limited to that barangay.</p>
       <div class="demo-login-box glass-panel">
         <div class="demo-login-label">DEMO BARANGAY ADMIN</div>
         <div class="demo-login-row"><span>Email</span><strong>admin@malibago.barangayinfra.local</strong></div>
         <div class="demo-login-row"><span>Password</span><strong>Admin@12345</strong></div>
       </div>
       <form id="adminLoginForm" autocomplete="off" novalidate>
         <div class="field"><label for="adminEmail">Email</label><input id="adminEmail" name="email" type="email" autocomplete="off" spellcheck="false" placeholder="Enter your email" required></div>
         <div class="field" style="margin-top:14px"><label for="adminPassword">Password</label><input id="adminPassword" name="password" type="password" autocomplete="new-password" placeholder="Enter your password" required></div>
         <div id="adminLoginError" aria-live="polite"></div>
         <div class="demo-hint">Use the demo credentials above, or click <b>Use Demo Barangay Admin</b> to fill them automatically.</div>
         <div class="auth-actions">
           <button class="btn primary auth-main-btn" type="submit" id="adminSignInBtn">Sign In</button>
           <button class="btn" type="button" id="useDemoAdmin">Use Demo Barangay Admin</button>
           <button class="btn subtle" type="button" id="backToPublic">← Back to BarangayInfra</button>
         </div>
       </form>
     </div>
   </div>
 </div>`;
 const form=app.querySelector('#adminLoginForm');
 const email=app.querySelector('#adminEmail');
 const pw=app.querySelector('#adminPassword');
 const err=app.querySelector('#adminLoginError');
 const demoEmail='admin@malibago.barangayinfra.local';
 const demoPassword='Admin@12345';
 const show=(html)=>{err.innerHTML=html;};
 const fillDemo=()=>{
   email.value=demoEmail;
   pw.value=demoPassword;
   show('<div class="notice success">Demo credentials filled. Click <b>Sign In</b> to continue.</div>');
   email.dispatchEvent(new Event('input',{bubbles:true}));
   pw.dispatchEvent(new Event('input',{bubbles:true}));
   pw.focus();
 };
 const goBack=()=>{window.location.href='index.html'};
 const submitLogin=async(ev)=>{
   if(ev&&ev.preventDefault)ev.preventDefault();
   show('');
   const em=String(email.value||'').trim().toLowerCase();
   const password=String(pw.value||'');
   if(!em||!password){show('<div class="notice error">Please enter both your email and password.</div>');return false;}
   try{
     // Guaranteed prototype demo path: do not depend on browser-stored demo hashes.
     if(em===demoEmail && password===demoPassword){
       const existing=data.users.find(u=>String(u.email||'').trim().toLowerCase()===demoEmail);
       const u=existing||{id:'u1',role:'barangay_admin',barangayId:'0806412021',email:demoEmail,name:'Malibago Administrator',active:true};
       u.role='barangay_admin';u.barangayId='0806412021';u.email=demoEmail;u.name='Malibago Administrator';u.active=true;
       if(!existing)data.users.push(u);
       saveData(data);
       setSession({userId:u.id,role:'barangay_admin',barangayId:u.barangayId,name:u.name,email:u.email});
       window.location.replace('admin.html');
       return true;
     }
     const u=await authenticate(data,em,password,'barangay_admin');
     if(!u){show('<div class="notice error">Invalid Barangay Admin credentials. Use the Demo button above or check your email and password.</div>');return false;}
     saveData(data);
     setSession({userId:u.id,role:u.role,barangayId:u.barangayId,name:u.name,email:u.email});
     window.location.replace('admin.html');
   }catch(e){
     console.error(e);
     show('<div class="notice error">The login could not be completed. Please click <b>Use Demo Barangay Admin</b> and try again.</div>');
   }
   return false;
 };
 app.querySelector('#useDemoAdmin').onclick=fillDemo;
 app.querySelector('#backToPublic').onclick=goBack;
 form.onsubmit=submitLogin;
 app.querySelector('#adminSignInBtn').onclick=submitLogin;
 BI.wireThemeToggle(app);
 // Show the demo account immediately so testing is obvious.
 fillDemo();
}

let section='overview';
const ICONS={overview:'▦',website:'🌐',projects:'🏗️',infrastructure:'🏢',engineering:'🧮',partners:'🤝',announcements:'📣',emergency:'🚨',reports:'📝',audit:'🕘'};

function modal(title,body,opts){const e=document.createElement('div');e.className='modal-backdrop open';e.innerHTML=`<div class="modal" style="${opts&&opts.wide?'width:min(1040px,100%)':''}"><div class="modal-head"><h2>${esc(title)}</h2><button class="btn small" data-close>✕</button></div><div class="modal-body">${body}</div></div>`;document.body.appendChild(e);function close(){e.remove();document.removeEventListener('keydown',onKey)}function onKey(ev){if(ev.key==='Escape')close()}document.addEventListener('keydown',onKey);e.addEventListener('click',x=>{if(x.target.closest('[data-close]')||x.target===e)close()});return e}
function box(title,icon,inner){return `<div class="fbox"><div class="fbox-head"><span class="ic">${icon}</span>${esc(title)}</div>${inner}</div>`}
function fields(d,fs){return `<div class="form-grid">${fs.map(f=>`<div class="field ${f.full?'full':''}"><label>${f.label}</label>${f.type==='select'?`<select id="f_${f.key}">${f.options.map(o=>`<option ${String(d[f.key])===String(o)?'selected':''}>${esc(o)}</option>`).join('')}</select>`:f.type==='textarea'?`<textarea id="f_${f.key}">${esc(d[f.key]??'')}</textarea>`:`<input id="f_${f.key}" type="${f.type||'text'}" value="${esc(d[f.key]??'')}">`}</div>`).join('')}</div>`}
function read(fs,e){const x={};fs.forEach(f=>x[f.key]=e.querySelector('#f_'+f.key).value);return x}

/* ---------- Reusable photo widget: draft.photos is a plain array the widget mutates in place.
   opts.max=1 turns it into a single-image picker (used for the hero image). ---------- */
function renderPhotoGrid(root,draft,containerId,opts){
 opts=opts||{};const max=opts.max||99;
 const c=root.querySelector('#'+containerId);
 const showAdd=draft.photos.length<max;
 c.innerHTML=draft.photos.map((src,i)=>`<div class="photothumb"><img src="${src}">${i===0?'<span class="pthumb-cover">'+(max===1?'Current':'Cover')+'</span>':`<button type="button" class="pthumb-star" data-setcover="${i}" title="Set as cover">★</button>`}<button type="button" class="pthumb-x" data-rmphoto="${i}">✕</button></div>`).join('')
  +(showAdd?`<label class="photoadd"><input type="file" accept="image/*" ${max>1?'multiple':''} class="hidden" id="${containerId}Input">+ Add ${max===1?'Image':'Photo'}</label>`:'');
 c.querySelectorAll('[data-rmphoto]').forEach(x=>x.onclick=()=>{draft.photos.splice(Number(x.dataset.rmphoto),1);renderPhotoGrid(root,draft,containerId,opts)});
 c.querySelectorAll('[data-setcover]').forEach(x=>x.onclick=()=>{const i=Number(x.dataset.setcover);draft.photos.unshift(draft.photos.splice(i,1)[0]);renderPhotoGrid(root,draft,containerId,opts)});
 const input=c.querySelector('#'+containerId+'Input');
 if(input)input.onchange=async(ev)=>{
  const files=[...ev.target.files];
  for(const f of files){
   try{const url=await compressImage(f,max===1?1600:1280,0.72); if(max===1)draft.photos=[url]; else draft.photos.push(url);}catch(err){}
  }
  ev.target.value='';
  renderPhotoGrid(root,draft,containerId,opts);
 };
}

/* ---------- Reusable coordinate tools: wires "use my location", "paste maps link", and a live preview iframe ---------- */
function wireCoordTools(root,getLocationLabel){
 const latEl=root.querySelector('#f_lat'),lngEl=root.querySelector('#f_lng'),prev=root.querySelector('#mapPreview');
 function refresh(){if(prev)prev.src=mapsEmbed(latEl.value,lngEl.value,getLocationLabel?getLocationLabel():'')}
 latEl.addEventListener('change',refresh);lngEl.addEventListener('change',refresh);
 const useLoc=root.querySelector('#useLoc');
 if(useLoc)useLoc.onclick=()=>{
  if(!navigator.geolocation){alert('Geolocation is not available in this browser.');return}
  useLoc.disabled=true;useLoc.textContent='Locating…';
  navigator.geolocation.getCurrentPosition(pos=>{
   latEl.value=pos.coords.latitude.toFixed(6);lngEl.value=pos.coords.longitude.toFixed(6);refresh();
   useLoc.disabled=false;useLoc.textContent='📍 Use My Current Location';
  },err=>{alert('Could not get your location: '+err.message);useLoc.disabled=false;useLoc.textContent='📍 Use My Current Location'});
 };
 const parseBtn=root.querySelector('#parseLink');
 if(parseBtn)parseBtn.onclick=()=>{
  const r=parseMapsLink(root.querySelector('#mapsLinkInput').value);
  if(!r){alert("Couldn't find coordinates in that link. Copy a link from Google Maps' Share button (or the address bar), or type coordinates directly.");return}
  latEl.value=r.lat;lngEl.value=r.lng;refresh();
 };
}
function coordToolsHTML(lat,lng){
 return `<div class="coordtools"><button type="button" class="btn small subtle" id="useLoc">📍 Use My Current Location</button></div>
 <div class="maplink-row"><input id="mapsLinkInput" placeholder="Paste a Google Maps link (or lat,lng) for the exact spot"><button type="button" class="btn small primary" id="parseLink">Set From Link</button></div>
 <div class="form-grid"><div class="field"><label>Latitude</label><input id="f_lat" type="number" step="any" value="${esc(lat)}"></div><div class="field"><label>Longitude</label><input id="f_lng" type="number" step="any" value="${esc(lng)}"></div></div>
 <div class="mapembed-wrap" style="margin-top:10px"><iframe class="mapembed" id="mapPreview" style="height:190px" loading="lazy" src="${mapsEmbed(lat,lng,'')}"></iframe></div>`;
}

function shell(){
 app.innerHTML=`<header class="topbar glass-admin"><button class="mobile-menu-toggle" id="mobileMenu" aria-label="Open navigation" aria-expanded="false">☰</button><div class="brand"><div class="brandmark">🏛</div><div>BARANGAYINFRA<small>Barangay Administrator Center</small></div></div><div class="nav"><span class="pillnote">${esc(brgy.name)} • ${brgy.subscribed?'Active':'Inactive'}</span>${BI.themeToggleHTML()}<button class="btn ghost" id="backPublic">← Barangay Home</button><button class="btn ghost" id="logout">Logout</button></div></header><div class="mobile-nav-backdrop" id="mobileNavBackdrop"></div>
 <div class="admin-layout">
  <aside class="sidebar">
   ${[{key:'overview',label:'Dashboard'},{key:'website',label:'Website'},{key:'projects',label:'Projects'},{key:'infrastructure',label:'Infrastructure'},{key:'engineering',label:'Engineering Hub'},{key:'partners',label:'Partner Services'},{key:'announcements',label:'Announcements'},{key:'emergency',label:'Emergency Information'},{key:'reports',label:'Citizen Reports'},{key:'audit',label:'Audit Log'}].map(item=>`<button class="sidebtn ${section===item.key?'active':''}" data-sec="${item.key}" title="${esc(item.label)}"><span class="ic">${ICONS[item.key]}</span><span class="sidebtn-label">${esc(item.label)}</span></button>`).join('')}
   <hr>
   <button class="sidebtn" id="export"><span class="ic">💾</span>Export Backup</button>
   <button class="sidebtn" id="import"><span class="ic">↥</span>Import Backup</button>
   <input class="hidden" id="file" type="file" accept="application/json">
  </aside>
  <main class="admin-main" id="content"></main>
 </div>`;
 const mobileMenu=document.querySelector('#mobileMenu');
 const mobileBackdrop=document.querySelector('#mobileNavBackdrop');
 const closeMobileNav=()=>{document.body.classList.remove('mobile-nav-open');if(mobileMenu)mobileMenu.setAttribute('aria-expanded','false')};
 if(mobileMenu) mobileMenu.onclick=()=>{const open=document.body.classList.toggle('mobile-nav-open');mobileMenu.setAttribute('aria-expanded',String(open))};
 if(mobileBackdrop) mobileBackdrop.onclick=closeMobileNav;
 document.querySelectorAll('[data-sec]').forEach(x=>x.onclick=()=>{section=x.dataset.sec;closeMobileNav();render()});
 document.querySelector('#logout').onclick=()=>{clearSession();location.href='index.html'};
 document.querySelector('#backPublic').onclick=()=>{localStorage.setItem('bi_return_barangay_home','1');localStorage.setItem('bi_selected_barangay',brgy.id);localStorage.setItem('bi_entered_portal','1');location.href='index.html'};
 document.querySelector('#export').onclick=exportBackup;
 document.querySelector('#import').onclick=()=>document.querySelector('#file').click();
 document.querySelector('#file').onchange=importBackup;
 BI.wireThemeToggle();
}
function render(){
 data=getData();brgy=data.barangays.find(b=>b.id===session.barangayId);
 if(!brgy){clearSession();location.href='index.html';return}
 shell();
 const c=document.querySelector('#content');
 ({overview,website,projects,infrastructure,engineering,partners,announcements,emergency,reports,audit}[section]||overview)(c);
}

function overview(c){
 const ps=data.projects.filter(p=>p.barangayId===brgy.id);
 const openReports=data.reports.filter(r=>r.barangayId===brgy.id&&r.status!=='Resolved');
 const totalBudget=ps.reduce((a,p)=>a+Number(p.budget||0),0);
 const util=ps.length?Math.round(ps.reduce((a,p)=>a+Number(p.progress||0),0)/ps.length):0;
 c.innerHTML=`<div class="toolbar"><div><h1>Administrator Dashboard</h1><p class="muted">You are managing <b>${esc(brgy.name)}</b>. This account can only edit records belonging to this barangay — enforced by barangay ID on every save.</p></div></div>
 <div class="grid4">
  <div class="card stat grad-a"><div class="number">${ps.length}</div><div class="label">Projects</div></div>
  <div class="card stat grad-b"><div class="number">${ps.filter(p=>p.status==='Completed').length}</div><div class="label">Completed</div></div>
  <div class="card stat grad-c"><div class="number">${money(totalBudget)}</div><div class="label">Total Budget</div></div>
  <div class="card stat grad-d"><div class="number">${openReports.length}</div><div class="label">Open Citizen Reports</div></div>
 </div>
 <div class="grid2" style="margin-top:18px">
  <div class="card"><h3>Average Progress Across Projects</h3><div class="progress-track" style="height:14px"><div class="progress-fill" style="width:${util}%"></div></div><p class="muted" style="margin-top:8px">${util}% average completion across ${ps.length} project(s).</p></div>
  <div class="card"><h3>Subscription</h3><p><span class="badge ${brgy.subscribed?'green':'red'}">${esc(brgy.subscription)}</span></p><p class="muted">Plan: ${esc(brgy.plan||'—')} · Renews: ${esc(brgy.subEnd||'—')}</p><p class="muted">Subscription status is managed by the BarangayInfra platform administrator.</p></div>
 </div>`;
}

function website(c){
 const fs=[{key:'siteName',label:'Website Name'},{key:'tagline',label:'Homepage Headline'},{key:'description',label:'Homepage Description',type:'textarea',full:true},{key:'address',label:'Real Barangay Address',full:true},{key:'phone',label:'Contact Number'},{key:'email',label:'Public Email'}];
 const heroDraft={photos:brgy.heroImage?[brgy.heroImage]:[]};
 c.innerHTML=`<div class="toolbar"><div><h1>Website & Location</h1><p class="muted">Change the information citizens see, the homepage hero image, highlight photos, and the Google Maps anchor.</p></div></div>
 ${box('Site Details','🌐',fields(brgy,fs))}
 ${box('Barangay Coordinates','📍',coordToolsHTML(brgy.lat,brgy.lng))}
 ${box('Homepage Hero Image','🖼️','<p class="muted" style="margin-top:-6px">Shown as the background of your public homepage banner, with a gradient overlay so text stays readable.</p><div class="photogrid" id="heroGrid"></div>')}
 ${box('Homepage Highlights','✨','<p class="muted" style="margin-top:-6px">Photo cards shown lower on your public homepage.</p><div id="hlList"></div><div class="actions"><button class="btn small primary" id="addHl">+ Add Highlight</button></div>')}
 <div class="actions"><button class="btn primary" id="save">Save Changes</button><a class="btn" target="_blank" rel="noopener" href="${mapsLink(brgy.lat,brgy.lng,brgy.address)}">📍 Test Google Maps</a></div>`;

 renderPhotoGrid(c,heroDraft,'heroGrid',{max:1});
 wireCoordTools(c,()=>brgy.address);
 renderHlList();

 function renderHlList(){
  const list=c.querySelector('#hlList');
  const hs=brgy.highlights||[];
  list.innerHTML=hs.length?hs.map((h,i)=>`<div class="row" style="justify-content:space-between;background:rgba(255,255,255,.6);border:1px solid var(--line);border-radius:14px;padding:8px 12px;margin-bottom:8px"><div class="row"><img src="${h.image}" style="width:48px;height:48px;object-fit:cover;border-radius:10px"><b>${esc(h.caption||'(no caption)')}</b></div><div class="row"><button class="btn small" data-hledit="${i}">Edit</button><button class="btn small danger" data-hldel="${i}">Delete</button></div></div>`).join('')
   :'<p class="muted">No highlight photos yet.</p>';
  list.querySelectorAll('[data-hledit]').forEach(x=>x.onclick=()=>editHighlight(Number(x.dataset.hledit)));
  list.querySelectorAll('[data-hldel]').forEach(x=>x.onclick=()=>{if(confirm('Delete this highlight?')){brgy.highlights.splice(Number(x.dataset.hldel),1);logAction(data,session,'Deleted highlight photo',brgy.name);saveData(data);renderHlList()}});
 }
 function editHighlight(i){
  const old=i>-1?brgy.highlights[i]:{image:'',caption:''};
  const draft={photos:old.image?[old.image]:[]};
  const e=modal(i>-1?'Edit Highlight':'Add Highlight',`<div class="photogrid" id="hlImgGrid"></div><div class="field full" style="margin-top:12px"><label>Caption</label><input id="hlCaption" value="${esc(old.caption||'')}"></div><div class="actions"><button class="btn primary" id="hlSave">Save Highlight</button></div>`);
  renderPhotoGrid(e,draft,'hlImgGrid',{max:1});
  e.querySelector('#hlSave').onclick=()=>{
   if(!draft.photos[0]){alert('Please add a photo.');return}
   const v={image:draft.photos[0],caption:e.querySelector('#hlCaption').value.trim()};
   brgy.highlights=brgy.highlights||[];
   if(i>-1)brgy.highlights[i]=v;else brgy.highlights.push(v);
   logAction(data,session,i>-1?'Updated highlight photo':'Added highlight photo',brgy.name);
   saveData(data);e.remove();renderHlList();
  };
 }
 c.querySelector('#addHl').onclick=()=>editHighlight(-1);

 c.querySelector('#save').onclick=()=>{
  Object.assign(brgy,read(fs,c));
  brgy.lat=c.querySelector('#f_lat').value;brgy.lng=c.querySelector('#f_lng').value;
  brgy.heroImage=heroDraft.photos[0]||null;
  logAction(data,session,'Updated website & location',`${brgy.siteName} — ${brgy.address}`);
  saveData(data);
  document.querySelector('#content').insertAdjacentHTML('afterbegin','<div class="notice success">Website information saved.</div>');
  render();
 };
}

function projectFsGroups(){
 return {
  overview:[{key:'title',label:'Project Title'},{key:'category',label:'Category'},{key:'status',label:'Status',type:'select',options:['Planned','Ongoing','Completed','Suspended','Cancelled']},{key:'budget',label:'Budget (₱)',type:'number'}],
  progress:[{key:'progress',label:'Progress %',type:'number'},{key:'office',label:'Implementing Office'},{key:'start',label:'Start Date',type:'date'},{key:'target',label:'Target Completion',type:'date'}],
  loc:[{key:'location',label:'Location / Address Label',full:true}],
  desc:[{key:'description',label:'Description',type:'textarea',full:true}]
 };
}
function projects(c){
 const ps=data.projects.filter(p=>p.barangayId===brgy.id);
 c.innerHTML=`<div class="toolbar"><div><h1>Projects</h1><p class="muted">Add, edit, delete and update budgets/progress. Changes reflect on the public portal instantly.</p></div><button class="btn primary" id="add">+ Add Project</button></div>
 <div class="table-wrap"><table class="table"><thead><tr><th>Project</th><th>Status</th><th>Budget</th><th>Progress</th><th>Actions</th></tr></thead><tbody>${ps.map(p=>`<tr><td><b>${esc(p.title)}</b><br><span class="muted">${esc(p.location)}</span></td><td><span class="badge ${p.status==='Completed'?'green':p.status==='Suspended'||p.status==='Cancelled'?'red':'gold'}">${esc(p.status)}</span></td><td>${money(p.budget)}</td><td>${esc(p.progress)}%</td><td class="actions"><button class="btn small" data-view="${p.id}">View</button><button class="btn small" data-edit="${p.id}">Edit</button><button class="btn small danger" data-delete="${p.id}">Delete</button></td></tr>`).join('')||'<tr><td colspan="5" class="empty">No projects.</td></tr>'}</tbody></table></div>`;
 document.querySelector('#add').onclick=()=>editProject();
 document.querySelectorAll('[data-view]').forEach(x=>x.onclick=()=>viewProject(ps.find(p=>p.id===x.dataset.view)));
 document.querySelectorAll('[data-edit]').forEach(x=>x.onclick=()=>editProject(x.dataset.edit));
 document.querySelectorAll('[data-delete]').forEach(x=>x.onclick=()=>{
  const p=ps.find(q=>q.id===x.dataset.delete);
  if(confirm('Delete this project?')){data.projects=data.projects.filter(q=>q.id!==x.dataset.delete);logAction(data,session,'Deleted project',p.title);saveData(data);render()}
 });
}
function viewProject(p){
 modal(p.title,`<div class="detail-grid"><div class="detail"><strong>Status</strong>${esc(p.status)}</div><div class="detail"><strong>Budget</strong>${money(p.budget)}</div><div class="detail"><strong>Progress</strong>${esc(p.progress)}%</div><div class="detail"><strong>Location</strong>${esc(p.location)}</div></div>${p.photos&&p.photos.length?`<div class="gallerystrip" style="margin-top:12px">${p.photos.map(u=>`<img src="${u}">`).join('')}</div>`:''}<div class="mapembed-wrap" style="margin-top:12px"><iframe class="mapembed" style="height:200px" loading="lazy" src="${mapsEmbed(p.lat,p.lng,p.location)}"></iframe></div>`,{wide:true});
}
function editProject(id){
 const existing=id?data.projects.find(p=>p.id===id):null;
 const draft={title:'',category:'General',status:'Planned',budget:0,progress:0,location:'',office:'',start:'',target:'',lat:brgy.lat||'',lng:brgy.lng||'',description:'',...(existing||{})};
 draft.photos=(existing&&existing.photos?existing.photos:[]).slice();
 const g=projectFsGroups();
 const body=`
  ${box('Overview','📋',fields(draft,g.overview))}
  ${box('Timeline & Progress','📈',fields(draft,g.progress))}
  ${box('Location & Coordinates','📍',fields(draft,g.loc)+coordToolsHTML(draft.lat,draft.lng))}
  ${box('Photos','🖼️','<div class="photogrid" id="photoGrid"></div>')}
  ${box('Description','📝',fields(draft,g.desc))}
  <div class="actions"><button class="btn primary" id="save">Save Project</button></div>`;
 const e=modal(id?'Edit Project':'Add Project',body,{wide:true});
 renderPhotoGrid(e,draft,'photoGrid');
 wireCoordTools(e,()=>e.querySelector('#f_location')?e.querySelector('#f_location').value:draft.location);
 e.querySelector('#save').onclick=()=>{
  const v=Object.assign({},read(g.overview,e),read(g.progress,e),read(g.loc,e),{description:e.querySelector('#f_description').value,lat:e.querySelector('#f_lat').value,lng:e.querySelector('#f_lng').value,photos:draft.photos});
  v.budget=Math.max(0,Number(v.budget)||0);
  v.progress=Math.max(0,Math.min(100,Number(v.progress)||0));
  if(!v.title.trim()){alert('Project title is required.');return}
  if(id){Object.assign(existing,v);logAction(data,session,'Updated project',`${v.title} — budget ${money(v.budget)}, progress ${v.progress}%`)}
  else{data.projects.push({...v,id:'p'+Date.now(),barangayId:brgy.id});logAction(data,session,'Created project',v.title)}
  saveData(data);e.remove();render();
 };
}

function infraFsGroups(){
 return {
  overview:[{key:'name',label:'Name'},{key:'type',label:'Type'},{key:'status',label:'Status',type:'select',options:['Operational','Under Construction','For Repair','Inactive']},{key:'condition',label:'Condition',type:'select',options:['Good','Fair','Poor']},{key:'dateBuilt',label:'Date Built',type:'date'}],
  loc:[{key:'address',label:'Real Address',full:true}],
  desc:[{key:'description',label:'Description',type:'textarea',full:true}]
 };
}
function infrastructure(c){
 const xs=data.infrastructure.filter(i=>i.barangayId===brgy.id);
 c.innerHTML=`<div class="toolbar"><div><h1>Infrastructure</h1><p class="muted">Manage facilities, roads, drainage, seawalls, halls and other assets.</p></div><button class="btn primary" id="add">+ Add Infrastructure</button></div><div class="grid">${xs.map(i=>{const hasPhoto=i.photos&&i.photos.length;return `<article class="card" style="padding:0;overflow:hidden"><div class="pcover ${hasPhoto?'':'ph'}" ${hasPhoto?`style="background-image:url('${i.photos[0]}')"`:''}>${hasPhoto?'':'<span class="phicon">🏢</span>'}</div><div class="pbody" style="padding:18px"><span class="badge">${esc(i.type)}</span><h3>${esc(i.name)}</h3><p class="muted">${esc(i.description)}</p><p class="muted" style="font-size:13px">${esc(i.address)}</p><div class="row"><span class="badge green">${esc(i.status)}</span></div><div class="actions"><button class="btn small" data-edit="${i.id}">Edit</button><button class="btn small danger" data-delete="${i.id}">Delete</button></div></div></article>`}).join('')||'<div class="card empty">No infrastructure records.</div>'}</div>`;
 document.querySelector('#add').onclick=()=>editInfra();
 document.querySelectorAll('[data-edit]').forEach(x=>x.onclick=()=>editInfra(x.dataset.edit));
 document.querySelectorAll('[data-delete]').forEach(x=>x.onclick=()=>{
  const i=xs.find(q=>q.id===x.dataset.delete);
  if(confirm('Delete this infrastructure record?')){data.infrastructure=data.infrastructure.filter(q=>q.id!==x.dataset.delete);logAction(data,session,'Deleted infrastructure',i.name);saveData(data);render()}
 });
}
function editInfra(id){
 const existing=id?data.infrastructure.find(i=>i.id===id):null;
 const draft={name:'',type:'Government Facility',status:'Operational',condition:'Good',description:'',address:brgy.address,lat:brgy.lat||'',lng:brgy.lng||'',dateBuilt:'',...(existing||{})};
 draft.photos=(existing&&existing.photos?existing.photos:[]).slice();
 const g=infraFsGroups();
 const body=`
  ${box('Overview','📋',fields(draft,g.overview))}
  ${box('Location & Coordinates','📍',fields(draft,g.loc)+coordToolsHTML(draft.lat,draft.lng))}
  ${box('Photos','🖼️','<div class="photogrid" id="photoGrid"></div>')}
  ${box('Description','📝',fields(draft,g.desc))}
  <div class="actions"><button class="btn primary" id="save">Save</button></div>`;
 const e=modal(id?'Edit Infrastructure':'Add Infrastructure',body,{wide:true});
 renderPhotoGrid(e,draft,'photoGrid');
 wireCoordTools(e,()=>e.querySelector('#f_address')?e.querySelector('#f_address').value:draft.address);
 e.querySelector('#save').onclick=()=>{
  const v=Object.assign({},read(g.overview,e),read(g.loc,e),{description:e.querySelector('#f_description').value,lat:e.querySelector('#f_lat').value,lng:e.querySelector('#f_lng').value,photos:draft.photos});
  if(!v.name.trim()){alert('Name is required.');return}
  if(id){Object.assign(existing,v);logAction(data,session,'Updated infrastructure',v.name)}
  else{data.infrastructure.push({...v,id:'i'+Date.now(),barangayId:brgy.id});logAction(data,session,'Created infrastructure',v.name)}
  saveData(data);e.remove();render();
 };
}

function records(c,type,title,desc,fs){
 const xs=data[type].filter(x=>x.barangayId===brgy.id);
 c.innerHTML=`<div class="toolbar"><div><h1>${title}</h1><p class="muted">${desc}</p></div><button class="btn primary" id="add">+ Add</button></div><div class="grid">${xs.map(x=>`<article class="card"><span class="badge">${esc(x.date||x.severity||'')}</span>${x.status?` <span class="badge ${x.status==='Published'||x.status==='Active'?'green':'gold'}">${esc(x.status)}</span>`:''}<h3>${esc(x.title)}</h3><p class="muted">${esc(x.content)}</p><div class="actions"><button class="btn small" data-edit="${x.id}">Edit</button><button class="btn small danger" data-delete="${x.id}">Delete</button></div></article>`).join('')||'<div class="card empty">No records.</div>'}</div>`;
 document.querySelector('#add').onclick=()=>editRecord(type,fs,title);
 document.querySelectorAll('[data-edit]').forEach(x=>x.onclick=()=>editRecord(type,fs,title,x.dataset.edit));
 document.querySelectorAll('[data-delete]').forEach(x=>x.onclick=()=>{
  const rec=xs.find(q=>q.id===x.dataset.delete);
  if(confirm('Delete this record?')){data[type]=data[type].filter(q=>q.id!==x.dataset.delete);logAction(data,session,'Deleted '+title.toLowerCase(),rec.title);saveData(data);render()}
 });
}
function editRecord(type,fs,title,id){
 const old=id?data[type].find(x=>x.id===id):{};
 const e=modal(id?'Edit Record':'Add Record',box('Details','📝',fields(old,fs))+`<div class="actions"><button class="btn primary" id="save">Save</button></div>`,{wide:true});
 e.querySelector('#save').onclick=()=>{
  const v=read(fs,e);
  if(!v.title||!v.title.trim()){alert('Title is required.');return}
  if(id){Object.assign(old,v);logAction(data,session,'Updated '+title.toLowerCase(),v.title)}
  else{data[type].push({...v,id:(type==='announcements'?'a':'e')+Date.now(),barangayId:brgy.id});logAction(data,session,'Created '+title.toLowerCase(),v.title)}
  saveData(data);e.remove();render();
 };
}
function engineering(c){
 const ps=data.projects.filter(p=>p.barangayId===brgy.id);
 const inf=data.infrastructure.filter(i=>i.barangayId===brgy.id);
 const reports=data.reports.filter(r=>r.barangayId===brgy.id);
 const avg=inf.length?Math.round(inf.reduce((a,i)=>a+Number(i.healthScore||80),0)/inf.length):0;
 c.innerHTML=`<div class="toolbar"><div><h1>Civil Engineering Hub</h1><p class="muted">Use this workspace to monitor infrastructure condition, project progress, risk and engineering service needs for ${esc(brgy.name)}.</p></div><button class="btn primary" id="openTools">Open Engineering Calculators</button></div>
 <div class="grid4"><div class="card stat grad-a"><div class="number">${inf.length}</div><div class="label">Infrastructure Assets</div></div><div class="card stat grad-b"><div class="number">${avg}</div><div class="label">Infrastructure Health Index</div></div><div class="card stat grad-c"><div class="number">${ps.length}</div><div class="label">Projects Monitored</div></div><div class="card stat grad-d"><div class="number">${reports.filter(r=>r.status!=='Resolved').length}</div><div class="label">Open Reports</div></div></div>
 <div class="grid2" style="margin-top:18px"><div class="card"><h3>Infrastructure Condition & Risk</h3><p class="muted">Assign a health score and risk level to each asset. These values are decision-support indicators, not a substitute for a professional engineering assessment.</p><div class="table-wrap"><table class="table"><thead><tr><th>Asset</th><th>Health</th><th>Risk</th><th>Action</th></tr></thead><tbody>${inf.map(i=>`<tr><td>${esc(i.name)}</td><td><b>${Number(i.healthScore||80)}/100</b></td><td><span class="badge ${i.risk==='High'?'red':i.risk==='Medium'?'gold':'green'}">${esc(i.risk||'Low')}</span></td><td><button class="btn small" data-inspect="${i.id}">Inspect</button></td></tr>`).join('')||'<tr><td colspan="4" class="empty">No infrastructure assets yet.</td></tr>'}</tbody></table></div></div>
 <div class="card"><h3>Engineering Service Requests</h3><p class="muted">Track community needs that may require qualified professionals.</p><div class="grid" style="grid-template-columns:1fr"><div class="fbox"><b>📐 Surveying & GIS</b><p class="muted">Topographic/site mapping and GIS support.</p></div><div class="fbox"><b>🏗️ Construction Monitoring</b><p class="muted">Progress documentation and site observations.</p></div><div class="fbox"><b>📊 Quantity & Cost Support</b><p class="muted">Preliminary quantities and cost planning.</p></div><div class="fbox"><b>🧱 Infrastructure Assessment</b><p class="muted">Condition assessment through qualified professionals.</p></div></div></div></div>`;
 document.querySelector('#openTools').onclick=()=>BI_ENGINEERING.openHub();
 document.querySelectorAll('[data-inspect]').forEach(btn=>btn.onclick=()=>{const i=inf.find(x=>x.id===btn.dataset.inspect);const e=document.createElement('div');e.className='modal-backdrop open';e.innerHTML=`<div class="modal"><div class="modal-head"><h2>Inspect ${esc(i.name)}</h2><button class="btn small" data-close>✕</button></div><div class="modal-body"><div class="form-grid"><div class="field"><label>Health Score (0–100)</label><input id="hs" type="number" min="0" max="100" value="${Number(i.healthScore||80)}"></div><div class="field"><label>Risk</label><select id="rk"><option>Low</option><option>Medium</option><option>High</option></select></div><div class="field full"><label>Inspection Notes</label><textarea id="notes">${esc(i.inspectionNotes||'')}</textarea></div></div><div class="actions"><button class="btn primary" id="saveInspect">Save Inspection</button></div></div></div>`;document.body.appendChild(e);e.querySelector('#rk').value=i.risk||'Low';e.addEventListener('click',ev=>{if(ev.target===e||ev.target.closest('[data-close]'))e.remove()});e.querySelector('#saveInspect').onclick=()=>{i.healthScore=Math.max(0,Math.min(100,Number(e.querySelector('#hs').value||0)));i.risk=e.querySelector('#rk').value;i.inspectionNotes=e.querySelector('#notes').value.trim();i.lastInspection=new Date().toISOString().slice(0,10);logAction(data,session,'Updated infrastructure inspection',i.name);saveData(data);e.remove();render()};});
}

function announcements(c){records(c,'announcements','Announcements','Publish, edit and unpublish citizen notices.',[{key:'title',label:'Title'},{key:'category',label:'Category'},{key:'date',label:'Publish Date',type:'date'},{key:'status',label:'Status',type:'select',options:['Published','Draft']},{key:'content',label:'Content',type:'textarea',full:true}])}
function emergency(c){records(c,'emergencies','Emergency Information','Publish current emergency guidance and mark resolved when over.',[{key:'title',label:'Title'},{key:'severity',label:'Severity',type:'select',options:['Information','Warning','Critical']},{key:'status',label:'Status',type:'select',options:['Active','Resolved']},{key:'location',label:'Affected Location'},{key:'instructions',label:'Instructions',type:'textarea',full:true},{key:'content',label:'Description',type:'textarea',full:true}])}

function reports(c){
 const xs=data.reports.filter(r=>r.barangayId===brgy.id);
 const statusClass=r=>r.status==='Resolved'?'resolved':r.status==='In Progress'?'progress':r.status==='Under Review'?'review':'open';
 c.innerHTML=`<div class="toolbar"><div><h1>Citizen Reports</h1><p class="muted">Review concerns, update status, reply to citizens, or remove a report when appropriate.</p></div></div>
 <div class="table-wrap"><table class="table"><thead><tr><th>Reference</th><th>Issue</th><th>Location</th><th>Submitted By</th><th>Status</th><th>Replies</th><th>Actions</th></tr></thead><tbody>
 ${xs.map(r=>`<tr><td><b>${esc(r.ref||r.id)}</b></td><td>${esc(r.type)}</td><td>${esc(r.location)}</td><td>${esc(r.userName||'Citizen')}</td><td><span class="dot ${statusClass(r)}"></span>${esc(r.status)}</td><td>${(r.responses||[]).length}</td><td><div class="actions"><select data-report="${esc(r.id)}" aria-label="Update status for ${esc(r.ref||r.id)}"><option ${r.status==='Submitted'?'selected':''}>Submitted</option><option ${r.status==='Under Review'?'selected':''}>Under Review</option><option ${r.status==='In Progress'?'selected':''}>In Progress</option><option ${r.status==='Resolved'?'selected':''}>Resolved</option></select><button class="btn small primary" data-reply="${esc(r.id)}">Reply</button><button class="btn small danger" data-delete-report="${esc(r.id)}">Delete</button></div></td></tr>`).join('')||'<tr><td colspan="7" class="empty">No reports yet.</td></tr>'}
 </tbody></table></div>`;
 document.querySelectorAll('[data-report]').forEach(x=>x.onchange=()=>{const r=data.reports.find(q=>q.id===x.dataset.report);if(!r)return;r.status=x.value;logAction(data,session,'Updated report status',`${r.ref} → ${x.value}`);saveData(data);render();});
 document.querySelectorAll('[data-reply]').forEach(x=>x.onclick=()=>openReportReply(x.dataset.reply));
 document.querySelectorAll('[data-delete-report]').forEach(x=>x.onclick=()=>{const r=data.reports.find(q=>q.id===x.dataset.deleteReport);if(!r)return;if(!confirm(`Delete report ${r.ref||r.id}? This removes its photos and conversation permanently from this browser prototype.`))return;data.reports=data.reports.filter(q=>q.id!==r.id);logAction(data,session,'Deleted citizen report',r.ref||r.id);saveData(data);render();});
}

function openReportReply(id){
 const r=data.reports.find(q=>q.id===id); if(!r)return;
 if(!Array.isArray(r.responses))r.responses=[];
 const thread=r.responses.map(v=>`<div class="detail reply-row" style="margin-bottom:10px"><div style="display:flex;justify-content:space-between;gap:10px;align-items:flex-start"><div><strong>${esc(v.authorRole==='barangay_admin'?'Barangay Admin':'Citizen')}</strong><div>${esc(v.message)}</div><small class="muted">${esc(new Date(v.date).toLocaleString())}</small></div>${v.authorRole==='barangay_admin'?`<button class="btn small danger" data-delete-reply="${esc(v.id)}">Delete</button>`:''}</div></div>`).join('')||'<p class="muted">No replies yet. Send the first response to this citizen.</p>';
 const e=modal(`Reply to ${r.ref||r.id}`,`
  <div class="notice"><b>${esc(r.type)}</b> — ${esc(r.location)}<br>${esc(r.description||'No description provided.')}</div>
  ${r.photos&&r.photos.length?gallery(r.photos):''}
  <h3 style="margin-top:18px">Conversation</h3><div>${thread}</div>
  <div class="field" style="margin-top:16px"><label>Reply to Citizen</label><textarea id="reportReply" rows="5" placeholder="Write a clear update, request for information, or resolution message..."></textarea></div>
  <div class="actions" style="justify-content:flex-end"><button class="btn primary" id="sendReportReply">Send Reply</button></div>`,{wide:true});
 e.querySelectorAll('[data-delete-reply]').forEach(btn=>btn.onclick=()=>{if(!confirm('Delete this reply from the conversation?'))return;r.responses=r.responses.filter(v=>v.id!==btn.dataset.deleteReply);logAction(data,session,'Deleted citizen report reply',`${r.ref}: ${btn.dataset.deleteReply}`);saveData(data);e.remove();openReportReply(id);});
 e.querySelector('#sendReportReply').onclick=()=>{const message=e.querySelector('#reportReply').value.trim();if(!message){alert('Please enter a reply before sending.');return}r.responses.push({id:'resp'+Date.now(),authorRole:'barangay_admin',authorId:session.userId,author:session.name,message,date:new Date().toISOString()});logAction(data,session,'Replied to citizen report',`${r.ref}: ${message.slice(0,100)}`);saveData(data);e.remove();render();};
}

function partners(c){
 const cats=['Roofing Services','Plumbing','Electrical','Construction Services','Masonry & Concrete','Carpentry','Welding & Metalworks','Surveying & GIS','Engineering Consultancy','Equipment Rental','Drainage & Waterworks','Painting & Finishing','Other'];
 const xs=(data.contractorPartners||[]).filter(x=>x.barangayId===brgy.id);
 c.innerHTML=`<div class="toolbar"><div><h1>Partner Contractors & Engineering Services</h1><p class="muted">Maintain a trusted local directory of partner companies and service providers that registered citizens can consult when they need repairs, construction, engineering, or technical services.</p></div><button class="btn primary" id="addPartner">+ Add Partner</button></div>
 <div class="service-filter" style="margin-bottom:16px"><select id="partnerFilter"><option>All Services</option>${cats.map(x=>`<option>${esc(x)}</option>`).join('')}</select></div>
 <div class="grid3" id="partnerGrid">${xs.map(x=>partnerCard(x,true)).join('')||'<div class="card empty">No partner services have been added yet.</div>'}</div>`;
 const filterEl=c.querySelector('#partnerFilter');const grid=c.querySelector('#partnerGrid');
 filterEl.onchange=()=>{const v=filterEl.value;grid.innerHTML=xs.filter(x=>v==='All Services'||x.category===v).map(x=>partnerCard(x,true)).join('')||'<div class="card empty">No partners in this category.</div>';bindPartnerActions();};
 c.querySelector('#addPartner').onclick=()=>editPartner();bindPartnerActions();
 function bindPartnerActions(){grid.querySelectorAll('[data-edit-partner]').forEach(b=>b.onclick=()=>editPartner(b.dataset.editPartner));grid.querySelectorAll('[data-delete-partner]').forEach(b=>b.onclick=()=>{const x=data.contractorPartners.find(q=>q.id===b.dataset.deletePartner);if(!x||!confirm(`Delete ${x.companyName} from the partner directory?`))return;data.contractorPartners=data.contractorPartners.filter(q=>q.id!==x.id);logAction(data,session,'Deleted partner service',x.companyName);saveData(data);render();});}
 function partnerCard(x,admin){return `<article class="card partner-card">${x.logo?`<div class="partner-logo"><img src="${x.logo}" alt=""></div>`:`<div class="partner-logo fallback">🤝</div>`}<span class="badge blue">${esc(x.category)}</span>${x.verified?'<span class="badge green" style="margin-left:6px">Verified Partner</span>':''}<h3>${esc(x.companyName)}</h3><p class="muted">${esc(x.services||x.description||'Engineering and contracting services.')}</p><div class="partner-meta"><span>📍 ${esc(x.address||'Local service area')}</span>${x.phone?`<span>☎ ${esc(x.phone)}</span>`:''}${x.email?`<span>✉ ${esc(x.email)}</span>`:''}</div>${admin?`<div class="actions"><button class="btn small" data-edit-partner="${esc(x.id)}">Edit</button><button class="btn small danger" data-delete-partner="${esc(x.id)}">Delete</button></div>`:`<div class="actions"><button class="btn small primary" data-contact-partner="${esc(x.id)}">View Contact</button></div>`}</article>`}
 function editPartner(id){
  const old=id?(data.contractorPartners||[]).find(x=>x.id===id):null;const d={companyName:'',category:'Construction Services',services:'',description:'',address:brgy.address,phone:'',email:'',website:'',verified:true,logo:null,...(old||{})};
  const body=`${box('Business Information','🤝',`<div class="form-grid"><div class="field"><label>Company / Service Provider</label><input id="pn" value="${esc(d.companyName)}"></div><div class="field"><label>Service Category</label><select id="pc">${cats.map(x=>`<option ${d.category===x?'selected':''}>${esc(x)}</option>`).join('')}</select></div><div class="field full"><label>Services Offered</label><input id="ps" placeholder="e.g. roof repair, re-roofing, gutters" value="${esc(d.services)}"></div><div class="field full"><label>Description</label><textarea id="pd">${esc(d.description)}</textarea></div></div>`)}${box('Contact & Verification','📞',`<div class="form-grid"><div class="field"><label>Address / Service Area</label><input id="pa" value="${esc(d.address)}"></div><div class="field"><label>Phone</label><input id="pp" value="${esc(d.phone)}"></div><div class="field"><label>Email</label><input id="pe" value="${esc(d.email)}"></div><div class="field"><label>Website / Page</label><input id="pw" value="${esc(d.website)}"></div><div class="field full"><label class="checkrow"><input id="pv" type="checkbox" ${d.verified?'checked':''}> Mark as Barangay Partner / Verified</label></div></div>`)}<div class="actions"><button class="btn primary" id="savePartner">Save Partner</button></div>`;
  const e=modal(id?'Edit Partner':'Add Partner',body,{wide:true});
  e.querySelector('#savePartner').onclick=()=>{const companyName=e.querySelector('#pn').value.trim();if(!companyName){alert('Company name is required.');return}const v={companyName,category:e.querySelector('#pc').value,services:e.querySelector('#ps').value.trim(),description:e.querySelector('#pd').value.trim(),address:e.querySelector('#pa').value.trim(),phone:e.querySelector('#pp').value.trim(),email:e.querySelector('#pe').value.trim(),website:e.querySelector('#pw').value.trim(),verified:e.querySelector('#pv').checked,logo:d.logo,barangayId:brgy.id};if(id)Object.assign(old,v);else data.contractorPartners.push({...v,id:'cp'+Date.now()});logAction(data,session,id?'Updated partner service':'Added partner service',companyName);saveData(data);e.remove();render();};
 }
}

function audit(c){
 const logs=(data.auditLog||[]).filter(l=>l.barangayId===brgy.id);
 c.innerHTML=`<div class="toolbar"><div><h1>Audit Log</h1><p class="muted">A record of who changed what, for accountability.</p></div></div><div class="table-wrap"><table class="table"><thead><tr><th>Date</th><th>Administrator</th><th>Action</th><th>Details</th></tr></thead><tbody>${logs.map(l=>`<tr><td>${esc(new Date(l.date).toLocaleString())}</td><td>${esc(l.actor)}</td><td>${esc(l.action)}</td><td>${esc(l.details||'')}</td></tr>`).join('')||'<tr><td colspan="4" class="empty">No activity recorded yet.</td></tr>'}</tbody></table></div>`;
}

function exportBackup(){const blob=new Blob([JSON.stringify(data,null,2)],{type:'application/json'});const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=`barangayinfra-${brgy.name.toLowerCase().replace(/\s+/g,'-')}-backup.json`;a.click();URL.revokeObjectURL(a.href)}
function importBackup(e){
 const f=e.target.files[0];if(!f)return;
 const r=new FileReader();
 r.onload=()=>{
  try{
   const x=JSON.parse(r.result);
   if(!x.barangays||!x.projects||!x.users)throw Error();
   const own=x.barangays.find(q=>q.id===brgy.id);
   if(!own)throw Error();
   localStorage.setItem(BI.KEY,JSON.stringify(x));
   alert('Backup imported.');location.reload();
  }catch(err){alert('Invalid backup file, or it does not contain a record for this barangay.')}
 };
 r.readAsText(f);
}
render();
})();
