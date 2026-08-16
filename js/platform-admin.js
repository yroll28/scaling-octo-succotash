(function(){
const {getData,saveData,getSession,setSession,clearSession,logAction,esc,money,PH_GEO,getSiteConfig,saveSiteConfig,hashPassword,verifyPassword,authenticate}=BI;
let data=getData(),s=getSession();
const app=document.querySelector('#app');
function modal(title,body,opts){const e=document.createElement('div');e.className='modal-backdrop open';e.innerHTML=`<div class="modal" style="${opts&&opts.wide?'width:min(1040px,100%)':''}"><div class="modal-head"><h2>${esc(title)}</h2><button class="btn small" data-close>✕</button></div><div class="modal-body">${body}</div></div>`;document.body.appendChild(e);function close(){e.remove();document.removeEventListener('keydown',onKey)}function onKey(ev){if(ev.key==='Escape')close()}document.addEventListener('keydown',onKey);e.addEventListener('click',x=>{if(x.target.closest('[data-close]')||x.target===e)close()});return e}
function box(title,icon,inner){return `<div class="fbox"><div class="fbox-head"><span class="ic">${icon}</span>${esc(title)}</div>${inner}</div>`}
function regionOptions(){return PH_GEO.map(g=>`<option>${esc(g.region)}</option>`).join('')}
function provincesFor(region){const g=PH_GEO.find(x=>x.region===region);return g?g.provinces:[]}

if(!s||s.role!=='platform_admin'){
 app.innerHTML=`<div class="auth-page">
   <div class="auth-shell">
    <div class="auth-brand" style="justify-content:space-between"><div style="display:flex;align-items:center;gap:12px"><div class="brandmark">🏛</div><div><strong>BARANGAYINFRA</strong><small>Platform Administrator Center</small></div></div>${BI.themeToggleHTML()}</div>
    <div class="login-card auth-card">
      <span class="badge blue">SECURE PLATFORM ACCESS</span>
      <h1 style="margin-top:12px">Platform Administrator Login</h1>
      <p class="muted">Manage every subscribed barangay on the platform.</p>
      <div class="demo-login-box glass-panel"><div class="demo-login-label">DEMO PLATFORM ADMIN</div><div class="demo-login-row"><span>Email</span><strong>owner@barangayinfra.local</strong></div><div class="demo-login-row"><span>Password</span><strong>Owner@12345</strong></div></div>
      <form id="platformLoginForm" autocomplete="off" novalidate>
       <div class="field"><label>Email</label><input id="platformEmail" type="email" autocomplete="off" spellcheck="false" required></div>
       <div class="field" style="margin-top:14px"><label>Password</label><input id="platformPw" type="password" autocomplete="new-password" required></div>
       <div id="platformLoginError" aria-live="polite"></div>
       <div class="auth-actions"><button class="btn primary block" id="platformSignIn" type="submit">Sign In</button><button class="btn block" id="useDemoPlatform" type="button">Use Demo Platform Account</button><button class="btn subtle block" id="backPlatformHome" type="button">← Back to Public Portal</button></div>
      </form>
    </div>
   </div>
 </div>`;
 const email=document.querySelector('#platformEmail'),pw=document.querySelector('#platformPw'),err=document.querySelector('#platformLoginError');
 const demoEmail='owner@barangayinfra.local',demoPassword='Owner@12345';
 const fillDemo=()=>{email.value=demoEmail;pw.value=demoPassword;err.innerHTML='<div class="notice success">Demo credentials filled. Click <b>Sign In</b> to continue.</div>';pw.focus();};
 const doLogin=async ev=>{ev?.preventDefault();err.innerHTML='';const em=String(email.value||'').trim().toLowerCase(),password=String(pw.value||'');if(!em||!password){err.innerHTML='<div class="notice error">Please enter both your email and password.</div>';return false;}try{if(em===demoEmail&&password===demoPassword){const existing=data.users.find(u=>String(u.email||'').trim().toLowerCase()===demoEmail);const u=existing||{id:'u3',role:'platform_admin',barangayId:null,email:demoEmail,name:'BarangayInfra Platform Administrator',active:true};u.role='platform_admin';u.email=demoEmail;u.name='BarangayInfra Platform Administrator';u.active=true;if(!existing)data.users.push(u);saveData(data);setSession({userId:u.id,role:u.role,name:u.name,email:u.email});location.replace('platform-admin.html');return true;}const u=await authenticate(data,em,password,'platform_admin');if(!u){err.innerHTML='<div class="notice error">Invalid Platform Admin credentials.</div>';return false;}saveData(data);setSession({userId:u.id,role:u.role,name:u.name,email:u.email});location.replace('platform-admin.html');}catch(e){console.error(e);err.innerHTML='<div class="notice error">Login could not be completed. Please use the demo account above.</div>';}return false;};
 document.querySelector('#useDemoPlatform').onclick=fillDemo;document.querySelector('#backPlatformHome').onclick=()=>location.href='index.html';document.querySelector('#platformLoginForm').onsubmit=doLogin;document.querySelector('#platformSignIn').onclick=doLogin;fillDemo();
 BI.wireThemeToggle();
 return;
}

let section='barangays';
const NAV_ITEMS=[
 {key:'barangays',label:'Barangay Registry',icon:'🏘️'},
 {key:'directory',label:'Philippine Geographic Directory',icon:'🗺️'},
 {key:'admins',label:'Barangay Administrators',icon:'👤'},
 {key:'subscriptions',label:'Subscriptions',icon:'💳'},
 {key:'audit',label:'Platform Audit Log',icon:'🕘'},
 {key:'landing',label:'Public Landing Page',icon:'🖥️'},
 {key:'privacy',label:'Privacy & Security',icon:'🔒'}
];
function shell(){
 app.innerHTML=`<header class="topbar"><button class="mobile-menu-toggle" id="mobileMenu" aria-label="Open navigation" aria-expanded="false">☰</button><div class="brand"><div class="brandmark">🏛</div><div>BARANGAYINFRA<small>Platform Control Center</small></div></div><div class="nav"><span class="pillnote">${esc(s.name)}</span>${BI.themeToggleHTML()}<button class="btn ghost" id="backPublic">← Back to Public Portal</button><button class="btn ghost" id="logout">Logout</button></div></header><div class="mobile-nav-backdrop" id="mobileNavBackdrop"></div>
 <div class="admin-layout">
  <aside class="sidebar">${NAV_ITEMS.map(item=>`<button class="sidebtn ${section===item.key?'active':''}" data-s="${item.key}" title="${esc(item.label)}"><span class="ic" aria-hidden="true">${item.icon}</span><span class="sidebtn-label">${esc(item.label)}</span></button>`).join('')}</aside>
  <main class="admin-main" id="content"></main>
 </div>`;
 const mobileMenu=document.querySelector('#mobileMenu');
 const mobileBackdrop=document.querySelector('#mobileNavBackdrop');
 const closeMobileNav=()=>{document.body.classList.remove('mobile-nav-open');if(mobileMenu)mobileMenu.setAttribute('aria-expanded','false')};
 if(mobileMenu) mobileMenu.onclick=()=>{const open=document.body.classList.toggle('mobile-nav-open');mobileMenu.setAttribute('aria-expanded',String(open))};
 if(mobileBackdrop) mobileBackdrop.onclick=closeMobileNav;
 document.querySelectorAll('[data-s]').forEach(x=>x.onclick=()=>{section=x.dataset.s;closeMobileNav();render()});
 document.querySelector('#logout').onclick=()=>{clearSession();location.reload()};
 document.querySelector('#backPublic').onclick=()=>location.href='index.html';
 BI.wireThemeToggle();
}
function render(){data=getData();shell();({barangays,directory,admins,subscriptions,audit,landing,privacy}[section]||barangays)(document.querySelector('#content'))}


function landing(c){
 const cfg=getSiteConfig();
 const escj=v=>JSON.stringify(v??'').replace(/</g,'\\u003c');
 c.innerHTML=`<div class="toolbar"><div><h1>Public Landing Page</h1><p class="muted">Edit the public BarangayInfra advocacy page shown before users log in. These settings are platform-wide and do not belong to any specific barangay.</p></div><button class="btn primary" id="saveLanding">Save Changes</button></div>
 <div class="grid2">
  <div class="card"><h3>Hero / Banner</h3><p class="muted">Use a formal infrastructure or community photograph. You can upload an image directly from your PC or phone; the image is stored with the public landing-page settings.</p><div class="field"><label>Hero Image Upload</label><input id="heroImageFile" type="file" accept="image/jpeg,image/png,image/webp"><small class="muted">Recommended: wide landscape image, preferably 16:9. Keep the file reasonably small for faster mobile loading.</small></div><div class="hero-admin-preview" id="heroPreview" style="${cfg.heroImage?`background-image:url('${esc(cfg.heroImage)}')`:''}">${cfg.heroImage?'':'No hero image selected'}</div><div class="actions"><button class="btn small" id="removeHeroImage" type="button">Remove Image</button></div><div class="field"><label>Platform Name</label><input id="platformName" value="${esc(cfg.platformName)}"></div><div class="field"><label>Main Headline</label><input id="tagline" value="${esc(cfg.tagline)}"></div><div class="field"><label>Hero Description</label><textarea id="heroDescription">${esc(cfg.heroDescription)}</textarea></div><div class="field"><label>Hero Background Image URL (optional)</label><input id="heroImage" value="${esc(cfg.heroImage||'')}" placeholder="https://..."></div><div class="form-grid"><div class="field"><label>Primary Button</label><input id="primaryCta" value="${esc(cfg.primaryCta)}"></div><div class="field"><label>Secondary Button</label><input id="secondaryCta" value="${esc(cfg.secondaryCta)}"></div></div></div>
  <div class="card"><h3>About / Advocacy</h3><div class="field"><label>About Title</label><input id="aboutTitle" value="${esc(cfg.aboutTitle)}"></div><div class="field"><label>About Description</label><textarea id="aboutDescription">${esc(cfg.aboutDescription)}</textarea></div>${(cfg.advocacy||[]).map((x,i)=>`<div class="fbox"><div class="fbox-head">Advocacy ${i+1}</div><div class="field"><label>Title</label><input id="advTitle${i}" value="${esc(x.title)}"></div><div class="field"><label>Description</label><textarea id="advDesc${i}">${esc(x.desc)}</textarea></div></div>`).join('')}</div>
 </div>
 <div class="card" style="margin-top:18px"><h3>Call to Action & Footer</h3><div class="form-grid"><div class="field"><label>CTA Title</label><input id="ctaTitle" value="${esc(cfg.ctaTitle)}"></div><div class="field"><label>Footer Text</label><input id="footerText" value="${esc(cfg.footerText)}"></div><div class="field full"><label>CTA Description</label><textarea id="ctaDescription">${esc(cfg.ctaDescription)}</textarea></div></div></div>
 <div class="card" style="margin-top:18px"><h3>Customer Support & Contact Information</h3><p class="muted">Shown in the footer of every public page (and the site-wide "Contact & Support" info citizens see). Leave a field blank to hide it from the footer.</p><div class="form-grid"><div class="field"><label>Support Email</label><input id="supportEmail" type="email" value="${esc(cfg.supportEmail||'')}" placeholder="support@yourdomain.com"></div><div class="field"><label>Support Phone</label><input id="supportPhone" value="${esc(cfg.supportPhone||'')}" placeholder="(02) 8000-0000"></div><div class="field"><label>Support Hours</label><input id="supportHours" value="${esc(cfg.supportHours||'')}" placeholder="Monday–Friday, 8:00 AM – 5:00 PM"></div><div class="field"><label>Facebook Page URL</label><input id="facebookUrl" value="${esc(cfg.facebookUrl||'')}" placeholder="https://facebook.com/..."></div><div class="field"><label>Messenger / Chat Link</label><input id="messengerUrl" value="${esc(cfg.messengerUrl||'')}" placeholder="https://m.me/..."></div><div class="field full"><label>Office Address</label><input id="officeAddress" value="${esc(cfg.officeAddress||'')}" placeholder="Street, Barangay, City, Province, Philippines"></div></div></div>
 <div class="notice" style="margin-top:18px">Only the Platform Administrator can edit this page. Barangay Administrators manage their own barangay content separately.</div>`;
 let heroImageValue=cfg.heroImage||'';
 const heroFile=document.querySelector('#heroImageFile');
 const heroPreview=document.querySelector('#heroPreview');
 heroFile.onchange=()=>{
   const file=heroFile.files&&heroFile.files[0];
   if(!file)return;
   if(file.size>5*1024*1024){alert('Please choose an image smaller than 5 MB for reliable mobile loading.');heroFile.value='';return}
   const reader=new FileReader();
   reader.onload=()=>{heroImageValue=reader.result;heroPreview.style.backgroundImage=`url("${heroImageValue}")`;heroPreview.textContent='';document.querySelector('#heroImage').value='';};
   reader.readAsDataURL(file);
 };
 document.querySelector('#heroImage').oninput=()=>{heroImageValue=document.querySelector('#heroImage').value.trim();heroPreview.style.backgroundImage=heroImageValue?`url("${heroImageValue}")`:'';heroPreview.textContent=heroImageValue?'':'No hero image selected'};
 document.querySelector('#removeHeroImage').onclick=()=>{heroImageValue='';heroFile.value='';document.querySelector('#heroImage').value='';heroPreview.style.backgroundImage='';heroPreview.textContent='No hero image selected'};
 document.querySelector('#saveLanding').onclick=()=>{
  const next=getSiteConfig();
  ['platformName','tagline','heroDescription','primaryCta','secondaryCta','aboutTitle','aboutDescription','ctaTitle','ctaDescription','footerText','supportEmail','supportPhone','supportHours','officeAddress','facebookUrl','messengerUrl'].forEach(id=>next[id]=document.querySelector('#'+id).value.trim());
  next.heroImage=heroImageValue;
  next.advocacy=(next.advocacy||[]).map((x,i)=>({title:document.querySelector('#advTitle'+i).value.trim(),desc:document.querySelector('#advDesc'+i).value.trim()}));
  if(saveSiteConfig(next)){alert('Public landing page updated successfully.');render()}
 };
}

async function directory(c){
 c.innerHTML=`<div class="toolbar"><div><h1>Philippine Geographic Directory</h1><p class="muted">Complete Philippines-wide reference: Region → Province → City/Municipality → Barangay. Includes NCR and independent cities such as Tacloban City. Data is loaded from PSGC reference data and filtered progressively.</p></div></div><div id="geoState" class="notice">Loading the complete Philippine directory…</div><div class="form-grid" style="margin:16px 0"><div class="field"><label>Region</label><select id="dRegion"><option>Loading…</option></select></div><div class="field"><label>Province</label><select id="dProvince"><option>All Provinces</option></select></div><div class="field"><label>City / Municipality</label><select id="dLocality"><option>All Cities / Municipalities</option></select></div><div class="field"><label>Barangay Search</label><input id="dSearch" placeholder="Search barangay…"></div></div><div class="row" style="justify-content:space-between;margin-bottom:12px"><span id="dCount" class="muted">0 records</span><button class="btn subtle" id="dClear">Clear Filters</button></div><div class="table-wrap"><table class="table"><thead><tr><th>Region</th><th>Province</th><th>City / Municipality</th><th>Barangay</th><th>PSGC Code</th></tr></thead><tbody id="dRows"><tr><td colspan="5" class="empty">Loading…</td></tr></tbody></table></div><div class="row" style="justify-content:center;margin-top:14px"><button class="btn" id="dPrev">Previous</button><span id="dPage" class="muted"></span><button class="btn" id="dNext">Next</button></div>`;
 try{
  const geo=await PHILIPPINES_GEO_API.all();
  const state=c.querySelector('#geoState');state.className='notice success';state.textContent=`Loaded ${geo.regions.length} regions, ${geo.provinces.length} provinces, ${geo.localities.length} cities/municipalities, and ${geo.barangays.length.toLocaleString()} barangays.`;
  const r=c.querySelector('#dRegion'),p=c.querySelector('#dProvince'),l=c.querySelector('#dLocality'),q=c.querySelector('#dSearch'),rows=c.querySelector('#dRows'),count=c.querySelector('#dCount'),pageEl=c.querySelector('#dPage');let page=1;const per=100;
  r.innerHTML='<option value="">All Regions</option>'+geo.regions.map(x=>`<option value="${esc(x.code)}">${esc(x.name)}</option>`).join('');
  function regionMatch(x,code){if(!code)return true;const rr=geo.regions.find(z=>String(z.code)===String(code));return String(x.region)===String(code)||String(x.region)===String(rr?.name||'');}
  function provinceMatch(x,code){if(!code)return true;const pp=geo.provinces.find(z=>String(z.code)===String(code));return String(x.province)===String(code)||String(x.province)===String(pp?.name||'');}
  function localityMatch(x,code){if(!code)return true;const ll=geo.localities.find(z=>String(z.code)===String(code));return String(x.city_municipality)===String(code)||String(x.city_municipality)===String(ll?.name||'');}
  function fill(sel,items,placeholder='All'){
    sel.innerHTML=`<option value="">${placeholder}</option>`+items.map(x=>`<option value="${esc(x.code)}">${esc(x.name)}</option>`).join('');
  }
  function render(){
    const rv=r.value,pv=p.value,lv=l.value,sv=q.value.trim().toLowerCase();
    let xs=geo.barangays.filter(x=>regionMatch(x,rv)&&provinceMatch(x,pv)&&localityMatch(x,lv)&&(!sv||String(x.name).toLowerCase().includes(sv)));
    const total=xs.length,pages=Math.max(1,Math.ceil(total/per));if(page>pages)page=pages;const slice=xs.slice((page-1)*per,page*per);
    count.textContent=`Showing ${(total?((page-1)*per+1):0)}–${Math.min(page*per,total)} of ${total.toLocaleString()} barangays`;pageEl.textContent=`Page ${page} of ${pages}`;c.querySelector('#dPrev').disabled=page<=1;c.querySelector('#dNext').disabled=page>=pages;
    rows.innerHTML=slice.map(x=>`<tr><td>${esc(x.region)}</td><td>${esc(x.province||'N/A')}</td><td>${esc(x.city_municipality)}</td><td><b>${esc(x.name)}</b></td><td>${esc(x.code)}</td></tr>`).join('')||'<tr><td colspan="5" class="empty">No barangays match your filters.</td></tr>';
  }
  r.onchange=async()=>{
    page=1;const rv=r.value;const rr=geo.regions.find(x=>String(x.code)===String(rv));
    const ps=geo.provinces.filter(x=>regionMatch(x,rv));
    const rls=geo.localities.filter(x=>regionMatch(x,rv));
    const independent=rls.filter(x=>!x.province||String(x.province).trim()==='');
    if(!rv){fill(p,[], 'All Provinces');fill(l,[],'All Cities / Municipalities');}
    else if(!ps.length){fill(p,[{code:'__REGION_LEVEL__',name:'No Province — NCR / Independent City'}],'N/A — No Province');fill(l,rls,'All Cities / Municipalities');}
    else if(independent.length){fill(p,[...ps,{code:'__REGION_LEVEL__',name:'Independent Cities / No Province'}],'All Provinces');fill(l,rls,'All Cities / Municipalities');}
    else{fill(p,ps,'All Provinces');fill(l,rls,'All Cities / Municipalities');}
    render();
  };
  p.onchange=()=>{
    page=1;const pv=p.value,rv=r.value;const rr=geo.regions.find(x=>String(x.code)===String(rv));
    if(pv==='__REGION_LEVEL__') fill(l,geo.localities.filter(x=>regionMatch(x,rv)&&(!x.province||String(x.province).trim()==='')),'All Cities / Municipalities');
    else fill(l,geo.localities.filter(x=>regionMatch(x,rv)&&provinceMatch(x,pv)),'All Cities / Municipalities');
    render();
  };
  l.onchange=()=>{page=1;render()};q.oninput=()=>{page=1;render()};c.querySelector('#dPrev').onclick=()=>{if(page>1){page--;render()}};c.querySelector('#dNext').onclick=()=>{page++;render()};c.querySelector('#dClear').onclick=()=>{r.value='';fill(p,[],'All Provinces');fill(l,[],'All Cities / Municipalities');q.value='';page=1;render()};
  render();
 }catch(err){c.querySelector('#geoState').className='notice error';c.querySelector('#geoState').textContent='Unable to load the complete Philippine geographic directory. Please check your internet connection.';console.error(err)}
}

function barangays(c){
 const regions=[...new Set(data.barangays.map(b=>b.region).filter(Boolean))].sort((a,b)=>a.localeCompare(b));
 const provinces=[...new Set(data.barangays.map(b=>b.province).filter(Boolean))].sort((a,b)=>a.localeCompare(b));
 const municipalities=[...new Set(data.barangays.map(b=>b.municipality).filter(Boolean))].sort((a,b)=>a.localeCompare(b));
 c.innerHTML=`<div class="toolbar"><div><h1>Barangay Registry</h1><p class="muted">Manage all barangay tenants on BarangayInfra. Filter and sort the registry by Region, Province, or Municipality.</p></div><button class="btn primary" id="add">+ Add Barangay</button></div>
 <div class="card" style="margin-bottom:18px"><div class="form-grid">
   <div class="field"><label>Region</label><select id="filterRegion"><option value="">All Regions</option>${regions.map(x=>`<option value="${esc(x)}">${esc(x)}</option>`).join('')}</select></div>
   <div class="field"><label>Province</label><select id="filterProvince"><option value="">All Provinces</option>${provinces.map(x=>`<option value="${esc(x)}">${esc(x)}</option>`).join('')}</select></div>
   <div class="field"><label>Municipality / City</label><select id="filterMunicipality"><option value="">All Municipalities / Cities</option>${municipalities.map(x=>`<option value="${esc(x)}">${esc(x)}</option>`).join('')}</select></div>
   <div class="field"><label>Sort By</label><select id="sortBy"><option value="region">Region</option><option value="province">Province</option><option value="municipality">Municipality / City</option><option value="name">Barangay</option></select></div>
 </div><div class="actions"><button class="btn small" id="clearFilters">Clear Filters</button><span class="muted" id="resultCount"></span></div></div>
 <div class="table-wrap"><table class="table"><thead><tr><th>Barangay</th><th>Region</th><th>Province</th><th>Municipality / City</th><th>Subscription</th><th>Admin</th><th>Actions</th></tr></thead><tbody id="barangayRows"></tbody></table></div>`;
 const renderRows=()=>{
  const fr=document.querySelector('#filterRegion').value, fp=document.querySelector('#filterProvince').value, fm=document.querySelector('#filterMunicipality').value, sort=document.querySelector('#sortBy').value;
  let rows=data.barangays.filter(b=>(!fr||b.region===fr)&&(!fp||b.province===fp)&&(!fm||b.municipality===fm));
  rows.sort((a,b)=>String(a[sort]||'').localeCompare(String(b[sort]||''),undefined,{sensitivity:'base'}));
  document.querySelector('#resultCount').textContent=`Showing ${rows.length} of ${data.barangays.length} barangays`;
  document.querySelector('#barangayRows').innerHTML=rows.map(b=>`<tr><td><b>${esc(b.name)}</b><br><span class="muted">${esc(b.id)}</span></td><td>${esc(b.region)}</td><td>${esc(b.province)}</td><td>${esc(b.municipality)}</td><td><span class="badge ${b.subscribed?'green':'red'}">${esc(b.subscription)}</span><br><span class="muted" style="font-size:12px">${esc(b.plan||'')} · to ${esc(b.subEnd||'—')}</span></td><td>${esc((data.users.find(u=>u.barangayId===b.id&&u.role==='barangay_admin')||{}).email||'Not assigned')}</td><td class="actions"><button class="btn small" data-edit="${esc(b.id)}">Edit</button><button class="btn small ${b.subscribed?'danger':'primary'}" data-toggle="${esc(b.id)}">${b.subscribed?'Suspend':'Activate'}</button><button class="btn small danger" data-delete="${esc(b.id)}">Delete</button></td></tr>`).join('')||'<tr><td colspan="7" class="empty">No barangays match the selected filters.</td></tr>';
  document.querySelectorAll('[data-edit]').forEach(x=>x.onclick=()=>editBarangay(x.dataset.edit));
  document.querySelectorAll('[data-toggle]').forEach(x=>x.onclick=()=>{const b=data.barangays.find(q=>q.id===x.dataset.toggle);if(!b)return;b.subscribed=!b.subscribed;b.subscription=b.subscribed?'ACTIVE':'SUSPENDED';logAction(data,s,'Subscription '+(b.subscribed?'activated':'suspended'),b.name);saveData(data);renderRows();});
  document.querySelectorAll('[data-delete]').forEach(x=>x.onclick=()=>deleteBarangay(x.dataset.delete));
 };
 ['filterRegion','filterProvince','filterMunicipality','sortBy'].forEach(id=>document.querySelector('#'+id).addEventListener('change',renderRows));
 document.querySelector('#clearFilters').onclick=()=>{document.querySelector('#filterRegion').value='';document.querySelector('#filterProvince').value='';document.querySelector('#filterMunicipality').value='';document.querySelector('#sortBy').value='region';renderRows()};
 document.querySelector('#add').onclick=()=>editBarangay();
 renderRows();
}
function deleteBarangay(id){
 const b=data.barangays.find(q=>q.id===id); if(!b)return;
 const admins=data.users.filter(u=>u.barangayId===id&&u.role==='barangay_admin').length;
 const projects=data.projects.filter(x=>x.barangayId===id).length;
 const infrastructure=data.infrastructure.filter(x=>x.barangayId===id).length;
 const reports=data.reports.filter(x=>x.barangayId===id).length;
 const announcements=data.announcements.filter(x=>x.barangayId===id).length;
 const emergencies=data.emergencies.filter(x=>x.barangayId===id).length;
 const msg=`Delete ${b.name}, ${b.municipality}, ${b.province}?\n\nThis permanently removes the barangay tenant and its associated records:\n• ${admins} barangay administrator account(s)\n• ${projects} project(s)\n• ${infrastructure} infrastructure record(s)\n• ${reports} report(s)\n• ${announcements} announcement(s)\n• ${emergencies} emergency notice(s)\n\nThis action cannot be undone.`;
 if(!confirm(msg))return;
 data.barangays=data.barangays.filter(x=>x.id!==id);
 data.users=data.users.filter(x=>x.barangayId!==id);
 ['projects','infrastructure','announcements','emergencies','reports','contractorPartners'].forEach(k=>{if(Array.isArray(data[k]))data[k]=data[k].filter(x=>x.barangayId!==id)});
 logAction(data,s,'Deleted barangay',`${b.name} — ${b.municipality}, ${b.province}, ${b.region}`);
 saveData(data);render();
}

async function editBarangay(id){
 const old=id?data.barangays.find(b=>b.id===id):{id:'',region:'',province:'',municipality:'',name:'',subscribed:true,subscription:'ACTIVE',plan:'Standard',subStart:new Date().toISOString().slice(0,10),subEnd:'',address:'',lat:'',lng:'',siteName:'',tagline:'',description:'',phone:'',email:'',psgcCode:''};
 const e=modal(id?'Edit Barangay':'Add Barangay',`<div id="geoLoad" class="notice">Loading Philippine regions…</div>${box('Philippine Location','🗺️',`<div class="form-grid"><div class="field"><label>Region</label><select id="region"><option>Loading…</option></select></div><div class="field"><label>Province</label><select id="province" disabled><option>Select Region First</option></select></div><div class="field"><label>City / Municipality</label><select id="municipality" disabled><option>Select Province First</option></select></div><div class="field"><label>Barangay</label><select id="name" disabled><option>Select City / Municipality First</option></select></div></div><div class="muted" id="psgcHint" style="margin-top:8px"></div>`)}${box('Subscription','💳',`<div class="form-grid"><div class="field"><label>Plan</label><select id="plan"><option>Trial</option><option>Standard</option><option>Premium</option></select></div><div class="field"><label>Subscription Start</label><input id="subStart" type="date"></div><div class="field"><label>Subscription Expiry</label><input id="subEnd" type="date"></div><div class="field full"><label>Real Address</label><input id="address"></div></div>`)}<div class="actions"><button class="btn primary" id="save">Save Barangay</button></div>`,{wide:true});
 try{
  const rg=e.querySelector('#region'),pr=e.querySelector('#province'),mu=e.querySelector('#municipality'),br=e.querySelector('#name'),load=e.querySelector('#geoLoad'),hint=e.querySelector('#psgcHint');
  const fill=(sel,items,placeholder,disabledIfEmpty=true)=>{sel.innerHTML=`<option value="">${placeholder}</option>`+items.map(x=>`<option value="${esc(x.code)}">${esc(x.name)}</option>`).join('');sel.disabled=disabledIfEmpty&&items.length===0};
  const setBusy=(text)=>{load.className='notice';load.textContent=text};
  const setReady=(text)=>{load.className='notice success';load.textContent=text};

  const regions=await PHILIPPINES_GEO_API.regions();
  rg.innerHTML='<option value="">Select Region</option>'+regions.map(x=>`<option value="${esc(x.code)}">${esc(x.name)}</option>`).join('');
  rg.disabled=false;
  setReady(`Loaded ${regions.length} Philippine regions. Select a region to load its provinces.`);

  let selectedRegion=null, selectedProvince=null, selectedLocality=null, selectedBarangay=null;

  rg.onchange=async()=>{
    selectedRegion=regions.find(x=>x.code===rg.value)||null; selectedProvince=null; selectedLocality=null; selectedBarangay=null;
    fill(pr,[],'Loading provinces…'); fill(mu,[],'Select Province First'); fill(br,[],'Select City / Municipality First'); hint.textContent='';
    if(!selectedRegion){fill(pr,[],'Select Region First');setReady(`Loaded ${regions.length} Philippine regions.`);return;}
    try{
      setBusy(`Loading provinces and independent cities in ${selectedRegion.name}…`);
      const provinces=await PHILIPPINES_GEO_API.provinces(selectedRegion.code);
      const regionLocalities=await PHILIPPINES_GEO_API.regionLocalities(selectedRegion.code);
      const independent=regionLocalities.filter(x=>!x.province||String(x.province).trim()==='');
      if(provinces.length===0){
        pr._geoItems=[{code:'__REGION_LEVEL__',name:'No Province — NCR / Independent City',region:selectedRegion.code,province:''}];
        pr._regionLocalities=regionLocalities; fill(pr,pr._geoItems,'N/A — No Province');
        setReady(`${selectedRegion.name}: cities/municipalities are loaded directly because there is no province level.`);
      }else if(independent.length){
        pr._geoItems=[...provinces,{code:'__REGION_LEVEL__',name:'Independent Cities / No Province',region:selectedRegion.code,province:''}];
        pr._regionLocalities=regionLocalities; fill(pr,pr._geoItems,'Select Province');
        setReady(`${selectedRegion.name}: ${provinces.length} provinces + ${independent.length} independent city/municipality option(s).`);
      }else{
        pr._geoItems=provinces; pr._regionLocalities=regionLocalities; fill(pr,provinces,'Select Province'); setReady(`${selectedRegion.name}: ${provinces.length} provinces loaded.`);
      }
    }catch(err){fill(pr,[],'Unable to load provinces');load.className='notice error';load.textContent='Could not load provinces/cities. Please check your internet connection and try again.';console.error(err)}
  };

  pr.onchange=async()=>{
    selectedProvince=(pr._geoItems||[]).find(x=>x.code===pr.value)||null; selectedLocality=null; selectedBarangay=null;
    fill(mu,[],'Loading cities / municipalities…'); fill(br,[],'Select City / Municipality First'); hint.textContent='';
    if(!selectedProvince){fill(mu,[],'Select Province First');return;}
    try{
      const localities=selectedProvince.code==='__REGION_LEVEL__' ? (pr._regionLocalities||[]).filter(x=>!x.province||String(x.province).trim()==='') : await PHILIPPINES_GEO_API.localities(selectedProvince.code);
      mu._geoItems=localities; fill(mu,localities,'Select City / Municipality'); setReady(`${localities.length} cities/municipalities loaded.`);
    }catch(err){fill(mu,[],'Unable to load cities / municipalities');load.className='notice error';load.textContent='Could not load cities/municipalities. Please check your internet connection and try again.';console.error(err)}
  };

  mu.onchange=async()=>{
    selectedLocality=(mu._geoItems||[]).find(x=>x.code===mu.value)||null; selectedBarangay=null;
    fill(br,[],'Loading barangays…'); hint.textContent='';
    if(!selectedLocality){fill(br,[],'Select City / Municipality First');return;}
    try{setBusy(`Loading barangays in ${selectedLocality.name}…`);const barangays=await PHILIPPINES_GEO_API.barangays(selectedLocality.code);br._geoItems=barangays;fill(br,barangays,'Select Barangay');setReady(`${selectedLocality.name}: ${barangays.length.toLocaleString()} barangays loaded.`)}catch(err){fill(br,[],'Unable to load barangays');load.className='notice error';load.textContent='Could not load barangays. Please check your internet connection and try again.';console.error(err)}
  };

  br.onchange=()=>{selectedBarangay=(br._geoItems||[]).find(x=>x.code===br.value)||null;hint.textContent=selectedBarangay?`PSGC Code: ${selectedBarangay.code}`:'';};

  e.querySelector('#plan').value=old.plan||'Standard';e.querySelector('#subStart').value=old.subStart||'';e.querySelector('#subEnd').value=old.subEnd||'';e.querySelector('#address').value=old.address||'';

  // When editing, walk the same live hierarchy so the selected barangay is always valid.
  if(id && old.psgcCode){
    const targetCode=String(old.psgcCode);
    try{
      setBusy('Loading saved barangay location…');
      const rr=regions.find(x=>x.code===old.region||x.name===old.region);
      if(rr){rg.value=rr.code;rg.onchange();await new Promise(r=>setTimeout(r,0));await new Promise(r=>setTimeout(r,0));}
      // Resolve saved location by fetching progressively using stored names if PSGC code is unavailable.
      if(rr){
        const provinces=pr._geoItems||await PHILIPPINES_GEO_API.provinces(rr.code); let pp=provinces.find(x=>x.name===old.province||x.code===old.province); if(!pp && !old.province){pp=(provinces.find(x=>x.code==='__REGION_LEVEL__')||null);} if(pp){pr.value=pp.code;await pr.onchange();const localities=mu._geoItems||[];const ll=localities.find(x=>x.name===old.municipality||x.code===old.municipality);if(ll){mu.value=ll.code;await mu.onchange();const brs=br._geoItems||[];const bb=brs.find(x=>x.code===targetCode||x.name===old.name);if(bb){br.value=bb.code;selectedBarangay=bb;hint.textContent=`PSGC Code: ${bb.code}`;}}}
      }
      setReady('Saved barangay location loaded.');
    }catch(err){console.warn('Could not preselect saved location',err);}
  }

  e.querySelector('#save').onclick=()=>{
    const rr=selectedRegion,pp=selectedProvince,ll=selectedLocality,bb=selectedBarangay;
    if(!rr||!pp||!ll||!bb){alert('Please select Region, City/Municipality, and Barangay. Province is not applicable for NCR/independent cities.');return}
    const v={...old,id:bb.code,psgcCode:bb.code,region:rr.name,province:(pp.name==='No Province — NCR / Independent City'||pp.name==='Independent Cities / No Province')?'':pp.name,municipality:ll.name,name:bb.name,plan:e.querySelector('#plan').value,subStart:e.querySelector('#subStart').value,subEnd:e.querySelector('#subEnd').value,address:e.querySelector('#address').value.trim(),subscribed:old.subscribed??true,subscription:(old.subscribed??true)?'ACTIVE':'SUSPENDED',siteName:old.siteName||('Barangay '+bb.name),tagline:old.tagline||'Your Barangay. Your Information. Your Voice.',description:old.description||'Official community information portal.',phone:old.phone||'',email:old.email||'',logo:'🏛',heroImage:old.heroImage||null,highlights:old.highlights||[]};
    if(!id&&data.barangays.some(b=>b.id===v.id)){alert('That barangay is already registered in BarangayInfra.');return}
    if(id)Object.assign(old,v);else data.barangays.push(v);logAction(data,s,id?'Updated barangay':'Created barangay',`${v.name} — ${v.municipality}, ${v.province}`);saveData(data);e.remove();render();
  };
 }catch(err){e.querySelector('#geoLoad').className='notice error';e.querySelector('#geoLoad').textContent='Unable to load the Philippine geographic directory. Please check your internet connection and try again.';console.error(err)}
}

function admins(c){
 const xs=data.users.filter(u=>u.role==='barangay_admin');
 c.innerHTML=`<div class="toolbar"><div><h1>Barangay Administrators</h1><p class="muted">Create a separate administrator account for each subscribed barangay. Each admin can only manage their own barangay's data.</p></div><button class="btn primary" id="add">+ Create Admin</button></div><div class="table-wrap"><table class="table"><thead><tr><th>Name</th><th>Email</th><th>Barangay</th><th>Actions</th></tr></thead><tbody>${xs.map(u=>`<tr><td>${esc(u.name)}</td><td>${esc(u.email)}</td><td>${esc(data.barangays.find(b=>b.id===u.barangayId)?.name||'Unknown')}</td><td><button class="btn small danger" data-del="${u.id}">Delete</button></td></tr>`).join('')}</tbody></table></div>`;
 document.querySelector('#add').onclick=createAdmin;
 document.querySelectorAll('[data-del]').forEach(x=>x.onclick=()=>{
  const u=xs.find(q=>q.id===x.dataset.del);
  if(confirm('Delete this administrator?')){data.users=data.users.filter(u2=>u2.id!==x.dataset.del);logAction(data,s,'Deleted barangay admin',u.email);saveData(data);render()}
 });
}
function createAdmin(){
 const opts=data.barangays.filter(b=>b.subscribed).map(b=>`<option value="${b.id}">${esc(b.name)} — ${esc(b.municipality)}</option>`).join('');
 const e=modal('Create Barangay Administrator',box('New Administrator','👤',`<div class="form-grid"><div class="field"><label>Full Name</label><input id="name"></div><div class="field"><label>Email</label><input id="email" type="email"></div><div class="field"><label>Password</label><input id="pw" type="password"></div><div class="field"><label>Barangay</label><select id="b">${opts}</select></div></div>`)+`<div class="actions"><button class="btn primary" id="save">Create Account</button></div>`);
 e.querySelector('#save').onclick=async()=>{
  const email=e.querySelector('#email').value.trim(),pw=e.querySelector('#pw').value;
  if(!email||!pw){alert('Email and password are required.');return}
  if(pw.length<8){alert('Password must be at least 8 characters.');return}
  if(data.users.some(u=>u.email.toLowerCase()===email.toLowerCase())){alert('That email already exists.');return}
  const bid=e.querySelector('#b').value;
  const name=e.querySelector('#name').value.trim()||'Barangay Administrator';
  const hp=await hashPassword(pw);data.users.push({id:'u'+Date.now(),role:'barangay_admin',barangayId:bid,email,passwordHash:hp.hash,passwordSalt:hp.salt,name,privacyPolicyVersion:'2026-08-16'});
  logAction(data,s,'Created barangay admin',`${email} → ${bid}`);
  saveData(data);e.remove();render();
 };
}

function subscriptions(c){
 c.innerHTML=`<div class="toolbar"><div><h1>Subscriptions</h1><p class="muted">Overview of platform-wide subscription health.</p></div></div>
 <div class="grid4">
  <div class="card stat grad-a"><div class="number">${data.barangays.length}</div><div class="label">Registered Barangays</div></div>
  <div class="card stat grad-b"><div class="number">${data.barangays.filter(b=>b.subscribed).length}</div><div class="label">Active Subscriptions</div></div>
  <div class="card stat grad-c"><div class="number">${data.users.filter(u=>u.role==='barangay_admin').length}</div><div class="label">Barangay Admins</div></div>
  <div class="card stat grad-d"><div class="number">${data.projects.length}</div><div class="label">Total Projects</div></div>
 </div>
 <div class="table-wrap" style="margin-top:18px"><table class="table"><thead><tr><th>Barangay</th><th>Plan</th><th>Status</th><th>Start</th><th>Expiry</th></tr></thead><tbody>${data.barangays.map(b=>`<tr><td>${esc(b.name)}</td><td>${esc(b.plan||'—')}</td><td><span class="badge ${b.subscribed?'green':'red'}">${esc(b.subscription)}</span></td><td>${esc(b.subStart||'—')}</td><td>${esc(b.subEnd||'—')}</td></tr>`).join('')}</tbody></table></div>`;
}

function audit(c){
 const logs=data.auditLog||[];
 c.innerHTML=`<div class="toolbar"><div><h1>Platform Audit Log</h1><p class="muted">All administrator activity across every barangay, including self-service signups.</p></div></div><div class="table-wrap"><table class="table"><thead><tr><th>Date</th><th>Actor</th><th>Role</th><th>Action</th><th>Details</th></tr></thead><tbody>${logs.map(l=>`<tr><td>${esc(new Date(l.date).toLocaleString())}</td><td>${esc(l.actor)}</td><td>${esc(l.role)}</td><td>${esc(l.action)}</td><td>${esc(l.details||'')}</td></tr>`).join('')||'<tr><td colspan="5" class="empty">No activity yet.</td></tr>'}</tbody></table></div>`;
}
function privacy(c){c.innerHTML=`<div class="toolbar"><div><h1>Privacy & Security</h1><p class="muted">Platform-wide data protection controls and fair-use rules.</p></div></div><div class="grid2"><div class="card"><h3>Data minimization</h3><p class="muted">Collect only information required for account access, barangay association, infrastructure reports, notifications, and platform administration. Avoid collecting sensitive information unless a documented service need exists.</p></div><div class="card"><h3>Access by role</h3><p class="muted"><b>Citizen:</b> own account and own reports. <b>Barangay Admin:</b> records belonging to their assigned barangay. <b>Platform Admin:</b> cross-platform administration, security, and support.</p></div><div class="card"><h3>Report privacy</h3><p class="muted">Citizen report descriptions, identity, and up to five photos are private by default. They are not automatically published to the public portal.</p></div><div class="card"><h3>Account rights</h3><p class="muted">Citizens can review their privacy notice, manage optional notifications, export their account/report data, and delete their account. Deleted report identities are anonymized so infrastructure records can remain useful.</p></div><div class="card"><h3>Retention</h3><p class="muted">For this prototype, data remains in browser storage until the user/admin deletes it or clears the application data. A production deployment should define documented retention periods for accounts, reports, photos, audit logs, and backups.</p></div><div class="card"><h3>Production security requirement</h3><p class="muted">This prototype is not a substitute for a secure production backend. Production should enforce server-side authorization, HTTPS, secure password hashing, MFA for administrators, encrypted backups, least-privilege access, audit trails, breach-response procedures, and privacy compliance processes.</p></div></div><div class="notice" style="margin-top:16px"><b>Privacy notice version:</b> 2026-08-16 · <b>Principle:</b> collect less, disclose clearly, restrict access, and give users meaningful control.</div>`}
render();
})();
