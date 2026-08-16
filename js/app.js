(function(){
const {getData,saveData,getSession,setSession,clearSession,logAction,nextRef,mapsLink,mapsEmbed,money,esc,validEmail,PH_GEO,getSiteConfig,compressImage,hashPassword,verifyPassword,authenticate}=BI;
let data=getData();
let session=getSession();
// No default barangay. Stays null until the citizen selects one, logs in
// (which loads their account's barangay), or subscribes a new one — the
// homepage shows generic BarangayInfra platform content until then.
let selectedId=(session&&session.barangayId)||null;
// Keep the selected citizen barangay portal visible after a browser refresh,
// but show the public facade on a normal/open navigation to index.html.
const navEntry=(performance.getEntriesByType&&performance.getEntriesByType('navigation')[0])||null;
const isReload=!!(navEntry&&navEntry.type==='reload');
let returnToBarangay=localStorage.getItem('bi_return_barangay_home')==='1';
let enteredPortal=!!(session&&session.barangayId&&((isReload&&localStorage.getItem('bi_entered_portal')==='1')||returnToBarangay));
if(returnToBarangay)localStorage.removeItem('bi_return_barangay_home');
let filter='All';

function selected(){return selectedId?data.barangays.find(b=>b.id===selectedId)||null:null}
function initials(name){return (name||'?').trim().split(/\s+/).map(x=>x[0]).slice(0,2).join('').toUpperCase()}
function catIcon(cat){const m={Roads:'🛣️',Drainage:'🚰',Facilities:'🏛️',Health:'🏥',Water:'🚰',Education:'🏫'};return m[cat]||'🏗️'}

/* Shared footer: brand blurb + editable customer-support / contact info,
   configured platform-wide by the Platform Administrator (Landing Page settings). */
function siteFooter(){
 const c=getSiteConfig();
 const year=new Date().getFullYear();
 const contactRows=[
  c.supportEmail?`<p>✉ <a href="mailto:${esc(c.supportEmail)}">${esc(c.supportEmail)}</a></p>`:'',
  c.supportPhone?`<p>☎ <a href="tel:${esc(c.supportPhone.replace(/[^\d+]/g,''))}">${esc(c.supportPhone)}</a></p>`:'',
  c.supportHours?`<p>🕒 ${esc(c.supportHours)}</p>`:''
 ].filter(Boolean).join('');
 const addressRow=c.officeAddress?`<p>📍 ${esc(c.officeAddress)}</p>`:'';
 const socialLinks=[
  c.facebookUrl?`<a class="footer-social-link" href="${esc(c.facebookUrl)}" target="_blank" rel="noopener">Facebook</a>`:'',
  c.messengerUrl?`<a class="footer-social-link" href="${esc(c.messengerUrl)}" target="_blank" rel="noopener">Message Us</a>`:''
 ].filter(Boolean).join('');
 const hasContact=contactRows||addressRow||socialLinks;
 return `<footer class="site-footer">
  <div class="container footer-grid">
   <div class="footer-col footer-brand-col">
    <div class="brand" style="font-size:15px"><div class="brandmark" style="width:32px;height:32px;font-size:15px">🏛</div><div>BARANGAYINFRA</div></div>
    <p class="muted footer-tagline">${esc(c.footerText)}</p>
   </div>
   ${hasContact?`<div class="footer-col">
    <h4>Customer Support</h4>
    ${contactRows||'<p class="muted">—</p>'}
   </div>
   <div class="footer-col">
    <h4>Office Address</h4>
    ${addressRow||'<p class="muted">—</p>'}
    ${socialLinks?`<div class="footer-social">${socialLinks}</div>`:''}
   </div>`:''}
  </div>
  <div class="footer-bottom">© ${year} BarangayInfra. All rights reserved.</div>
 </footer>`;
}

function header(){
 const isCitizen=!!(session&&session.role==='citizen');
 const isBarangayAdmin=!!(session&&session.role==='barangay_admin');
 const who=isCitizen?`<div class="account-cluster"><div class="avatar">${initials(session.name)}</div><span class="header-user-name">${esc(session.name||session.email)}</span><button class="btn ghost small" id="updates">Updates <span id="updateBadge" class="notify-badge"></span></button><button class="btn ghost small" id="myAccount">My Account</button><button class="btn ghost small" id="logout">Log Out</button></div>`
  :isBarangayAdmin?`<div class="account-cluster"><div class="avatar">${initials(session.name)}</div><span class="header-user-name">${esc(session.name||session.email)}</span><button class="btn ghost small" id="adminPanel">Administrator</button><button class="btn ghost small" id="logout">Log Out</button></div>`
  :`<button class="btn ghost" id="citizenLogin">Citizen Login / Sign Up</button>`;
 const main=enteredPortal&&isCitizen?`<button class="btn ghost small" id="barangayHome">Barangay Home</button><button class="btn ghost small" id="engineering">Engineering Hub</button>`:'';
 const genericCitizen=(!enteredPortal&&isCitizen&&session.barangayId)?`<button class="btn ghost small" id="myBarangayHome">My Barangay Home</button>`:'';
 const more=`<div class="nav-more-wrap"><button class="btn ghost small" id="moreNav" aria-haspopup="true" aria-expanded="false">More ▾</button><div class="nav-more-menu glass-popover" id="moreNavMenu"><button class="menu-item" id="about">About</button><button class="menu-item" id="privacy">Privacy</button></div></div>`;
 return `<header class="topbar public-topbar glass-nav"><div class="brand"><div class="brandmark">🏛</div><div>BARANGAYINFRA<small>LGU Community Information Platform</small></div></div><button class="mobile-menu-toggle public-mobile-toggle" id="publicMobileMenu" aria-label="Open menu" aria-expanded="false">☰</button><div class="nav public-nav" id="publicNav"><div class="nav-main-actions">${main||genericCitizen}${!session?'<button class="btn ghost" id="adminLogin">Administrator</button>':''}${more}</div><div class="nav-account-actions">${BI.themeToggleHTML()}${who}</div></div></header>`;
}

function modal(title,body,opts){const e=document.createElement('div');e.className='modal-backdrop open';e.innerHTML=`<div class="modal" style="${opts&&opts.wide?'width:min(1040px,100%)':''}"><div class="modal-head"><h2>${esc(title)}</h2><button class="btn small" data-close>✕</button></div><div class="modal-body">${body}</div></div>`;document.body.appendChild(e);function close(){e.remove();document.removeEventListener('keydown',onKey)}function onKey(ev){if(ev.key==='Escape')close()}document.addEventListener('keydown',onKey);e.addEventListener('click',x=>{if(x.target.closest('[data-close]')||x.target===e)close()});return e}
function box(title,icon,inner){return `<div class="fbox"><div class="fbox-head"><span class="ic">${icon}</span>${esc(title)}</div>${inner}</div>`}
function lightbox(src){const e=document.createElement('div');e.className='modal-backdrop open';e.innerHTML=`<img src="${src}" style="max-width:92vw;max-height:92vh;border-radius:20px;box-shadow:0 30px 90px rgba(0,0,0,.5)">`;e.addEventListener('click',()=>e.remove());document.body.appendChild(e)}
function gallery(photos){if(!photos||!photos.length)return '';return `<div class="gallerystrip">${photos.map((u,i)=>`<img class="gimg" data-i="${i}" src="${u}">`).join('')}</div>`}
function bindGallery(e,photos){e.querySelectorAll('.gimg').forEach(img=>img.onclick=()=>lightbox(photos[Number(img.dataset.i)]))}

/* ---------------- Complete Philippines PSGC selector ---------------- */
function regionOptions(){return PH_GEO.map(g=>`<option>${esc(g.region)}</option>`).join('')}
function provincesFor(region){const g=PH_GEO.find(x=>x.region===region);return g?g.provinces:[]}

/* ================= Barangay selector ================= */
async function selector(){
 const e=modal('Select Your Barangay',`<div class="notice">Select your exact location from the complete Philippine geographic directory: <b>Region → Province → City/Municipality → Barangay</b>.</div><div id="geoLoading" class="notice">Loading Philippine regions…</div>${box('Region & Province','🗺️',`<div class="form-grid"><div class="field"><label>Region</label><select id="r" disabled><option>Loading…</option></select></div><div class="field"><label>Province</label><select id="p" disabled><option>Select Region First</option></select></div></div>`)}${box('City / Municipality & Barangay','📍',`<div class="form-grid"><div class="field"><label>City / Municipality</label><select id="m" disabled><option>Select Province First</option></select></div><div class="field"><label>Barangay</label><select id="b" disabled><option>Select City / Municipality First</option></select></div></div>`)}<div id="result"></div><div class="row" style="margin-top:6px"><button class="btn primary" id="open" disabled>Open Barangay Portal</button><button class="btn subtle" id="notListed" disabled>Not listed? Subscribe Your Barangay</button></div>`,{wide:true});
 const r=e.querySelector('#r'),p=e.querySelector('#p'),m=e.querySelector('#m'),b=e.querySelector('#b'),loading=e.querySelector('#geoLoading'),open=e.querySelector('#open'),notListed=e.querySelector('#notListed');
 let geo={regions:[],provinces:[],localities:[],barangays:[]};
 function fill(sel,items,placeholder){sel.innerHTML=`<option value="">${placeholder}</option>`+items.map(x=>`<option value="${esc(x.code)}">${esc(x.name)}</option>`).join('');sel.disabled=items.length===0}
 function selectedRegion(){return geo.regions.find(x=>String(x.code)===String(r.value))}
 function selectedProvince(){return geo.provinces.find(x=>String(x.code)===String(p.value))}
 function selectedLocality(){return geo.localities.find(x=>String(x.code)===String(m.value))}
 function setButtons(){const ok=!!b.value;open.disabled=!ok;notListed.disabled=!ok}
 try{
  geo.regions=await PHILIPPINES_GEO_API.regions();
  fill(r,geo.regions,'Select Region');
  loading.className='notice success';loading.textContent=`Philippine directory ready. Select a region to continue.`;
  r.onchange=async()=>{
   fill(p,[],'Loading Provinces…');fill(m,[],'Select Province First');fill(b,[],'Select City / Municipality First');setButtons();
   const rg=selectedRegion(); if(!rg)return;
   try{
     const provinces=await PHILIPPINES_GEO_API.provinces(rg.code);
     const regionLocalities=await PHILIPPINES_GEO_API.regionLocalities(rg.code);
     geo.provinces=provinces;
     const independent=regionLocalities.filter(x=>!x.province||String(x.province).trim()==='');
     if(provinces.length===0){
       geo.provinces=[{code:'__REGION_LEVEL__',name:'No Province — NCR / Independent City',region:rg.code,province:''}];
       fill(p,geo.provinces,'N/A — No Province');
       loading.textContent=`${rg.name}: no province level; cities/municipalities are loaded directly.`;
     }else if(independent.length){
       geo.provinces=[...provinces,{code:'__REGION_LEVEL__',name:'Independent Cities / No Province',region:rg.code,province:''}];
       fill(p,geo.provinces,'Select Province');
       loading.textContent=`${provinces.length} provinces plus ${independent.length} independent city/municipality options found in ${rg.name}.`;
     }else{
       fill(p,provinces,'Select Province');
       loading.textContent=`${provinces.length} provinces found in ${rg.name}.`;
     }
     p._regionLocalities=regionLocalities;
   }catch(err){fill(p,[],'Unable to load provinces');loading.className='notice error';loading.textContent='Unable to load provinces/cities. Please check your internet connection.';console.error(err)}
  };
  p.onchange=async()=>{
   fill(m,[],'Loading Cities / Municipalities…');fill(b,[],'Select City / Municipality First');setButtons();
   const pr=selectedProvince();if(!pr)return;
   try{
     if(pr.code==='__REGION_LEVEL__'){
       geo.localities=(p._regionLocalities||[]).filter(x=>!x.province||String(x.province).trim()==='');
     }else{
       geo.localities=await PHILIPPINES_GEO_API.localities(pr.code);
     }
     fill(m,geo.localities,'Select City / Municipality');
     loading.className='notice success';loading.textContent=`${geo.localities.length} cities/municipalities found.`;
   }catch(err){fill(m,[],'Unable to load cities/municipalities');loading.className='notice error';loading.textContent='Unable to load cities/municipalities. Please try again.';console.error(err)}
  };
  m.onchange=async()=>{
   fill(b,[],'Loading Barangays…');setButtons();
   const loc=selectedLocality();if(!loc)return;
   try{geo.barangays=await PHILIPPINES_GEO_API.barangays(loc.code);fill(b,geo.barangays,'Select Barangay');loading.className='notice success';loading.textContent=`${geo.barangays.length.toLocaleString()} barangays found in ${loc.name}.`}
   catch(err){fill(b,[],'Unable to load barangays');loading.className='notice error';loading.textContent='Unable to load barangays. Please check your connection and try again.';console.error(err)}
  };
  b.onchange=setButtons;
  const cur=selected();
  if(cur){
   const rg=geo.regions.find(x=>x.name===cur.region);if(rg){r.value=rg.code;r.dispatchEvent(new Event('change'));}
  }
  open.onclick=()=>{const rg=selectedRegion(),pr=selectedProvince(),loc=selectedLocality(),br=geo.barangays.find(x=>String(x.code)===String(b.value));if(!rg||!pr||!loc||!br){e.querySelector('#result').innerHTML='<div class="notice error">Please select Region, City/Municipality, and Barangay. Province is not applicable for NCR/independent cities.</div>';return}const provinceName=pr.name==='No Province — NCR / Independent City'||pr.name==='Independent Cities / No Province'?'':pr.name; const x=data.barangays.find(q=>String(q.id)===String(br.code)||q.region===rg.name&&String(q.province||'')===provinceName&&q.municipality===loc.name&&q.name===br.name);if(x&&x.subscribed){selectedId=x.id;enteredPortal=true;localStorage.setItem('bi_selected_barangay',selectedId);localStorage.setItem('bi_entered_portal','1');e.remove();render();return}if(x&&!x.subscribed){e.querySelector('#result').innerHTML=`<div class="notice error">${esc(br.name)} is registered but its BarangayInfra subscription is not currently active.</div>`;return}e.querySelector('#result').innerHTML=`<div class="notice">${esc(br.name)}, ${esc(loc.name)} is in the Philippine directory but does not have an active BarangayInfra portal yet. You can subscribe it below.</div>`};
  notListed.onclick=()=>{const rg=selectedRegion(),pr=selectedProvince(),loc=selectedLocality(),br=geo.barangays.find(x=>String(x.code)===String(b.value));if(!rg||!pr||!loc||!br)return;e.remove();subscribeFlow({region:rg.name,province:(pr.name==='No Province — NCR / Independent City'||pr.name==='Independent Cities / No Province')?'':pr.name,municipality:loc.name,barangay:br.name,psgcCode:br.code},null)};
 }catch(err){loading.className='notice error';loading.textContent='Unable to load Philippine regions. Please check your internet connection and try again.';console.error(err)}
}
/* ================= Self-service: create & subscribe a barangay ================= */
async function subscribeFlow(prefill,existingId){
 prefill=prefill||{};
 const e=modal('Subscribe Your Barangay',`${box('Selected Philippine Location','🗺️',`<div class="detail-grid"><div class="detail"><strong>Region</strong>${esc(prefill.region||'')}</div><div class="detail"><strong>Province</strong>${esc(prefill.province||'')}</div><div class="detail"><strong>City / Municipality</strong>${esc(prefill.municipality||'')}</div><div class="detail"><strong>Barangay</strong>${esc(prefill.barangay||'')}</div></div>`)}${box('Contact Person','👤',`<div class="form-grid"><div class="field full"><label>Full Name</label><input id="scontact"></div><div class="field"><label>Position</label><input id="sposition" placeholder="e.g. Barangay Secretary"></div><div class="field"><label>Email</label><input id="semail" type="email"></div><div class="field"><label>Phone</label><input id="sphone"></div></div>`)}${box('Plan & Administrator Login','💳',`<div class="form-grid"><div class="field full"><label>Plan</label><select id="splan"><option>Trial (30 days, free)</option><option>Standard</option><option>Premium</option></select></div><div class="field"><label>Administrator Password</label><input id="spw" type="password"></div><div class="field"><label>Confirm Password</label><input id="spw2" type="password"></div></div>`)}<div class="field full privacy-consent"><label><input id="privacyConsent" type="checkbox"> I agree to the BarangayInfra Privacy Notice and understand that the subscription contact details are used to create and administer this barangay account.</label></div><div id="serr"></div><div class="actions"><button class="btn primary" id="ssave">Create & Subscribe</button></div>`,{wide:true});
 e.querySelector('#ssave').onclick=async()=>{
  const region=prefill.region,province=prefill.province,muni=prefill.municipality,name=prefill.barangay,contact=e.querySelector('#scontact').value.trim(),position=e.querySelector('#sposition').value.trim(),email=e.querySelector('#semail').value.trim(),phone=e.querySelector('#sphone').value.trim(),planLabel=e.querySelector('#splan').value,plan=planLabel.indexOf('Trial')===0?'Trial':planLabel,pw=e.querySelector('#spw').value,pw2=e.querySelector('#spw2').value;let msg='';
  if(!contact)msg='Contact person name is required.';else if(!validEmail(email))msg='Please enter a valid email address.';else if(!existingId&&data.users.some(u=>u.email.toLowerCase()===email.toLowerCase()))msg='An account with that email already exists.';else if(pw.length<8)msg='Administrator password must be at least 8 characters.';else if(pw!==pw2)msg='Passwords do not match.';else if(!e.querySelector('#privacyConsent')?.checked)msg='Please review and accept the Privacy Notice to create the subscription.';
  if(msg){e.querySelector('#serr').innerHTML=`<div class="notice error">${esc(msg)}</div>`;return}
  const today=new Date(),end=new Date(today);end.setDate(end.getDate()+(plan==='Trial'?30:365));let brgy,createdAdmin=null,hadAdmin=false;
  if(existingId){brgy=data.barangays.find(x=>x.id===existingId);Object.assign(brgy,{subscribed:true,subscription:plan==='Trial'?'TRIAL':'ACTIVE',plan,subStart:today.toISOString().slice(0,10),subEnd:end.toISOString().slice(0,10)});hadAdmin=data.users.some(u=>u.role==='barangay_admin'&&u.barangayId===brgy.id)}else{brgy={id:prefill.psgcCode||('b'+Date.now()),psgcCode:prefill.psgcCode||'',region,province,municipality:muni,name,subscribed:true,subscription:plan==='Trial'?'TRIAL':'ACTIVE',plan,subStart:today.toISOString().slice(0,10),subEnd:end.toISOString().slice(0,10),address:`Barangay ${name}, ${muni}, ${province}, Philippines`,lat:'',lng:'',siteName:`Barangay ${name}`,tagline:'Your Barangay. Your Information. Your Voice.',description:'Official community information portal.',phone,email,logo:'🏛',heroImage:null,highlights:[]};data.barangays.push(brgy)}
  if(!hadAdmin){const hp=await hashPassword(pw);createdAdmin={id:'u'+Date.now(),role:'barangay_admin',barangayId:brgy.id,email,passwordHash:hp.hash,passwordSalt:hp.salt,name:contact+(position?(' ('+position+')'):''),privacyPolicyVersion:'2026-08-16'};data.users.push(createdAdmin)}
  logAction(data,{name:contact,role:'self-service',barangayId:brgy.id},existingId?'Reactivated barangay subscription':'Self-service barangay registered',`${name}, ${muni} — plan ${plan}`);saveData(data);e.remove();
  if(createdAdmin){setSession({userId:createdAdmin.id,role:'barangay_admin',barangayId:brgy.id,name:createdAdmin.name,email:createdAdmin.email});const s=modal('You\'re All Set 🎉',`<div class="notice success">Barangay ${esc(name)} is now on BarangayInfra.</div><div class="detail-grid"><div class="detail"><strong>Barangay</strong>${esc(name)}, ${esc(muni)}</div><div class="detail"><strong>Plan</strong>${esc(plan)}</div><div class="detail"><strong>Admin Email</strong>${esc(email)}</div><div class="detail"><strong>Valid Until</strong>${esc(end.toISOString().slice(0,10))}</div></div><p class="muted">You\'re already logged in as the barangay administrator.</p><div class="actions"><button class="btn primary" id="goDash">Go to Administrator Dashboard</button></div>`);s.querySelector('#goDash').onclick=()=>location.href='admin.html'}else modal('Subscription Reactivated',`<div class="notice success">${esc(name)}'s subscription is active again.</div>`);
  selectedId=brgy.id;localStorage.setItem('bi_selected_barangay',selectedId);localStorage.setItem('bi_entered_portal','1');enteredPortal=true;render();
 };
}

/* Entry point for the public "Administrator" button. There are two separate
   admin login systems (Barangay Admin and Platform Admin), each with its own
   full login page, so this just lets the person pick which one they need
   instead of silently sending everyone to the Platform Admin login. */
function openAdminChooser(){
 const e=modal('Administrator Sign In',`<p class="muted" style="margin:-4px 0 16px">Choose the administrator area you need.</p>
  <button class="btn block primary chooser-opt" id="chooseBarangay" type="button">
   <span class="chooser-opt-ic">🏘️</span><span class="chooser-opt-txt"><b>Barangay Administrator</b><small>Manage your assigned barangay's projects, reports &amp; announcements</small></span>
  </button>
  <button class="btn block chooser-opt" id="choosePlatform" type="button" style="margin-top:10px">
   <span class="chooser-opt-ic">🏛️</span><span class="chooser-opt-txt"><b>Platform Administrator</b><small>Manage every subscribed barangay on BarangayInfra</small></span>
  </button>`);
 e.querySelector('#chooseBarangay').onclick=()=>location.href='admin.html';
 e.querySelector('#choosePlatform').onclick=()=>location.href='platform-admin.html';
}

/* ---------------- Citizen auth ---------------- */
function citizenAuth(defaultTab){
 let tab=defaultTab||'login';
 const e=modal('Citizen Account',`<div class="authtabs"><button class="authtab" id="t_login">Log In</button><button class="authtab" id="t_signup">Sign Up</button></div><div id="pane"></div>`);
 function paint(){
  e.querySelector('#t_login').className='authtab'+(tab==='login'?' active':'');
  e.querySelector('#t_signup').className='authtab'+(tab==='signup'?' active':'');
  const pane=e.querySelector('#pane');
  if(tab==='login'){
   pane.innerHTML=`<div class="notice">Demo account: <b>citizen@demo.local</b> / <b>Citizen@123</b></div>${box('Sign In','🔐','<div class="form-grid"><div class="field full"><label>Email</label><input id="email"></div><div class="field full"><label>Password</label><input id="pw" type="password"></div></div>')}<div id="err"></div><div class="row"><button class="btn primary block" id="go">Log In</button></div>`;
   pane.querySelector('#go').onclick=async()=>{
    const em=pane.querySelector('#email').value.trim().toLowerCase(),pw=pane.querySelector('#pw').value;
    const u=data.users.find(x=>x.role==='citizen'&&x.email.toLowerCase()===em);
    if(!u||!(await verifyPassword(u,pw))){pane.querySelector('#err').innerHTML='<div class="notice error">Invalid email or password.</div>';return}
    if(!u.privacyConsentAt){const ok=confirm('Before continuing, please review the BarangayInfra Privacy Notice. Your account uses your name, email, registered barangay, reports/photos, and notification preferences. Continue?');if(!ok){return}u.privacyConsentAt=new Date().toISOString();u.privacyPolicyVersion='2026-08-16';saveData(data)}
    saveData(data);
    session={userId:u.id,role:'citizen',barangayId:u.barangayId,name:u.name,email:u.email};setSession(session);
    if(u.barangayId){selectedId=u.barangayId;localStorage.setItem('bi_selected_barangay',selectedId)}
    enteredPortal=true;
    localStorage.setItem('bi_entered_portal','1');
    e.remove();render();
   };
  }else{
   pane.innerHTML=`${!selectedId?'<div class="notice">Pick your barangay first so we know which portal your account belongs to.</div><button class="btn subtle small" id="pickBrgy" type="button" style="margin-bottom:12px">📍 Select Your Barangay</button>':''}${box('Create Your Account','🧑',`<div class="form-grid"><div class="field full"><label>Full Name</label><input id="name"></div><div class="field full"><label>Email</label><input id="email"></div><div class="field full"><label>Password (min 8 characters)</label><input id="pw" type="password"></div><div class="field full"><label>Confirm Password</label><input id="pw2" type="password"></div><div class="field full privacy-consent"><label><input id="privacyConsent" type="checkbox"> I agree to the BarangayInfra Privacy Notice. I understand that my name and contact information are used to manage my account, my reports, and relevant notifications. My report details are private to me and authorized administrators.</label></div></div>`)}<div id="err"></div><div class="row"><button class="btn primary block" id="go">Create Account</button></div>`;
   if(pane.querySelector('#pickBrgy'))pane.querySelector('#pickBrgy').onclick=()=>{e.remove();selector()};
   pane.querySelector('#go').onclick=async()=>{
    const name=pane.querySelector('#name').value.trim();
    const em=pane.querySelector('#email').value.trim();
    const pw=pane.querySelector('#pw').value, pw2=pane.querySelector('#pw2').value;
    let msg='';
    if(!selectedId)msg='Please select your barangay first.';
    else if(!name)msg='Please enter your full name.';
    else if(!validEmail(em))msg='Please enter a valid email address.';
    else if(data.users.some(u=>u.email.toLowerCase()===em.toLowerCase()))msg='An account with that email already exists.';
    else if(pw.length<8)msg='Password must be at least 8 characters.';
    else if(pw!==pw2)msg='Passwords do not match.';else if(!pane.querySelector('#privacyConsent')?.checked)msg='Please review and accept the Privacy Notice to create your account.';
    if(msg){pane.querySelector('#err').innerHTML=`<div class="notice error">${esc(msg)}</div>`;return}
    const hp=await hashPassword(pw);
    const u={id:'c'+Date.now(),role:'citizen',barangayId:selectedId,email:em,passwordHash:hp.hash,passwordSalt:hp.salt,name,privacyConsentAt:new Date().toISOString(),privacyPolicyVersion:'2026-08-16',privacySettings:{reportReplies:true,barangayUpdates:true,profileVisibility:'barangay_admin_only'}};
    data.users.push(u);saveData(data);
    session={userId:u.id,role:'citizen',barangayId:u.barangayId,name:u.name,email:u.email};setSession(session);
    enteredPortal=true;
    localStorage.setItem('bi_entered_portal','1');
    e.remove();render();
   };
  }
 }
 e.querySelector('#t_login').onclick=()=>{tab='login';paint()};
 e.querySelector('#t_signup').onclick=()=>{tab='signup';paint()};
 paint();
}

function viewReportThread(id){
 const r=data.reports.find(x=>x.id===id&&x.userId===session.userId&&x.barangayId===session.barangayId);
 if(!r)return;
 const thread=(r.responses||[]).map(v=>`<div class="update-card ${v.authorRole==='barangay_admin'?'reply':'event'}"><div class="update-icon">${v.authorRole==='barangay_admin'?'💬':'👤'}</div><div><b>${esc(v.authorRole==='barangay_admin'?'Barangay Admin':'You')}</b><p>${esc(v.message)}</p><small class="muted">${esc(new Date(v.date).toLocaleString())}</small></div></div>`).join('')||'<div class="card empty">No messages in this report yet.</div>';
 modal(`Report ${r.ref||r.id}`,`<div class="notice"><b>${esc(r.type)}</b> · ${esc(r.location)}<br>${esc(r.description||'')}</div><h3 style="margin:18px 0 10px">Conversation</h3>${thread}`,{wide:true});
}

function myAccount(){
 const b=selected();
 const myReports=data.reports.filter(r=>r.userId===session.userId);
 const e=modal('My Account',`<div class="detail-grid"><div class="detail"><strong>Name</strong>${esc(session.name)}</div><div class="detail"><strong>Email</strong>${esc(session.email)}</div><div class="detail"><strong>Following</strong>${b?esc(b.name):'No barangay selected'}</div><div class="detail"><strong>Reports Filed</strong>${myReports.length}</div></div>
 <h3 style="margin-top:20px">My Submitted Reports</h3>
 <div class="table-wrap"><table class="table"><thead><tr><th>Reference</th><th>Issue</th><th>Location</th><th>Status</th><th>Admin Reply</th><th>Date</th><th>Action</th></tr></thead><tbody>${myReports.map(r=>{const last=(r.responses||[]).slice(-1)[0];return `<tr><td><b>${esc(r.ref)}</b></td><td>${esc(r.type)}</td><td>${esc(r.location)}</td><td><span class="dot ${r.status==='Resolved'?'resolved':r.status==='In Progress'?'progress':r.status==='Under Review'?'review':'open'}"></span>${esc(r.status)}</td><td>${last?`<button class="btn small" data-view-report="${esc(r.id)}">View Reply</button>`:'<span class="muted">No reply yet</span>'}</td><td>${esc(r.date)}</td><td><button class="btn small danger" data-delete-my-report="${esc(r.id)}">Delete</button></td></tr>`}).join('')||'<tr><td colspan="7" class="empty">No reports yet.</td></tr>'}</tbody></table></div>`,{wide:true});
 e.querySelectorAll('[data-view-report]').forEach(btn=>btn.onclick=()=>viewReportThread(btn.dataset.viewReport));
 e.querySelectorAll('[data-delete-my-report]').forEach(btn=>btn.onclick=()=>{const r=data.reports.find(q=>q.id===btn.dataset.deleteMyReport&&q.userId===session.userId);if(!r)return;if(!confirm(`Delete your report ${r.ref||r.id}? This removes its photos and conversation.`))return;data.reports=data.reports.filter(q=>q.id!==r.id);saveData(data);e.remove();myAccount();});
}


function citizenUpdates(){
 if(!session||session.role!=='citizen'){citizenAuth('login');return}
 const ownId=session.barangayId;
 const b=data.barangays.find(x=>x.id===ownId);
 const myReports=data.reports.filter(r=>r.userId===session.userId&&r.barangayId===ownId);
 const user=data.users.find(u=>u.id===session.userId)||{};
 const prefs=user.privacySettings||{};
 const dismissedReplies=new Set(prefs.dismissedReplyIds||[]);
 const dismissedAnnouncements=new Set(prefs.dismissedAnnouncementIds||[]);
 const replies=prefs.reportReplies===false?[]:myReports.flatMap(r=>(r.responses||[]).filter(v=>!dismissedReplies.has(v.id)).map(v=>({...v,ref:r.ref||r.id,type:r.type,location:r.location}))).sort((a,b)=>String(b.date).localeCompare(String(a.date)));
 const events=prefs.barangayUpdates===false?[]:data.announcements.filter(a=>a.barangayId===ownId&&a.status!=='Draft'&&!dismissedAnnouncements.has(a.id)).sort((a,b)=>String(b.date).localeCompare(String(a.date)));
 const e=modal('Messages & Barangay Updates',`<div class="notice success"><b>Private community feed:</b> You only receive messages, report replies, announcements, and event updates from <b>${esc(b?.name||'your registered barangay')}</b>.</div>
 <div class="updates-section"><h3>💬 Replies to Your Reports</h3>${replies.map(x=>`<div class="update-card reply"><div class="update-icon">💬</div><div style="flex:1"><b>${esc(x.ref)} · ${esc(x.type)}</b><p>${esc(x.message)}</p><small class="muted">${esc(new Date(x.date).toLocaleString())}</small></div><button class="btn small danger" data-hide-reply="${esc(x.id)}">Delete</button></div>`).join('')||'<div class="card empty">No barangay replies yet.</div>'}</div>
 <div class="updates-section"><h3>📢 Barangay Events & Announcements</h3>${events.map(x=>`<div class="update-card event"><div class="update-icon">${String(x.category||'').toLowerCase().includes('event')?'📅':'📢'}</div><div style="flex:1"><div><span class="badge blue">${esc(x.category||'Update')}</span> <small class="muted">${esc(x.date)}</small></div><h3>${esc(x.title)}</h3><p>${esc(x.content)}</p></div><button class="btn small danger" data-hide-announcement="${esc(x.id)}">Delete</button></div>`).join('')||'<div class="card empty">No new barangay announcements or events.</div>'}</div>`,{wide:true});
 e.querySelectorAll('[data-hide-reply]').forEach(btn=>btn.onclick=()=>{const u=data.users.find(q=>q.id===session.userId);u.privacySettings=u.privacySettings||{};u.privacySettings.dismissedReplyIds=Array.isArray(u.privacySettings.dismissedReplyIds)?u.privacySettings.dismissedReplyIds:[];if(!u.privacySettings.dismissedReplyIds.includes(btn.dataset.hideReply))u.privacySettings.dismissedReplyIds.push(btn.dataset.hideReply);saveData(data);e.remove();citizenUpdates();updateBadgeCount();});
 e.querySelectorAll('[data-hide-announcement]').forEach(btn=>btn.onclick=()=>{const u=data.users.find(q=>q.id===session.userId);u.privacySettings=u.privacySettings||{};u.privacySettings.dismissedAnnouncementIds=Array.isArray(u.privacySettings.dismissedAnnouncementIds)?u.privacySettings.dismissedAnnouncementIds:[];if(!u.privacySettings.dismissedAnnouncementIds.includes(btn.dataset.hideAnnouncement))u.privacySettings.dismissedAnnouncementIds.push(btn.dataset.hideAnnouncement);saveData(data);e.remove();citizenUpdates();updateBadgeCount();});
}

function updateBadgeCount(){
 const el=document.querySelector('#updateBadge');
 if(!el)return;
 if(!session||session.role!=='citizen'){el.textContent='';return}
 const myReports=data.reports.filter(r=>r.userId===session.userId&&r.barangayId===session.barangayId);
 const user=data.users.find(u=>u.id===session.userId)||{};
 const prefs=user.privacySettings||{};
 const dismissedReplies=new Set(prefs.dismissedReplyIds||[]);
 const dismissedAnnouncements=new Set(prefs.dismissedAnnouncementIds||[]);
 const replies=prefs.reportReplies===false?0:myReports.reduce((n,r)=>n+(r.responses||[]).filter(v=>!dismissedReplies.has(v.id)).length,0);
 const events=prefs.barangayUpdates===false?0:data.announcements.filter(a=>a.barangayId===session.barangayId&&a.status!=='Draft'&&!dismissedAnnouncements.has(a.id)).length;
 const n=replies+events;el.textContent=n?String(n):'';
}

function partnerServices(){
 if(!session||session.role!=='citizen'){citizenAuth('login');return}
 const b=selected();const xs=(data.contractorPartners||[]).filter(x=>x.barangayId===session.barangayId);const cats=['All Services',...new Set(xs.map(x=>x.category))];
 const e=modal(`${b?.name||'Barangay'} Partner Services`,`<div class="notice success"><b>Local service directory:</b> These companies and service providers are listed by your registered barangay. BarangayInfra does not endorse or guarantee work quality; verify credentials, scope, pricing, permits, and agreements before hiring.</div><div class="service-filter"><select id="citizenPartnerFilter">${cats.map(x=>`<option>${esc(x)}</option>`).join('')}</select></div><div class="grid3" id="citizenPartnerGrid">${xs.map(x=>partnerPublicCard(x)).join('')||'<div class="card empty">Your barangay has not added partner service providers yet.</div>'}</div>`,{wide:true});
 const filter=e.querySelector('#citizenPartnerFilter'),grid=e.querySelector('#citizenPartnerGrid');filter.onchange=()=>{const v=filter.value;grid.innerHTML=xs.filter(x=>v==='All Services'||x.category===v).map(x=>partnerPublicCard(x)).join('')||'<div class="card empty">No partners in this category.</div>';bind();};
 function partnerPublicCard(x){return `<article class="card partner-card">${x.logo?`<div class="partner-logo"><img src="${x.logo}" alt=""></div>`:`<div class="partner-logo fallback">🤝</div>`}<div><span class="badge blue">${esc(x.category)}</span>${x.verified?'<span class="badge green" style="margin-left:6px">Barangay Partner</span>':''}</div><h3>${esc(x.companyName)}</h3><p class="muted">${esc(x.services||x.description||'Engineering and contracting services.')}</p><div class="partner-meta"><span>📍 ${esc(x.address||'Local service area')}</span>${x.phone?`<span>☎ ${esc(x.phone)}</span>`:''}${x.email?`<span>✉ ${esc(x.email)}</span>`:''}</div><div class="actions"><button class="btn small primary" data-contact-partner="${esc(x.id)}">View Contact</button></div></article>`}
 function bind(){e.querySelectorAll('[data-contact-partner]').forEach(btn=>btn.onclick=()=>{const x=xs.find(q=>q.id===btn.dataset.contactPartner);if(!x)return;modal(x.companyName,`<span class="badge blue">${esc(x.category)}</span><h3>${esc(x.services||'Services')}</h3><p>${esc(x.description||'')}</p><div class="detail-grid"><div class="detail"><strong>Service Area</strong>${esc(x.address||'—')}</div><div class="detail"><strong>Phone</strong>${esc(x.phone||'—')}</div><div class="detail"><strong>Email</strong>${esc(x.email||'—')}</div><div class="detail"><strong>Website</strong>${x.website?`<a target="_blank" rel="noopener" href="${esc(x.website)}">Visit Website</a>`:'—'}</div></div><div class="notice">Before hiring, ask for a quotation, credentials, permits, scope of work, warranty, and written agreement.</div>`);});}
 bind();
}

function projectModal(p){
 const e=modal(p.title,`
  <span class="badge ${p.status==='Completed'?'green':p.status==='Suspended'||p.status==='Cancelled'?'red':'gold'}">${esc(p.status)}</span>
  <span class="badge blue" style="margin-left:6px">${esc(p.category||'General')}</span>
  <h2 style="margin-top:10px">${esc(p.title)}</h2>
  <p>${esc(p.description)}</p>
  ${p.photos&&p.photos.length?gallery(p.photos):''}
  <div class="progress-track"><div class="progress-fill" style="width:${Math.max(0,Math.min(100,Number(p.progress)||0))}%"></div></div>
  <div class="detail-grid" style="margin-top:14px">
   <div class="detail"><strong>Budget</strong>${money(p.budget)}</div>
   <div class="detail"><strong>Progress</strong>${esc(p.progress)}%</div>
   <div class="detail"><strong>Location</strong>${esc(p.location)}</div>
   <div class="detail"><strong>Implementing Office</strong>${esc(p.office||'—')}</div>
   <div class="detail"><strong>Start Date</strong>${esc(p.start)||'—'}</div>
   <div class="detail"><strong>Target Completion</strong>${esc(p.target)||'—'}</div>
   <div class="detail" style="grid-column:1/-1"><strong>Coordinates</strong>${p.lat&&p.lng?esc(p.lat)+', '+esc(p.lng):'Not yet set by the administrator'}</div>
  </div>
  <div class="mapembed-wrap" style="margin-top:14px"><iframe class="mapembed" loading="lazy" src="${mapsEmbed(p.lat,p.lng,p.location)}"></iframe></div>
  <div class="actions"><a class="btn primary" target="_blank" rel="noopener" href="${mapsLink(p.lat,p.lng,p.location)}">📍 Open in Google Maps</a></div>
 `,{wide:true});
 bindGallery(e,p.photos||[]);
}

function infraModal(i){
 const e=modal(i.name,`
  <span class="badge">${esc(i.type)}</span>
  <span class="badge green" style="margin-left:6px">${esc(i.status)}</span>
  <h2 style="margin-top:10px">${esc(i.name)}</h2>
  <p>${esc(i.description)}</p>
  ${i.photos&&i.photos.length?gallery(i.photos):''}
  <div class="detail-grid">
   <div class="detail"><strong>Address</strong>${esc(i.address)}</div>
   <div class="detail"><strong>Condition</strong>${esc(i.condition||'—')}</div>
   <div class="detail"><strong>Date Built</strong>${esc(i.dateBuilt||'—')}</div>
   <div class="detail"><strong>Coordinates</strong>${i.lat&&i.lng?esc(i.lat)+', '+esc(i.lng):'Not yet set'}</div>
  </div>
  <div class="mapembed-wrap" style="margin-top:14px"><iframe class="mapembed" loading="lazy" src="${mapsEmbed(i.lat,i.lng,i.address)}"></iframe></div>
  <div class="actions"><a class="btn primary" target="_blank" rel="noopener" href="${mapsLink(i.lat,i.lng,i.address)}">📍 Open in Google Maps</a></div>
 `,{wide:true});
 bindGallery(e,i.photos||[]);
}

function report(){
 if(!session){citizenAuth('login');return}
 const b=data.barangays.find(x=>x.id===session.barangayId);
 if(!b){alert('Your account is not linked to a barangay. Please contact the platform administrator.');return}
 selectedId=b.id;
 const photos=[];
 const e=modal('Citizen Infrastructure Report',box('Report Details','📝',`<div class="form-grid"><div class="field"><label>Issue Type</label><select id="t"><option>Damaged Road</option><option>Flooding</option><option>Blocked Drainage</option><option>Broken Streetlight</option><option>Damaged Bridge</option><option>Damaged Facility</option><option>Water Problem</option><option>Other</option></select></div><div class="field"><label>Location</label><input id="l" placeholder="Purok / street / landmark"></div><div class="field full"><label>Description</label><textarea id="d" placeholder="Describe the infrastructure problem..."></textarea></div><div class="field full"><label>Photos <span class="muted">(optional, up to 5)</span></label><div class="report-photo-wrap"><label class="photoadd report-photo-add"><input id="reportPhotos" type="file" accept="image/*" multiple class="hidden">📷<span>Add Photos</span><small>Up to 5 images</small></label><div id="reportPhotoPreview" class="photogrid"></div></div><p class="muted" style="font-size:12px;margin:6px 0 0">You may upload up to 5 photos showing the issue, location, or surrounding area.</p></div></div>`)+`<div class="row"><button class="btn primary" id="send">Submit Report</button></div>`);
 const input=e.querySelector('#reportPhotos'), preview=e.querySelector('#reportPhotoPreview');
 const renderPhotos=()=>{preview.innerHTML=photos.map((src,i)=>`<div class="photothumb"><img src="${src}"><button type="button" class="pthumb-x" data-rm="${i}" title="Remove photo">×</button></div>`).join(''); preview.querySelectorAll('[data-rm]').forEach(x=>x.onclick=()=>{photos.splice(Number(x.dataset.rm),1);renderPhotos();});};
 input.onchange=async()=>{
  const files=[...input.files];
  if(photos.length+files.length>5){alert('You can upload a maximum of 5 photos per report.');input.value='';return}
  for(const f of files){if(!f.type.startsWith('image/'))continue; try{photos.push(await compressImage(f,1280,0.72));}catch(err){console.error(err);}}
  renderPhotos(); input.value='';
 };
 e.querySelector('#send').onclick=()=>{
  const loc=e.querySelector('#l').value.trim();
  if(!loc){alert('Please provide a location for the report.');return}
  const ref=nextRef(data);
  data.reports.push({id:'r'+Date.now(),ref,barangayId:b.id,userId:session.userId,userName:session.name,type:e.querySelector('#t').value,location:loc,description:e.querySelector('#d').value,status:'Submitted',date:new Date().toISOString().slice(0,10),photos:photos.slice(0,5)});
  saveData(data);
  e.remove();
  modal('Report Submitted',`<div class="notice success">Your report has been submitted.</div><p>Reference number:</p><h2>${esc(ref)}</h2><p class="muted">Your ${photos.length} photo${photos.length===1?' has':'s have'} been attached to the report. You can track the status anytime from <b>My Account</b>.</p>`);
 };
}

function filteredProjects(ps){return filter==='All'?ps:ps.filter(p=>p.status===filter)}

function projectCard(p){
 const hasPhoto=p.photos&&p.photos.length;
 const statusBadge=p.status==='Completed'?'green':p.status==='Suspended'||p.status==='Cancelled'?'red':'gold';
 return `<article class="card project status-${p.status.toLowerCase()}">
  <div class="pcover ${hasPhoto?'':'ph'}" ${hasPhoto?`style="background-image:url('${p.photos[0]}')"`:''}>
   ${hasPhoto?'':`<span class="phicon">${catIcon(p.category)}</span>`}
   <div class="row">${hasPhoto?`<span class="badge ${statusBadge}">${esc(p.status)}</span><span class="badge blue">${esc(p.category||'General')}</span>`:''}</div>
  </div>
  <div class="pbody">
   ${hasPhoto?'':`<div class="row"><span class="badge ${statusBadge}">${esc(p.status)}</span><span class="badge blue">${esc(p.category||'General')}</span></div>`}
   <h3>${esc(p.title)}</h3>
   <p class="muted" style="flex:1">${esc(p.description).slice(0,110)}${p.description.length>110?'…':''}</p>
   <div class="money">${money(p.budget)}</div>
   <div class="progress-track"><div class="progress-fill" style="width:${Math.max(0,Math.min(100,Number(p.progress)||0))}%"></div></div>
   <div class="muted" style="margin-top:6px;font-size:13px">📍 ${esc(p.location)}</div>
   <div class="actions"><button class="btn primary small" data-project="${p.id}">View Project</button><a class="btn small" target="_blank" rel="noopener" href="${mapsLink(p.lat,p.lng,p.location)}">Maps</a></div>
  </div>
 </article>`;
}

function privacyNotice(){modal('BarangayInfra Privacy Notice',`<div class="privacy-copy"><h3>What we collect</h3><p>We collect only information needed to provide the account and community services: name, email, registered barangay, submitted infrastructure reports, report photos, and your notification preferences. Phone numbers are optional.</p><h3>Who can see it</h3><p>Your account and report details are visible to you and authorized administrators responsible for your registered barangay. Platform administrators may access records for system administration, security, and support. Reports are not published as a public feed by default.</p><h3>Barangay-limited updates</h3><p>Announcements, events, and report replies are filtered to your registered barangay. You do not receive another barangay's private updates.</p><h3>Your choices</h3><p>You can control optional notifications, download a copy of your account/report data, or delete your citizen account. When an account is deleted, personal identifiers on submitted reports are anonymized so the infrastructure issue can remain as a community record.</p><h3>Security</h3><p>This prototype stores data in the browser for demonstration. A production deployment should use HTTPS, server-side storage, strong authentication, access controls, encrypted backups, server-side audit logs, and a defined retention process.</p><p class="muted">Privacy notice version: 2026-08-16</p></div>`,{wide:true})}
function privacyCenter(){
 const u=data.users.find(x=>x.id===session?.userId),b=data.barangays.find(x=>x.id===session?.barangayId);if(!u)return privacyNotice();
 const ps=u.privacySettings||{reportReplies:true,barangayUpdates:true,profileVisibility:'barangay_admin_only'};
 const e=modal('Privacy Center',`<div class="notice success"><b>Fair data use:</b> Your account is linked only to your registered barangay. Other barangays cannot send you private updates or access your citizen reports.</div><div class="fbox"><div class="fbox-head"><span class="ic">🔒</span>What is protected</div><p class="muted">Your email, account details, report descriptions, and report photos are not public. They are available to you and authorized administrators for your registered barangay. Platform administrators can access records only for platform administration, security, and support.</p><label class="checkrow"><input id="privacyReplies" type="checkbox" ${ps.reportReplies!==false?'checked':''}> Allow report-reply notifications</label><label class="checkrow"><input id="privacyUpdates" type="checkbox" ${ps.barangayUpdates!==false?'checked':''}> Allow barangay announcements and event notifications</label><div class="actions" style="margin-top:12px"><button class="btn primary" id="savePrivacy">Save Settings</button><button class="btn" id="viewPrivacy">Privacy Notice</button><button class="btn" id="exportPrivacy">Download My Data</button><button class="btn danger" id="deletePrivacy">Delete My Account</button></div></div><div class="notice" style="margin-top:12px">Registered barangay: <b>${esc(b?.name||'—')}</b> · Consent: ${esc(u.privacyConsentAt?new Date(u.privacyConsentAt).toLocaleString():'recorded')}</div>` ,{wide:true});
 e.querySelector('#savePrivacy').onclick=()=>{u.privacySettings={...u.privacySettings,reportReplies:e.querySelector('#privacyReplies').checked,barangayUpdates:e.querySelector('#privacyUpdates').checked,profileVisibility:'barangay_admin_only',dismissedReplyIds:Array.isArray(u.privacySettings?.dismissedReplyIds)?u.privacySettings.dismissedReplyIds:[],dismissedAnnouncementIds:Array.isArray(u.privacySettings?.dismissedAnnouncementIds)?u.privacySettings.dismissedAnnouncementIds:[]};saveData(data);updateBadgeCount();alert('Privacy settings saved.');};
 e.querySelector('#viewPrivacy').onclick=privacyNotice;
 e.querySelector('#exportPrivacy').onclick=()=>{const mine=data.reports.filter(r=>r.userId===u.id&&r.barangayId===u.barangayId);const out={account:{name:u.name,email:u.email,barangay:b?.name||null,privacySettings:u.privacySettings,consentAt:u.privacyConsentAt},reports:mine.map(r=>({reference:r.ref,issue:r.type,location:r.location,description:r.description,status:r.status,date:r.date,photoCount:(r.photos||[]).length,replies:(r.responses||[]).map(v=>({message:v.message,date:v.date,authorRole:v.authorRole}))}))};const blob=new Blob([JSON.stringify(out,null,2)],{type:'application/json'});const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='barangayinfra-my-data.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);};
 e.querySelector('#deletePrivacy').onclick=()=>{if(!confirm('Delete your citizen account? Your personal account data will be removed. Submitted reports will be anonymized so the barangay can keep the infrastructure issue without your identity.'))return;data.reports.forEach(r=>{if(r.userId===u.id){r.userId=null;r.userName='Deleted Citizen';r.responses=(r.responses||[]).map(v=>({...v,authorId:null}));}});data.users=data.users.filter(x=>x.id!==u.id);saveData(data);clearSession();session=null;selectedId=null;enteredPortal=false;localStorage.removeItem('bi_selected_barangay');localStorage.removeItem('bi_entered_portal');e.remove();renderGeneric();};
}

function renderGeneric(){
 const c=getSiteConfig();
 const img=c.heroImage?`style="background-image:url('${esc(c.heroImage)}')"`:'';
 document.querySelector('#app').innerHTML=header()+`
 <section class="hero ${c.heroImage?'has-image':''}" ${img}><div class="container hero-grid">
  <div>
   <span class="eyebrow">CIVIC TECHNOLOGY • INFRASTRUCTURE • COMMUNITY</span>
   <h1>${esc(c.tagline)}</h1>
   <p>${esc(c.heroDescription)}</p>
   <div class="actions"><button class="btn gold" id="startCta">${esc(c.primaryCta)}</button><button class="btn ghost" id="howCta">${esc(c.secondaryCta)}</button></div>
  </div>
  <div class="hero-card"><div class="badge blue">ABOUT THE PLATFORM</div><h2 style="margin-top:12px">${esc(c.platformName)}</h2><p style="color:#dbdeff;font-size:14px">${esc(c.aboutDescription)}</p></div>
 </div></section>
 <main>
 <section class="section"><div class="container"><div class="section-head"><div><h2>Our Advocacy</h2><div class="muted">Technology that helps communities become more informed, transparent, and involved.</div></div></div><div class="grid4">${(c.advocacy||[]).map((x,i)=>`<article class="card"><div class="badge blue">0${i+1}</div><h3>${esc(x.title)}</h3><p class="muted">${esc(x.desc)}</p></article>`).join('')}</div></div></section>
 <section class="section"><div class="container grid2"><div class="card"><span class="badge red">THE GAP</span><h2 style="margin-top:10px">Problems BarangayInfra Addresses</h2>${(c.problems||[]).map(x=>`<p class="muted">• ${esc(x)}</p>`).join('')}</div><div class="card"><span class="badge green">THE PURPOSE</span><h2 style="margin-top:10px">Designed for Communities</h2><p class="muted">BarangayInfra provides a common digital space where citizens can discover infrastructure information and authorized administrators can keep community records organized and updated.</p></div></div></section>
 <section class="section" id="features"><div class="container"><div class="section-head"><div><h2>What BarangayInfra Can Offer</h2><div class="muted">A platform built around infrastructure information, transparency, and participation.</div></div></div><div class="grid4">${(c.features||[]).map((x,i)=>`<article class="card"><div style="font-size:28px">${['🏗️','📊','🗺️','📝','🔎','📢','📁','⚙️'][i%8]}</div><h3>${esc(x.title)}</h3><p class="muted">${esc(x.desc)}</p></article>`).join('')}</div></div></section>
 <section class="section" id="how"><div class="container"><div class="section-head"><div><h2>How It Works</h2><div class="muted">A simple path from discovery to community participation.</div></div></div><div class="grid4">${(c.howItWorks||[]).map((x,i)=>`<article class="card"><span class="badge blue">Step ${i+1}</span><h3>${esc(x.title)}</h3><p class="muted">${esc(x.desc)}</p></article>`).join('')}</div></div></section>
 <section class="section"><div class="container grid2"><div class="card"><span class="badge blue">FOR CITIZENS</span><h2 style="margin-top:10px">A clearer way to stay informed</h2>${(c.citizenBenefits||[]).map(x=>`<p class="muted">✓ ${esc(x)}</p>`).join('')}</div><div class="card"><span class="badge green">FOR BARANGAY ADMINISTRATORS</span><h2 style="margin-top:10px">A better way to manage information</h2>${(c.adminBenefits||[]).map(x=>`<p class="muted">✓ ${esc(x)}</p>`).join('')}</div></div></section>
 <section class="section"><div class="container"><div class="card glass-dark" style="padding:34px"><div class="section-head"><div><span class="badge blue">INFRASTRUCTURE MAP</span><h2 style="margin-top:10px;color:#fff">See infrastructure information geographically.</h2><p style="color:#cbd0e8;max-width:760px">Infrastructure projects and assets can be presented through maps so communities can better understand where development is happening and where infrastructure concerns are located.</p></div><div style="font-size:72px">🗺️</div></div></div></div></section>
 <section class="section"><div class="container"><div class="card glass-dark" style="padding:34px"><div class="section-head"><div><span class="badge gold">CIVIL ENGINEERING + TECHNOLOGY</span><h2 style="margin-top:10px;color:#fff">From infrastructure information to engineering action.</h2><p style="color:#cbd0e8;max-width:820px">BarangayInfra can grow beyond a public information portal into a practical infrastructure management and engineering ecosystem: project monitoring, asset condition tracking, risk mapping, preliminary calculators, cost planning, and a marketplace for qualified professional services.</p><div class="actions"><button class="btn gold" id="engineeringHub">Open Civil Engineering Hub</button></div></div><div style="font-size:72px">🏗️</div></div></div></div></section>
 <section class="section"><div class="container"><div class="subscribe-cta"><div><h3 style="margin-bottom:6px">${esc(c.ctaTitle)}</h3><p class="muted" style="margin:0">${esc(c.ctaDescription)}</p></div><div class="actions" style="margin:0"><button class="btn primary" id="signupCta">Create an Account</button><button class="btn" id="loginCta">Log In</button></div></div></div></section>
 </main>${siteFooter()}`;
 const goLogin=()=>citizenAuth('login');
 document.querySelector('#adminLogin')?.addEventListener('click',openAdminChooser);
 document.querySelector('#engineering')?.addEventListener('click',()=>BI_ENGINEERING.openHub());
 document.querySelector('#myBarangayHome')?.addEventListener('click',()=>{enteredPortal=true;localStorage.setItem('bi_entered_portal','1');render()});
 document.querySelector('#barangayHome')?.addEventListener('click',()=>window.scrollTo({top:0,behavior:'smooth'}));
 document.querySelector('#about')?.addEventListener('click',()=>modal(c.aboutTitle,`<p>${esc(c.aboutDescription)}</p>`));
 document.querySelector('#updates')?.addEventListener('click',citizenUpdates);
 document.querySelector('#adminPanel')?.addEventListener('click',()=>location.href='admin.html');

 const pm=document.querySelector('#publicMobileMenu'),pn=document.querySelector('#publicNav');
 if(pm&&pn)pm.onclick=()=>{const open=document.body.classList.toggle('public-nav-open');pm.setAttribute('aria-expanded',String(open))};
 const moreBtn=document.querySelector('#moreNav'),moreMenu=document.querySelector('#moreNavMenu'); if(moreBtn&&moreMenu){moreBtn.onclick=ev=>{ev.stopPropagation();const o=moreMenu.classList.toggle('open');moreBtn.setAttribute('aria-expanded',String(o));};document.addEventListener('click',ev=>{if(!ev.target.closest('.nav-more-wrap')){moreMenu.classList.remove('open');moreBtn.setAttribute('aria-expanded','false')}});}
 document.querySelector('#startCta').onclick=goLogin;
 document.querySelector('#signupCta').onclick=()=>citizenAuth('signup');
 document.querySelector('#loginCta').onclick=goLogin;
 document.querySelector('#howCta').onclick=()=>document.querySelector('#how').scrollIntoView({behavior:'smooth'});
 if(session){document.querySelector('#logout').onclick=()=>{clearSession();session=null;selectedId=null;enteredPortal=false;localStorage.removeItem('bi_selected_barangay');localStorage.removeItem('bi_entered_portal');render()};document.querySelector('#myAccount').onclick=myAccount}
 else{document.querySelector('#citizenLogin').onclick=goLogin}
 BI.wireThemeToggle();
}

function render(){
 data=getData();
 const b=selected();
 if(!enteredPortal || !b){renderGeneric();updateBadgeCount();return}
 const allPs=data.projects.filter(p=>p.barangayId===b.id);
 const ps=filteredProjects(allPs);
 const inf=data.infrastructure.filter(i=>i.barangayId===b.id);
 const ann=data.announcements.filter(a=>a.barangayId===b.id&&a.status!=='Draft').sort((x,y)=>y.date.localeCompare(x.date));
 const em=data.emergencies.filter(x=>x.barangayId===b.id&&x.status!=='Resolved');
 const totalBudget=allPs.reduce((a,p)=>a+Number(p.budget||0),0);

 document.querySelector('#app').innerHTML=header()+`
 <section class="hero ${b.heroImage?'has-image':''}" ${b.heroImage?`style="background-image:url('${b.heroImage}')"`:''}><div class="container hero-grid">
  <div>
   <span class="eyebrow">OFFICIAL BARANGAY PORTAL${b.subscribed?'':' • SUBSCRIPTION INACTIVE'}</span>
   <h1>${esc(b.name)}<br>Your Information.</h1>
   <p>${esc(b.description)}</p>
   <p>📍 ${esc(b.address)}</p>
   <div class="actions"><button class="btn gold" id="select">Select Barangay</button><a class="btn ghost" target="_blank" rel="noopener" href="${mapsLink(b.lat,b.lng,b.address)}">Open Google Maps</a></div>
  </div>
  <div class="hero-card">
   <h2>${esc(b.tagline)}</h2>
   <p style="color:#dbdeff;font-size:14px">Public portal for barangay projects, budgets, infrastructure, announcements, emergency information and citizen reports.</p>
   <b>${esc(b.municipality)}, ${esc(b.province)}</b>
  </div>
 </div></section>

 <main>
 <section class="section"><div class="container">
  <div class="grid4">
   <div class="card stat grad-a"><div class="number">${allPs.length}</div><div class="label">Total Projects</div></div>
   <div class="card stat grad-b"><div class="number">${allPs.filter(p=>p.status==='Completed').length}</div><div class="label">Completed</div></div>
   <div class="card stat grad-c"><div class="number">${allPs.filter(p=>p.status==='Ongoing').length}</div><div class="label">Ongoing</div></div>
   <div class="card stat grad-d"><div class="number">${money(totalBudget)}</div><div class="label">Total Project Budget</div></div>
  </div>
 </div></section>

 <section class="section"><div class="container">
  <div class="section-head"><div><h2>Highlights</h2><div class="muted">Photos from the barangay administrator.</div></div></div>
  <div class="highlights">${(b.highlights&&b.highlights.length)?b.highlights.map(h=>`<div class="highlight-card" style="background-image:url('${h.image}')"><span>${esc(h.caption||'')}</span></div>`).join(''):'<div class="highlight-card empty"><span>No highlight photos yet</span></div>'}</div>
 </div></section>

 <section class="section"><div class="container">
  <div class="section-head"><div><h2>Featured Projects</h2><div class="muted">Every project opens with full detail, photos and a live map.</div></div></div>
  <div class="pillbar">${['All','Planned','Ongoing','Completed','Suspended'].map(s=>`<button class="pill ${filter===s?'active':''}" data-filter="${s}">${s}</button>`).join('')}</div>
  <div class="grid">${ps.map(projectCard).join('')||'<div class="card empty">No projects match this filter.</div>'}</div>
 </div></section>

 <section class="section"><div class="container grid2">
  <div>
   <div class="section-head"><div><h2>Announcements</h2><div class="muted">Latest notices from the barangay.</div></div></div>
   <div class="grid" style="grid-template-columns:1fr">${ann.map(a=>`<article class="card"><span class="badge">${esc(a.category||'Notice')} • ${esc(a.date)}</span><h3>${esc(a.title)}</h3><p>${esc(a.content)}</p></article>`).join('')||'<div class="card empty">No announcements.</div>'}</div>
  </div>
  <div>
   <div class="section-head"><div><h2>Emergency Information</h2><div class="muted">Active alerts published by the administrator.</div></div></div>
   <div class="grid" style="grid-template-columns:1fr">${em.map(x=>`<article class="card"><span class="badge red">${esc(x.severity)}</span><h3>🚨 ${esc(x.title)}</h3><p>${esc(x.content)}</p>${x.instructions?`<p class="muted"><b>Instructions:</b> ${esc(x.instructions)}</p>`:''}</article>`).join('')||'<div class="card empty">No active emergency notices.</div>'}</div>
  </div>
 </div></section>

 <section class="section"><div class="container">
  <div class="section-head"><div><h2>Infrastructure</h2><div class="muted">Facilities and local assets, each with a live map.</div></div></div>
  <div class="grid">${inf.map(i=>{const hasPhoto=i.photos&&i.photos.length;return `<article class="card" style="padding:0;overflow:hidden"><div class="pcover ${hasPhoto?'':'ph'}" ${hasPhoto?`style="background-image:url('${i.photos[0]}')"`:''}>${hasPhoto?'':'<span class="phicon">🏢</span>'}</div><div class="pbody" style="padding:18px"><span class="badge">${esc(i.type)}</span><h3>${esc(i.name)}</h3><p class="muted">${esc(i.description)}</p><p class="muted" style="font-size:13px">📍 ${esc(i.address)}</p><div class="row"><span class="badge green">${esc(i.status)}</span></div><div class="actions"><button class="btn small primary" data-infra="${i.id}">View Details</button><a class="btn small" target="_blank" rel="noopener" href="${mapsLink(i.lat,i.lng,i.address)}">Maps</a></div></div></article>`}).join('')||'<div class="card empty">No infrastructure records.</div>'}</div>
 </div></section>

 <section class="section"><div class="container">
  <div class="section-head"><div><h2>Local Partner Services</h2><div class="muted">Need roofing, plumbing, electrical, construction, surveying, or other technical work? Find service providers listed by your registered barangay.</div></div><button class="btn primary" id="viewPartners">Browse Partner Directory</button></div>
  <div class="grid3">${(data.contractorPartners||[]).filter(x=>x.barangayId===b.id).slice(0,3).map(x=>`<article class="card partner-card"><span class="badge blue">${esc(x.category)}</span>${x.verified?'<span class="badge green" style="margin-left:6px">Barangay Partner</span>':''}<h3>${esc(x.companyName)}</h3><p class="muted">${esc(x.services||x.description||'Engineering and contracting services.')}</p><div class="partner-meta">${x.phone?`<span>☎ ${esc(x.phone)}</span>`:''}${x.address?`<span>📍 ${esc(x.address)}</span>`:''}</div></article>`).join('')||'<div class="card empty">No partner services listed yet.</div>'}</div>
 </div></section>

 <section class="section"><div class="container grid2">
  <div class="card">
   <div class="section-head"><div><h2>Citizen Report</h2><div class="muted">Report a road, drainage, facility or other infrastructure concern.</div></div></div>
   <p class="muted">Reports are tied to your citizen account so you can track their status under <b>My Account</b>. ${session?'':'You will be asked to log in or create a free account first.'}</p>
   <button class="btn primary" id="report">Submit Report</button>
  </div>
  <div class="floaty">
   <h3>Real Google Maps on every record</h3>
   <p>Every project and facility is anchored to a real address with an embedded, live map — not a placeholder.</p>
   <a class="btn gold" target="_blank" rel="noopener" href="${mapsLink(b.lat,b.lng,b.address)}">View Barangay on Maps</a>
  </div>
 </div></section>

 <section class="section"><div class="container"><div class="grid3"><div class="card"><span class="badge blue">MONITOR</span><h3>Construction Progress</h3><p class="muted">Before/during/after photos, progress percentages and project evidence.</p></div><div class="card"><span class="badge green">ASSESS</span><h3>Infrastructure Health</h3><p class="muted">Track asset condition, inspections, age, reports and maintenance priorities.</p></div><div class="card"><span class="badge red">RESPOND</span><h3>Risk & Citizen Reports</h3><p class="muted">Combine community reports with hazard exposure to support maintenance decisions.</p></div></div><div class="actions" style="justify-content:center;margin-top:16px"><button class="btn primary" id="engineeringHub">Open Civil Engineering Hub</button></div></div></section>
 <section class="section"><div class="container">
  <div class="subscribe-cta">
   <div><h3 style="margin-bottom:6px">Is your barangay not on BarangayInfra yet?</h3><p class="muted" style="margin:0">Get your own subscribed portal — projects, infrastructure, announcements, and citizen reports — set up in a few minutes.</p></div>
   <button class="btn primary" id="subscribeCta">Subscribe Your Barangay</button>
  </div>
 </div></section>
 </main>
 ${siteFooter()}`;

 document.querySelector('#select').onclick=selector;

 document.querySelector('#updates')?.addEventListener('click',citizenUpdates);
 document.querySelector('#adminPanel')?.addEventListener('click',()=>location.href='admin.html');
 const pm=document.querySelector('#publicMobileMenu'),pn=document.querySelector('#publicNav');
 if(pm&&pn)pm.onclick=()=>{const open=document.body.classList.toggle('public-nav-open');pm.setAttribute('aria-expanded',String(open))};
 const moreBtn=document.querySelector('#moreNav'),moreMenu=document.querySelector('#moreNavMenu'); if(moreBtn&&moreMenu){moreBtn.onclick=ev=>{ev.stopPropagation();const o=moreMenu.classList.toggle('open');moreBtn.setAttribute('aria-expanded',String(o));};document.addEventListener('click',ev=>{if(!ev.target.closest('.nav-more-wrap')){moreMenu.classList.remove('open');moreBtn.setAttribute('aria-expanded','false')}});}
 document.querySelector('#adminLogin')?.addEventListener('click',openAdminChooser);
 document.querySelector('#engineering')?.addEventListener('click',()=>BI_ENGINEERING.openHub());
 document.querySelector('#myBarangayHome')?.addEventListener('click',()=>{enteredPortal=true;localStorage.setItem('bi_entered_portal','1');render()});
 document.querySelector('#engineeringHub')?.addEventListener('click',()=>BI_ENGINEERING.openHub());
 document.querySelector('#barangayHome')?.addEventListener('click',()=>window.scrollTo({top:0,behavior:'smooth'}));
 document.querySelector('#privacy').onclick=privacyCenter;
 document.querySelector('#privacy').onclick=privacyCenter;
 document.querySelector('#about').onclick=()=>modal('About BarangayInfra','<p>BarangayInfra is a subscription-based, multi-barangay community information platform. Each subscribed barangay manages its own projects, infrastructure, announcements, emergency information and citizen reports through its own administrator account.</p>');
 document.querySelector('#report').onclick=report;
 document.querySelector('#viewPartners')?.addEventListener('click',partnerServices);
 document.querySelector('#subscribeCta').onclick=()=>subscribeFlow({});
 if(session){document.querySelector('#logout').onclick=()=>{clearSession();session=null;render()};document.querySelector('#myAccount').onclick=myAccount}
 else document.querySelector('#citizenLogin').onclick=()=>citizenAuth('login');
 document.querySelectorAll('[data-project]').forEach(x=>x.onclick=()=>projectModal(allPs.find(p=>p.id===x.dataset.project)));
 document.querySelectorAll('[data-infra]').forEach(x=>x.onclick=()=>infraModal(inf.find(i=>i.id===x.dataset.infra)));
 document.querySelectorAll('[data-filter]').forEach(x=>x.onclick=()=>{filter=x.dataset.filter;render()});
 updateBadgeCount();
 BI.wireThemeToggle();
}
render();
})();
