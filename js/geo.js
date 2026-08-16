/* BarangayInfra Philippines Geographic Directory
   PSGC Cloud v2 integration. Supports regular province-based areas,
   independent cities, and NCR (which has no provinces).
*/
(function(){
  const BASE='https://psgc.cloud/api/v2';
  const cache=new Map();
  function normalize(x){return {
    code:String(x.code||x.psgc_code||x.psgcCode||''),
    name:(x.name||x.area_name||'')==='City Of Tacloban'?'Tacloban City':(x.name||x.area_name||''),
    region:String(x.region||x.region_code||x.reg||''),
    province:String(x.province||x.province_code||x.prv||''),
    type:x.type||x.geographic_level||'',
    city_municipality:(String(x.city_municipality||x.cityMunicipality||x.municipality||x.city||x.city_municipality_code||'')==='City Of Tacloban'?'Tacloban City':String(x.city_municipality||x.cityMunicipality||x.municipality||x.city||x.city_municipality_code||'')),
    status:x.status||''
  }}
  async function request(path){
    const key=BASE+path;
    if(cache.has(key)) return cache.get(key);
    let res=null,lastErr=null;
    for(let attempt=0;attempt<3;attempt++){
      try{res=await fetch(key,{headers:{Accept:'application/json'},cache:'no-store'});if(res.ok)break;lastErr=new Error('HTTP '+res.status)}
      catch(e){lastErr=e}
      if(attempt<2) await new Promise(r=>setTimeout(r,500*(attempt+1)));
    }
    if(!res) throw lastErr||new Error('Network request failed');
    if(!res.ok) throw new Error('PSGC request failed: '+res.status+' '+path);
    const json=await res.json();
    const data=Array.isArray(json)?json:(json.data||json.results||json.items||[]);
    if(!Array.isArray(data)) throw new Error('Unexpected PSGC response for '+path);
    cache.set(key,data);
    return data;
  }
  const enc=encodeURIComponent;
  const api={
    async regions(){return (await request('/regions')).map(normalize).sort((a,b)=>a.name.localeCompare(b.name));},
    async provinces(regionCode){
      const path=regionCode?`/regions/${enc(regionCode)}/provinces`:'/provinces';
      return (await request(path)).map(normalize).sort((a,b)=>a.name.localeCompare(b.name));
    },
    async regionLocalities(regionCode){
      const path=regionCode?`/regions/${enc(regionCode)}/cities-municipalities`:'/cities-municipalities';
      return (await request(path)).map(normalize).sort((a,b)=>a.name.localeCompare(b.name));
    },
    async localities(provinceCode){
      const path=provinceCode?`/provinces/${enc(provinceCode)}/cities-municipalities`:'/cities-municipalities';
      return (await request(path)).map(normalize).sort((a,b)=>a.name.localeCompare(b.name));
    },
    async barangays(localityCode){
      const path=localityCode?`/cities-municipalities/${enc(localityCode)}/barangays`:'/barangays';
      return (await request(path)).map(normalize).sort((a,b)=>a.name.localeCompare(b.name));
    },
    async all(){
      const [regions,provinces,localities,barangays]=await Promise.all([
        api.regions(), request('/provinces').then(a=>a.map(normalize)),
        request('/cities-municipalities').then(a=>a.map(normalize)),
        request('/barangays').then(a=>a.map(normalize))
      ]);
      return {regions,provinces:provinces.sort((a,b)=>a.name.localeCompare(b.name)),localities:localities.sort((a,b)=>a.name.localeCompare(b.name)),barangays:barangays.sort((a,b)=>a.name.localeCompare(b.name))};
    }
  };
  window.PHILIPPINES_GEO_API=api;
})();
