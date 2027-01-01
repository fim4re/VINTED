// Lit seulement le titre et l'image d'aperçu d'UN lien Vinted partagé
module.exports=async(req,res)=>{
 const ok=u=>u.protocol==='https:'&&/^(www\.)?vinted\.(fr|com|be|es|it|de|nl|pt|pl|lu|at|co\.uk)$/.test(u.hostname);
 try{let u=new URL(req.query.url),r;
  for(let i=0;i<4;i++){if(!ok(u))throw 0;r=await fetch(u,{redirect:'manual',headers:{'user-agent':'Mozilla/5.0 (compatible; LinkPreview/1.0)','accept-language':'fr-FR'},signal:AbortSignal.timeout(6000)});const l=r.headers.get('location');if(!l)break;u=new URL(l,u)}
  if(!r.ok)throw 0;const tags=(await r.text()).match(/<meta[^>]+>/g)||[];
  const meta=p=>(tags.find(t=>t.includes(`"${p}"`))?.match(/content="([^"]*)"/)?.[1]||'').replace(/&amp;/g,'&').replace(/&#39;|&#x27;/g,"'").replace(/&quot;/g,'"');
  res.json({title:meta('og:title').replace(/\s*\|\s*Vinted.*$/,''),image:meta('og:image')})
 }catch{res.json({})}};
