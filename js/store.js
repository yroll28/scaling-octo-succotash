(function(){
const KEY='barangayinfra_data_v5', SESSION='barangayinfra_session_v5', SITE_KEY='barangayinfra_site_v1';

/* ---------------- Complete, current (2026) Philippine Region → Province structure ----------------
   18 regions / 82 provinces, incl. Negros Island Region (RA 12000, 2024) and the
   Maguindanao del Norte / Maguindanao del Sur split (RA 11550).
   Cities/municipalities and barangays are NOT hard-coded here — see README for why —
   admins type the real municipality/barangay name for the tenant they're onboarding. */
const PH_GEO=[
 {region:'National Capital Region (NCR)',provinces:['Metro Manila']},
 {region:'Cordillera Administrative Region (CAR)',provinces:['Abra','Apayao','Benguet','Ifugao','Kalinga','Mountain Province']},
 {region:'Region I – Ilocos Region',provinces:['Ilocos Norte','Ilocos Sur','La Union','Pangasinan']},
 {region:'Region II – Cagayan Valley',provinces:['Batanes','Cagayan','Isabela','Nueva Vizcaya','Quirino']},
 {region:'Region III – Central Luzon',provinces:['Aurora','Bataan','Bulacan','Nueva Ecija','Pampanga','Tarlac','Zambales']},
 {region:'Region IV-A – CALABARZON',provinces:['Batangas','Cavite','Laguna','Quezon','Rizal']},
 {region:'MIMAROPA Region',provinces:['Marinduque','Occidental Mindoro','Oriental Mindoro','Palawan','Romblon']},
 {region:'Region V – Bicol Region',provinces:['Albay','Camarines Norte','Camarines Sur','Catanduanes','Masbate','Sorsogon']},
 {region:'Region VI – Western Visayas',provinces:['Aklan','Antique','Capiz','Guimaras','Iloilo']},
 {region:'Region VII – Central Visayas',provinces:['Bohol','Cebu']},
 {region:'Negros Island Region (NIR)',provinces:['Negros Occidental','Negros Oriental','Siquijor']},
 {region:'Region VIII – Eastern Visayas',provinces:['Biliran','Eastern Samar','Leyte','Northern Samar','Samar','Southern Leyte']},
 {region:'Region IX – Zamboanga Peninsula',provinces:['Zamboanga del Norte','Zamboanga del Sur','Zamboanga Sibugay']},
 {region:'Region X – Northern Mindanao',provinces:['Bukidnon','Camiguin','Lanao del Norte','Misamis Occidental','Misamis Oriental']},
 {region:'Region XI – Davao Region',provinces:['Davao de Oro','Davao del Norte','Davao del Sur','Davao Occidental','Davao Oriental']},
 {region:'Region XII – SOCCSKSARGEN',provinces:['Cotabato','Sarangani','South Cotabato','Sultan Kudarat']},
 {region:'Region XIII – Caraga',provinces:['Agusan del Norte','Agusan del Sur','Dinagat Islands','Surigao del Norte','Surigao del Sur']},
 {region:'Bangsamoro Autonomous Region (BARMM)',provinces:['Basilan','Lanao del Sur','Maguindanao del Norte','Maguindanao del Sur','Sulu','Tawi-Tawi']}
];

// ==================================================
// EDIT WEBSITE CONTENT HERE
// Platform-wide text shown on the generic homepage, before any
// barangay has been selected or a citizen has logged in. Per-barangay
// content (name, tagline, description, hero image, highlights) lives on
// each barangay record instead, and is edited from the Barangay Admin →
// Website page — not here.
// ==================================================
const SITE_CONFIG={
 platformName:'BarangayInfra',
 subtitle:'Civic Technology for Transparent and Better Communities',
 tagline:'Building Transparency. Empowering Communities.',
 heroDescription:'BarangayInfra is a digital platform designed to make barangay infrastructure information more accessible, organized, transparent, and citizen-centered — connecting communities, local administrators, and infrastructure information in one place.',
 heroImage:'',
 primaryCta:'Get Started',
 secondaryCta:'Learn How It Works',
 aboutTitle:'What is BarangayInfra?',
 aboutDescription:'BarangayInfra is a civic-technology platform that helps communities and barangay governments organize, present, monitor, and communicate infrastructure information. It is designed to support transparency, accountability, citizen participation, and better local infrastructure management.',
 advocacy:[
  {title:'Transparency',desc:'Make infrastructure information easier for citizens to access, understand, and follow.'},
  {title:'Accountability',desc:'Support responsible documentation, monitoring, and public visibility of infrastructure projects.'},
  {title:'Citizen Participation',desc:'Give residents practical ways to stay informed and raise infrastructure concerns.'},
  {title:'Better Management',desc:'Help barangays organize projects, records, reports, updates, and infrastructure information.'}
 ],
 problems:[
  'Infrastructure information can be scattered across documents, offices, and announcements.',
  'Residents may have difficulty knowing what projects are planned, ongoing, or completed.',
  'Project updates and supporting documentation may not be easy for ordinary citizens to access.',
  'Communities need a simpler way to report infrastructure concerns and follow their status.'
 ],
 features:[
  {title:'Infrastructure Project Directory',desc:'Centralize projects, status, timelines, budgets, locations, photos, and documentation.'},
  {title:'Project Monitoring',desc:'Present progress and updates in a simple, understandable format.'},
  {title:'Infrastructure Map',desc:'Help communities understand where projects and infrastructure assets are located.'},
  {title:'Citizen Reports',desc:'Allow residents to submit infrastructure concerns and track submitted reports.'},
  {title:'Transparency Dashboard',desc:'Turn organized infrastructure data into information people can actually understand.'},
  {title:'Announcements & Updates',desc:'Publish important community and infrastructure-related information.'},
  {title:'Documentation',desc:'Keep project records, images, updates, and related information organized.'},
  {title:'Administrative Management',desc:'Give authorized administrators tools to manage their assigned community information.'}
 ],
 howItWorks:[
  {title:'Discover',desc:'Learn what BarangayInfra can do for citizens and barangay governments.'},
  {title:'Create an Account',desc:'Sign up or log in to access the community features available to your account.'},
  {title:'Explore',desc:'View infrastructure projects, updates, maps, reports, and other available information.'},
  {title:'Participate',desc:'Submit infrastructure concerns and stay informed about community developments.'},
  {title:'Stay Informed',desc:'Follow updates and use organized information to better understand local infrastructure.'}
 ],
 citizenBenefits:['Know what is being built in your community.','Stay informed about infrastructure projects and updates.','Access organized project information.','Report infrastructure concerns.','Participate in community development.'],
 adminBenefits:['Manage infrastructure projects and records.','Update project status and progress.','Publish announcements and updates.','Manage citizen reports.','Upload project documentation and images.','Maintain organized infrastructure information.'],
 ctaTitle:'Be Part of a More Informed Community',
 ctaDescription:'BarangayInfra aims to make infrastructure information more accessible and communities more involved in local development.',
 footerText:'BarangayInfra • Infrastructure transparency, citizen participation, and better community information.',
 // Customer service / contact details shown in the site footer on every public page.
 // Edited by the Platform Administrator only (Platform Admin → Public Landing Page).
 supportEmail:'support@barangayinfra.local',
 supportPhone:'(02) 8000-0000',
 supportHours:'Monday–Friday, 8:00 AM – 5:00 PM',
 officeAddress:'BarangayInfra Support Center, Metro Manila, Philippines',
 facebookUrl:'',
 messengerUrl:''
};

const seed={
 barangays:[
  {id:'0806412021',region:'Region VIII – Eastern Visayas',province:'Southern Leyte',municipality:'Saint Bernard',name:'Malibago',subscribed:true,subscription:'ACTIVE',subStart:'2026-01-01',subEnd:'2027-01-01',plan:'Standard',address:'Barangay Malibago, Saint Bernard, Southern Leyte, Philippines',lat:10.2969,lng:125.1851,siteName:'Barangay Malibago',tagline:'Your Barangay. Your Information. Your Voice.',description:'Official community information portal for projects, infrastructure, announcements, emergency information, and citizen reports.',phone:'(053) 000-0000',email:'info@malibago.barangayinfra.local',logo:'🏛',heroImage:null,highlights:[]},
  {id:'0806412002',region:'Region VIII – Eastern Visayas',province:'Southern Leyte',municipality:'Saint Bernard',name:'Anahawan',subscribed:true,subscription:'ACTIVE',subStart:'2026-02-01',subEnd:'2027-02-01',plan:'Standard',address:'Barangay Anahawan, Saint Bernard, Southern Leyte, Philippines',lat:10.28,lng:125.17,siteName:'Barangay Anahawan',tagline:'Your Barangay. Your Information. Your Voice.',description:'Official community information portal.',phone:'',email:'',logo:'🏛',heroImage:null,highlights:[]},
  {id:'0806412004',region:'Region VIII – Eastern Visayas',province:'Southern Leyte',municipality:'Saint Bernard',name:'Hampipila',subscribed:false,subscription:'EXPIRED',subStart:'2025-01-01',subEnd:'2026-01-01',plan:'Trial',address:'Barangay Hampipila, Saint Bernard, Southern Leyte, Philippines',lat:10.27,lng:125.16,siteName:'Barangay Hampipila',tagline:'Your Barangay. Your Information. Your Voice.',description:'This barangay subscription has expired.',phone:'',email:'',logo:'🏛',heroImage:null,highlights:[]},
  {id:'0806415011',region:'Region VIII – Eastern Visayas',province:'Southern Leyte',municipality:'Sogod',name:'Poblacion',subscribed:true,subscription:'ACTIVE',subStart:'2026-03-01',subEnd:'2027-03-01',plan:'Premium',address:'Barangay Poblacion, Sogod, Southern Leyte, Philippines',lat:10.3833,lng:124.9833,siteName:'Barangay Poblacion',tagline:'Your Barangay. Your Information. Your Voice.',description:'Official community information portal for Barangay Poblacion, Sogod.',phone:'',email:'',logo:'🏛',heroImage:null,highlights:[]},
  {id:'0722206036',region:'Region VII – Central Visayas',province:'Cebu',municipality:'Cebu City',name:'Lahug',subscribed:true,subscription:'ACTIVE',subStart:'2026-04-01',subEnd:'2027-04-01',plan:'Premium',address:'Barangay Lahug, Cebu City, Cebu, Philippines',lat:10.3300,lng:123.9020,siteName:'Barangay Lahug',tagline:'Your Barangay. Your Information. Your Voice.',description:'Official community information portal for Barangay Lahug, Cebu City.',phone:'',email:'',logo:'🏛',heroImage:null,highlights:[]}
 ],
 projects:[
  {id:'p1',barangayId:'0806412021',category:'Roads',title:'Barangay Road Rehabilitation',status:'Ongoing',budget:2500000,progress:68,description:'Road rehabilitation and improvement project for priority sections serving residents and local traffic.',location:'Purok 2, Malibago',start:'2026-01-15',target:'2026-12-15',office:'Barangay Engineering Office',lat:10.2969,lng:125.1851,photos:[]},
  {id:'p2',barangayId:'0806412021',category:'Facilities',title:'Multi-Purpose Evacuation Center',status:'Completed',budget:1800000,progress:100,description:'Completed community facility for evacuation, meetings, and emergency response.',location:'Barangay Malibago',start:'2025-02-01',target:'2025-12-20',office:'Barangay Development Council',lat:10.2974,lng:125.1842,photos:[]},
  {id:'p3',barangayId:'0806412021',category:'Drainage',title:'Drainage Improvement',status:'Ongoing',budget:700000,progress:35,description:'Drainage improvement along flood-prone residential areas.',location:'Purok 1, Malibago',start:'2026-04-01',target:'2026-10-30',office:'Barangay Engineering Office',lat:10.2982,lng:125.186,photos:[]},
  {id:'p4',barangayId:'0806412021',category:'Health',title:'Health Station Upgrade',status:'Planned',budget:950000,progress:0,description:'Expansion and equipment upgrade for the barangay health station.',location:'Barangay Malibago',start:'2026-11-01',target:'2027-05-01',office:'Barangay Health Office',lat:10.297,lng:125.1847,photos:[]}
 ],
 infrastructure:[
  {id:'i1',barangayId:'0806412021',name:'Barangay Hall',type:'Government Facility',status:'Operational',condition:'Good',description:'Main administrative office.',address:'Barangay Malibago, Saint Bernard, Southern Leyte',lat:10.2969,lng:125.1851,dateBuilt:'2010-06-01',photos:[]},
  {id:'i2',barangayId:'0806412021',name:'Multi-Purpose Hall',type:'Community Facility',status:'Operational',condition:'Good',description:'Facility for assemblies, activities, and emergency use.',address:'Barangay Malibago, Saint Bernard, Southern Leyte',lat:10.2974,lng:125.1842,dateBuilt:'2019-03-01',photos:[]},
  {id:'i3',barangayId:'0806412021',name:'Barangay Health Station',type:'Health',status:'Operational',condition:'Fair',description:'Primary local health service point.',address:'Barangay Malibago, Saint Bernard, Southern Leyte',lat:10.297,lng:125.1847,dateBuilt:'2015-09-01',photos:[]}
 ],
 announcements:[
  {id:'a1',barangayId:'0806412021',title:'Barangay Assembly Meeting',date:'2026-08-20',category:'Assembly',status:'Published',content:'Residents are invited to attend the scheduled barangay assembly to discuss ongoing projects and community concerns.'},
  {id:'a2',barangayId:'0806412021',title:'Road Improvement Update',date:'2026-08-10',category:'Project Update',status:'Published',content:'The road improvement project is currently at 68% progress and remains on schedule for completion this year.'}
 ],
 emergencies:[
  {id:'e1',barangayId:'0806412021',title:'Emergency Hotline Information',severity:'Information',status:'Active',datetime:'2026-08-01 08:00',location:'Barangay-wide',instructions:'Save the barangay emergency hotline for urgent concerns.',content:'For urgent barangay concerns, contact the barangay office or local emergency response team.'}
 ],
 reports:[],
 auditLog:[],
 users:[
  {id:'u1',role:'barangay_admin',barangayId:'0806412021',email:'admin@malibago.barangayinfra.local',passwordHash:'lX5qdjxKFyawWFcmnd25Arhmh4V+YFnZwgcPLULB8ek=',passwordSalt:'5bkSe4zho4+6WrEvlZ7opw==',name:'Malibago Administrator'},
  {id:'u2',role:'barangay_admin',barangayId:'0806412002',email:'admin@anahawan.barangayinfra.local',passwordHash:'s7nHY+GlXVtt2v5nT/mWn6YHskP+niXGbCZHziXeMk0=',passwordSalt:'reQxa2G0n1Nv7wF+Y3ZZXg==',name:'Anahawan Administrator'},
  {id:'u3',role:'platform_admin',barangayId:null,email:'owner@barangayinfra.local',passwordHash:'3KoCWEqbQHB6LHmZAMmza/9qD5mM7BDiTTdWuHc2scM=',passwordSalt:'80I3Kq9KzZ+vHalKF/2wUQ==',name:'BarangayInfra Platform Administrator'},
  {id:'u4',role:'citizen',barangayId:'0806412021',email:'citizen@demo.local',passwordHash:'W42m3ZhjTUwNNY7AeDAygSgh6l2xYS+YRqfdbHlIWas=',passwordSalt:'/2u3CQh++l6UzPRR+oPF3w==',name:'Juana Dela Cruz',privacyConsentAt:'2026-08-16T00:00:00.000Z',privacyPolicyVersion:'2026-08-16',privacySettings:{reportReplies:true,barangayUpdates:true,profileVisibility:'barangay_admin_only'}}
 ],
 reportSeq:124
};

function clone(v){return JSON.parse(JSON.stringify(v))}

/* Backfill fields for records saved by earlier versions so nothing crashes on old localStorage data. */
function normalize(d){
 // Keep the built-in demo/system accounts available in the prototype even if an older
 // browser build saved data without one of them. Existing accounts are never overwritten.
 (seed.users||[]).forEach(su=>{if(su.id&&!(d.users||[]).some(u=>u.id===su.id))d.users.push(clone(su));});
 (d.barangays||[]).forEach(b=>{
  if(!('heroImage' in b))b.heroImage=null;
  if(!Array.isArray(b.highlights))b.highlights=[];
  if(!('plan' in b))b.plan='Standard';
 });
 (d.projects||[]).forEach(p=>{if(!Array.isArray(p.photos))p.photos=[]});
 (d.infrastructure||[]).forEach(i=>{if(!Array.isArray(i.photos))i.photos=[]});
 if(!Array.isArray(d.auditLog))d.auditLog=[];
 (d.reports||[]).forEach(r=>{if(!Array.isArray(r.responses))r.responses=[]});
 if(typeof d.reportSeq!=='number')d.reportSeq=124;
 if(!Array.isArray(d.contractorPartners))d.contractorPartners=[];
 return d;
}

function getSiteConfig(){
 try{const saved=JSON.parse(localStorage.getItem(SITE_KEY));if(saved&&typeof saved==='object')return Object.assign(clone(SITE_CONFIG),saved)}catch(e){}
 return clone(SITE_CONFIG);
}
function saveSiteConfig(c){try{localStorage.setItem(SITE_KEY,JSON.stringify(c));return true}catch(e){alert('Could not save landing page settings.');return false}}

function getData(){
 try{const d=JSON.parse(localStorage.getItem(KEY));if(d&&d.barangays&&d.users)return normalizePrivacy(normalize(d))}catch(e){}
 const d=normalizePrivacy(clone(seed));localStorage.setItem(KEY,JSON.stringify(d));return d;
}
function saveData(d){
 try{localStorage.setItem(KEY,JSON.stringify(d));return true}
 catch(e){alert('Could not save — browser storage is full. Large photos take the most space; try removing a few images, or export a backup and clear old data.');return false}
}

function normalizePrivacy(d){
 (d.users||[]).forEach(u=>{
  if(u.role==='citizen'){
   if(!u.privacyPolicyVersion)u.privacyPolicyVersion='2026-08-16';
   if(!('privacyConsentAt' in u))u.privacyConsentAt=null;
   if(!u.privacySettings)u.privacySettings={reportReplies:true,barangayUpdates:true,profileVisibility:'barangay_admin_only'};
   if(typeof u.privacySettings.reportReplies!=='boolean')u.privacySettings.reportReplies=true;
   if(typeof u.privacySettings.barangayUpdates!=='boolean')u.privacySettings.barangayUpdates=true;
   if(!u.privacySettings.profileVisibility)u.privacySettings.profileVisibility='barangay_admin_only';
   if(!Array.isArray(u.privacySettings.dismissedReplyIds))u.privacySettings.dismissedReplyIds=[];
   if(!Array.isArray(u.privacySettings.dismissedAnnouncementIds))u.privacySettings.dismissedAnnouncementIds=[];
  }
 });
 (d.reports||[]).forEach(r=>{if(!r.visibility)r.visibility='private_to_reporter_and_barangay_admin';if(!r.userName)r.userName='Citizen'});
 return d;
}
function b64(buf){return btoa(String.fromCharCode(...new Uint8Array(buf)))}
function fromB64(str){return Uint8Array.from(atob(str),c=>c.charCodeAt(0))}
async function hashPassword(password,saltB64){
 const salt=saltB64?fromB64(saltB64):crypto.getRandomValues(new Uint8Array(16));
 const key=await crypto.subtle.importKey('raw',new TextEncoder().encode(String(password)),{name:'PBKDF2'},false,['deriveBits']);
 const bits=await crypto.subtle.deriveBits({name:'PBKDF2',salt,iterations:120000,hash:'SHA-256'},key,256);
 return {hash:b64(bits),salt:b64(salt)};
}
async function verifyPassword(user,password){
 if(user.passwordHash&&user.passwordSalt){const h=await hashPassword(password,user.passwordSalt);return h.hash===user.passwordHash}
 if(Object.prototype.hasOwnProperty.call(user,'password')){const ok=user.password===password;if(ok){const h=await hashPassword(password);delete user.password;user.passwordHash=h.hash;user.passwordSalt=h.salt}return ok}
 return false;
}

async function authenticate(data,email,password,role){
 const em=String(email||'').trim().toLowerCase();
 const pw=String(password||'');
 const demoMap={
  'owner@barangayinfra.local':{role:'platform_admin',password:'Owner@12345',id:'u3',name:'Platform Owner'},
  'admin@malibago.barangayinfra.local':{role:'barangay_admin',password:'Admin@12345',id:'u1',name:'Malibago Administrator',barangayId:'0806412021'},
  'admin@anahawan.barangayinfra.local':{role:'barangay_admin',password:'Admin@12345',id:'u2',name:'Anahawan Administrator',barangayId:'0806412002'},
  'citizen@demo.local':{role:'citizen',password:'Citizen@123',id:'u4',name:'Juana Dela Cruz',barangayId:'0806412021'}
 };
 let u=(data.users||[]).find(x=>x.role===role&&String(x.email||'').trim().toLowerCase()===em);
 // Prototype demo recovery: recreate/repair a missing demo account without touching real users.
 const demo=demoMap[em];
 if(!u && demo && demo.role===role && pw===demo.password){
   u={id:demo.id,role:demo.role,name:demo.name,email:em,barangayId:demo.barangayId||null,active:true};
   const existing=(data.users||[]).findIndex(x=>x.id===u.id);
   if(existing>=0) data.users[existing]=u; else data.users.push(u);
   try{saveData(data)}catch(e){}
   return u;
 }
 if(!u)return null;
 let ok=await verifyPassword(u,pw);
 if(!ok && demo && demo.role===role && pw===demo.password){
   // Repair a demo account even when an old hash/password was corrupted.
   u.name=u.name||demo.name; u.barangayId=u.barangayId||demo.barangayId||null; u.active=true;
   try{
     const h=await hashPassword(demo.password);
     u.passwordHash=h.hash; u.passwordSalt=h.salt; delete u.password;
     saveData(data);
     ok=true;
   }catch(e){ ok=false; }
 }
 return ok?u:null;
}
function logAction(data,session,action,details){
 data.auditLog=data.auditLog||[];
 data.auditLog.unshift({id:'log'+Date.now()+Math.random().toString(16).slice(2,6),actor:session?(session.name||session.email||session.role):'system',role:session?session.role:'system',barangayId:session?session.barangayId:null,action,details,date:new Date().toISOString()});
 if(data.auditLog.length>500)data.auditLog.length=500;
}
function nextRef(data){
 data.reportSeq=(data.reportSeq||100)+1;
 const y=new Date().getFullYear();
 return 'BI-'+y+'-'+String(data.reportSeq).padStart(5,'0');
}

/* Resize + compress an uploaded image file to a base64 JPEG data URL, so a handful of
   photos comfortably fit inside localStorage's ~5-10MB per-origin quota. */
function compressImage(file,maxDim,quality){
 maxDim=maxDim||1280;quality=quality||0.72;
 return new Promise((resolve,reject)=>{
  if(!file||!file.type||file.type.indexOf('image/')!==0){reject(new Error('Not an image file'));return}
  const reader=new FileReader();
  reader.onerror=()=>reject(new Error('Could not read file'));
  reader.onload=()=>{
   const img=new Image();
   img.onerror=()=>reject(new Error('Could not decode image'));
   img.onload=()=>{
    let w=img.width,h=img.height;
    if(w>h&&w>maxDim){h=Math.round(h*maxDim/w);w=maxDim}
    else if(h>=w&&h>maxDim){w=Math.round(w*maxDim/h);h=maxDim}
    const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;
    canvas.getContext('2d').drawImage(img,0,0,w,h);
    resolve(canvas.toDataURL('image/jpeg',quality));
   };
   img.src=reader.result;
  };
  reader.readAsDataURL(file);
 });
}

/* Pull lat/lng out of a pasted Google Maps URL (share link, place link, or a plain "lat,lng"). */
function parseMapsLink(v){
 v=String(v||'').trim();
 let m=v.match(/@(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)/); if(m)return{lat:parseFloat(m[1]),lng:parseFloat(m[2])};
 m=v.match(/!3d(-?\d+(?:\.\d+)?)!4d(-?\d+(?:\.\d+)?)/); if(m)return{lat:parseFloat(m[1]),lng:parseFloat(m[2])};
 m=v.match(/[?&]q=(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)/); if(m)return{lat:parseFloat(m[1]),lng:parseFloat(m[2])};
 m=v.match(/^(-?\d+(?:\.\d+)?)\s*,\s*(-?\d+(?:\.\d+)?)$/); if(m)return{lat:parseFloat(m[1]),lng:parseFloat(m[2])};
 return null;
}

window.BI={
 KEY,SESSION,SITE_KEY,seed,clone,getData,saveData,getSiteConfig,saveSiteConfig,logAction,nextRef,compressImage,parseMapsLink,PH_GEO,SITE_CONFIG,hashPassword,verifyPassword,authenticate,
 getSession(){try{return JSON.parse(localStorage.getItem(SESSION)||'null')}catch(e){return null}},
 setSession(s){localStorage.setItem(SESSION,JSON.stringify(s))},
 clearSession(){localStorage.removeItem(SESSION)},
 mapsLink(lat,lng,address){return (lat&&lng)?('https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(lat+','+lng)):('https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(address||'Philippines'))},
 mapsEmbed(lat,lng,address){
  const q=(lat&&lng)?(lat+','+lng):(address||'Philippines');
  return 'https://www.google.com/maps?q='+encodeURIComponent(q)+'&z=16&output=embed';
 },
 money(v){return new Intl.NumberFormat('en-PH',{style:'currency',currency:'PHP',maximumFractionDigits:0}).format(Number(v)||0)},
 esc(v){return String(v??'').replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#039;'}[m]))},
 validEmail(v){return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(v||'').trim())},
 /* ---------- Light / dark theme ---------- */
 THEME_KEY:'bi_theme',
 getTheme(){try{return localStorage.getItem('bi_theme')==='light'?'light':'dark'}catch(e){return 'dark'}},
 setTheme(t){t=t==='light'?'light':'dark';try{localStorage.setItem('bi_theme',t)}catch(e){} if(t==='light')document.documentElement.setAttribute('data-theme','light');else document.documentElement.removeAttribute('data-theme'); return t},
 toggleTheme(){return BI.setTheme(BI.getTheme()==='light'?'dark':'light')},
 themeToggleHTML(){const light=BI.getTheme()==='light';return `<button type="button" class="theme-toggle" id="themeToggle" aria-label="Switch to ${light?'dark':'light'} mode" title="Switch to ${light?'dark':'light'} mode"><span aria-hidden="true">${light?'🌙':'☀️'}</span><span class="theme-toggle-label">${light?'Dark':'Light'}</span></button>`},
 wireThemeToggle(root){
  (root||document).querySelectorAll('#themeToggle').forEach(btn=>{
   btn.onclick=()=>{
    const t=BI.toggleTheme();
    document.querySelectorAll('#themeToggle').forEach(b=>{
     b.querySelector('span[aria-hidden]').textContent=t==='light'?'🌙':'☀️';
     const lbl=b.querySelector('.theme-toggle-label'); if(lbl)lbl.textContent=t==='light'?'Dark':'Light';
     const nextMode=t==='light'?'dark':'light';
     b.setAttribute('aria-label','Switch to '+nextMode+' mode'); b.title='Switch to '+nextMode+' mode';
    });
   };
  });
 }
};
BI.getData();
BI.setTheme(BI.getTheme()); // keep <html data-theme> in sync in case the inline bootstrap script was skipped
})();

/* BarangayInfra animated statistics */
(function(){
  function animateValue(el){
    if(!el || el.dataset.countAnimated==='1') return;
    const text=(el.textContent||'').trim();
    if(!text || !/\d/.test(text)) return;
    const match=text.match(/^(.*?)([+-]?[\d,]+(?:\.\d+)?)(.*)$/);
    if(!match) return;
    const prefix=match[1], raw=match[2], suffix=match[3];
    const target=parseFloat(raw.replace(/,/g,''));
    if(!Number.isFinite(target)) return;
    el.dataset.countAnimated='1';
    const decimals=(raw.split('.')[1]||'').length;
    const start=performance.now(), duration=Math.min(1800, Math.max(900, 900 + String(Math.abs(target)).length*35));
    function format(v){
      const n=decimals?Number(v.toFixed(decimals)):Math.round(v);
      return n.toLocaleString('en-PH',{minimumFractionDigits:decimals,maximumFractionDigits:decimals});
    }
    function frame(now){
      const p=Math.min(1,(now-start)/duration);
      const eased=1-Math.pow(1-p,3);
      el.textContent=prefix+format(target*eased)+suffix;
      if(p<1) requestAnimationFrame(frame); else el.textContent=prefix+format(target)+suffix;
    }
    el.textContent=prefix+format(0)+suffix;
    requestAnimationFrame(frame);
  }
  function scan(root){
    if(!root || !root.querySelectorAll) return;
    root.querySelectorAll('.stat .number').forEach(animateValue);
    if(root.matches && root.matches('.stat .number')) animateValue(root);
  }
  window.animateBarangayInfraStats=()=>scan(document);
  document.addEventListener('DOMContentLoaded',()=>{
    scan(document);
    const observer=new MutationObserver(mutations=>{
      mutations.forEach(m=>m.addedNodes.forEach(n=>{
        if(n.nodeType===1) scan(n);
      }));
    });
    observer.observe(document.body,{childList:true,subtree:true});
  });
})();
