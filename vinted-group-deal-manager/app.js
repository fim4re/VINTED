const $=q=>document.querySelector(q),db=supabase.createClient(CONFIG.url,CONFIG.key);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const eur=n=>(+n).toFixed(2)+' €',mad=n=>n==null?'— MAD':n.toFixed(2)+' MAD';
const when=d=>new Date(d).toLocaleString('fr-FR',{dateStyle:'short',timeStyle:'short'});
const PAGES={dash:'Tableau de bord',all:'Tous les articles',pending:'Votes en attente',ok:'Approuvés',list:'Liste d’achat',budget:'Budget',members:'Membres',settings:'Réglages',add:'+ Ajouter'};
const I={dash:'M3 11 12 3l9 8v10h-6v-6H9v6H3z',all:'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z',pending:'M12 3a9 9 0 1 0 .1 0M12 7v5l3 3',ok:'M4 12l5 5L20 6',list:'M6 8h12l1 13H5zM9 8a3 4 0 0 1 6 0',budget:'M3 6h18v13H3zM3 10h18M16 15h2',members:'M9 11a4 4 0 1 0-.1 0M2 21c1-8 13-8 14 0M17 4a4 4 0 0 1 0 7M18 15c3 1 4 3 4 6',settings:'M4 7h16M4 17h16M9 4v6M15 14v6',add:'M12 4v16M4 12h16',more:'M5 12h.1M12 12h.1M19 12h.1'};
const icon=k=>`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${I[k]}"/></svg>`;
PAGES.more='Plus';
const CAT=['Baskets','Vestes','T-shirts','Polos','Sweats à capuche','Sweatshirts','Joggings','Pantalons','Jeans','Chemises','Accessoires','Autre'];
const BRAND=['Nike','Adidas','Puma','Ralph Lauren','Tommy Hilfiger','Lacoste','Zara','The North Face','Autre'];
const GENDER=['Homme','Femme','Unisexe'],COND=['Neuf avec étiquette','Neuf sans étiquette','Très bon état','Bon état'];
const ST={pending:'En attente',approved:'Approuvé',refused:'Refusé'},V={yes:'Valider',no:'Refuser',wait:'En attente'};
let shared=(s=>s.match(/https:\/\/[^\s]+/)?.[0]||'')(['url','text','title'].map(k=>new URLSearchParams(location.search).get(k)||'').join(' '));
let me,users=[],P=[],S={},F={},timer;
const name=id=>{const u=users.find(u=>u.id===id);return u?esc(u.avatar+' '+u.name):'?'};
const opts=(a,sel,first)=>(first?`<option value="">${first}</option>`:'')+a.map(x=>{const[k,l]=Array.isArray(x)?x:[x,x];return`<option value="${esc(k)}"${k===sel?' selected':''}>${esc(l)}</option>`}).join('');
async function run(q){const r=await q;if(r.error){alert(r.error.message);throw r.error}return r.data}
async function load(){
 const[u,p,s]=await Promise.all([run(db.from('profiles').select()),run(db.from('products').select('*,votes(*)').order('created_at',{ascending:false})),run(db.from('settings').select().single())]);
 users=u;P=p;S=s;
 // ne pas effacer une saisie en cours lors d'une synchronisation
 if(!document.activeElement?.closest('main input,main textarea,main select')&&!(location.hash==='#add'&&$('#add')))render()}
function card(p,buy){
 const st=status(p.votes),mine=p.votes.find(v=>v.user_id===me),locked=p.state!=='none';
 return`<article class="card"><div class="ph">${p.photos.map(u=>`<img loading="lazy" src="${esc(u)}" alt="">`).join('')}</div>
 <h3>${esc(p.brand)} · ${esc(p.title)}</h3><div>${[p.category,p.gender,p.size,p.condition].map(esc).join(' · ')}</div>
 <div class="big">${eur(p.total)} <small>${mad(S.rate?p.total*S.rate:null)}</small></div>
 <div>Vinted ${eur(p.price)}, livraison ${eur(p.delivery)}, protection ${eur(p.fee)}</div>
 <div>Ajouté par ${name(p.added_by)}, ${when(p.created_at)}</div>
 ${p.seller?`<div>Vendeur : ${esc(p.seller)}</div>`:''}<p>${esc(p.notes)}</p>
 ${p.url?`<a href="${esc(p.url)}" target="_blank" rel="noopener">Voir sur Vinted</a>`:''}
 <p><b class="${st==='approved'?'yes':st==='refused'?'no':'wait'}">${ST[st].toUpperCase()} · ${p.votes.filter(v=>v.choice==='yes').length}/3</b></p>
 ${users.map(u=>{const v=p.votes.find(v=>v.user_id===u.id);return`<div>${name(u.id)} : <span class="${v?.choice||'wait'}">${v?V[v.choice]+' ('+when(v.updated_at)+')':'pas voté'}</span> ${esc(v?.comment)}</div>`}).join('')}
 ${locked?'':`<input data-c="${p.id}" placeholder="Votre commentaire" value="${esc(mine?.comment)}"><div class="row">${Object.entries(V).map(([k,l])=>`<button class="${k}${mine?.choice===k?' on':''}" data-vote="${k}" data-id="${p.id}">${l}</button>`).join('')}</div>`}
 ${p.removed_reason?`<p class="no">Retiré : ${esc(p.removed_reason)}</p>`:''}
 ${buy?`<div class="row"><select data-state="${p.id}">${opts([['none','Non acheté'],['purchased','Acheté'],['received','Reçu']],p.state)}</select>${locked?'':`<button data-remove="${p.id}">Retirer</button>`}</div>`:''}
 ${!locked&&p.added_by===me?`<button data-del="${p.id}">Supprimer mon annonce</button>`:''}</article>`}
const grid=(a,buy)=>a.length?`<div class="grid">${a.map(p=>card(p,buy)).join('')}</div>`:'<p>Aucun article ici pour le moment.</p>';
function filtered(){
 const f=F,has=(a,b)=>a.toLowerCase().includes(b.toLowerCase());
 const a=P.filter(p=>(!f.q||has(p.title+' '+p.brand+' '+(p.seller||''),f.q))&&['category','brand','gender','condition','added_by'].every(k=>!f[k]||p[k]===f[k])
 &&(!f.size||p.size.toLowerCase()===f.size.toLowerCase())&&(!f.status||status(p.votes)===f.status)
 &&(!f.min||p.total>=+f.min)&&(!f.max||p.total<=+f.max)&&(!f.since||new Date(p.created_at)>=new Date(f.since+'T00:00')));
 const yes=p=>p.votes.filter(v=>v.choice==='yes').length;
 return f.sort==='low'?a.sort((x,y)=>x.total-y.total):f.sort==='high'?a.sort((x,y)=>y.total-x.total):f.sort==='yes'?a.sort((x,y)=>yes(y)-yes(x)):a}
const sel=(k,l,a)=>`<select data-f="${k}" aria-label="${l}">${opts(a,F[k],l)}</select>`;
const inp=(k,l,t='text')=>`<label>${l}<input data-f="${k}" type="${t}" value="${esc(F[k])}"></label>`;
function render(){
 const page=PAGES[location.hash.slice(1)]?location.hash.slice(1):'dash',b=budget(P,S);
 $('#nav').innerHTML=Object.entries(PAGES).map(([k,l])=>`<a href="#${k}" class="n-${k}${k===page?' on':''}">${icon(k)}<span>${l}</span></a>`).join('');
 const stats=a=>`<div class="grid">${a.map(([l,v])=>`<div class="card">${l}<div class="big">${v}</div></div>`).join('')}</div>`;
 const warn=b.left<0?`<p class="card warn">Budget dépassé de ${mad(-b.left)}.</p>`:S.rate?'':'<p class="card warn">Saisissez le taux EUR/MAD dans Budget.</p>';
 const money=[['Dépensé',eur(b.spent)+'<br>'+mad(b.mad(b.spent))],['Réservé',eur(b.reserved)+'<br>'+mad(b.mad(b.reserved))],['Budget restant',mad(b.left)]];
 let h=`<h1>${PAGES[page]}</h1>`;
 if(page==='dash'){
  const acts=P.flatMap(p=>[[p.created_at,`${name(p.added_by)} a ajouté ${esc(p.title)}`],...p.votes.map(v=>[v.updated_at,`${name(v.user_id)} : ${V[v.choice]} pour ${esc(p.title)}`])]).sort((x,y)=>new Date(y[0])-new Date(x[0])).slice(0,20);
  const n=s=>P.filter(p=>status(p.votes)===s).length;
  h+=warn+stats([['Articles proposés',P.length],['En attente',n('pending')],['Approuvés',n('approved')],['Refusés',n('refused')],['Achetés',P.filter(p=>p.state!=='none').length],...money])+'<h2>Activité</h2>'+acts.map(a=>`<p>${when(a[0])} — ${a[1]}</p>`).join('')}
 if(page==='all')h+=`<div class="row">${inp('q','Rechercher','search')}${sel('category','Type',CAT)}${sel('brand','Marque',BRAND)}${inp('size','Taille (M, 42…)')}${sel('gender','Genre',GENDER)}${sel('condition','État',COND)}${sel('status','Vote',Object.entries(ST))}${sel('added_by','Membre',users.map(u=>[u.id,u.name]))}${inp('min','Prix min €','number')}${inp('max','Prix max €','number')}${inp('since','Ajouté depuis','date')}${sel('sort','Plus récents',[['low','Prix croissant'],['high','Prix décroissant'],['yes','Plus approuvés']])}</div>`+grid(filtered());
 if(page==='pending')h+=grid(P.filter(p=>status(p.votes)==='pending'));
 if(page==='ok')h+=grid(P.filter(p=>status(p.votes)==='approved'&&p.state==='none'&&!p.removed_reason));
 if(page==='list')h+=warn+grid(P.filter(p=>status(p.votes)==='approved'&&!p.removed_reason),true)+'<h2>Retirés</h2>'+grid(P.filter(p=>p.removed_reason));
 if(page==='budget')h+=warn+stats([['Budget initial',mad(+S.budget_mad)],['Articles proposés',b.count],['Articles approuvés',b.approved],['Total',eur(b.eur)+'<br>'+mad(b.mad(b.eur))],...money])+`<form class="card" id="set"><label>Budget (MAD)<input name="budget_mad" type="number" min="0" step="0.01" required value="${S.budget_mad}"></label><label>1 EUR en MAD (saisi à la main)<input name="rate" type="number" min="0.0001" step="any" required value="${S.rate??''}"></label><button class="p">Enregistrer</button></form>`;
 if(page==='more')h+='<div class="grid">'+['pending','ok','budget','members','settings'].map(k=>`<a class="card tile" href="#${k}">${icon(k)} ${PAGES[k]}</a>`).join('')+'</div>';
 if(page==='members')h+=stats(users.map(u=>[name(u.id),P.filter(p=>p.added_by===u.id).length+' ajout(s)']));
 if(page==='settings')h+=`<form class="card" id="prof"><label>Nom<input name="name" required value="${esc(users.find(u=>u.id===me).name)}"></label><label>Avatar (emoji)<input name="avatar" required maxlength="4" value="${esc(users.find(u=>u.id===me).avatar)}"></label><button class="p">Enregistrer</button></form><div class="row"><button id="theme">Mode clair / sombre</button><button id="out">Se déconnecter</button></div>`;
 if(page==='add'){const t=(n,l,x='required')=>`<label>${l}<input name="${n}" ${x}></label>`,s=(n,l,a)=>`<label>${l}<select name="${n}" required>${opts(a,'','Choisir')}</select></label>`,num=n=>`type="number" min="0" step="0.01" inputmode="decimal" ${n}`;
  h+=`<form class="card" id="add">${t('url','Lien Vinted','type="url" pattern="https://.*" placeholder="Collez le lien ici"')}<p>Le lien remplit le nom, et parfois la marque et le type. Vérifiez, puis ajoutez le prix, la taille, l’état et une capture.</p><label>Photos ou captures<input name="files" type="file" accept="image/*" multiple required></label>${t('title','Nom')}${s('brand','Marque',BRAND)}${s('category','Type',CAT)}${s('gender','Genre',GENDER)}${t('size','Taille')}${s('condition','État',COND)}${t('price','Prix Vinted (€)',num('required'))}${t('delivery','Livraison (€)',num('required'))}${t('fee','Protection acheteur (€)',num('required'))}${t('seller','Vendeur','')}<label>Notes<textarea name="notes"></textarea></label><button class="p">Publier l’article</button></form>`}
 $('#main').innerHTML=h;
 if(page==='add'&&shared){const f=$('#add');f.url.value=shared;fill(f);shared='';history.replaceState(null,'',location.pathname+'#add')}}
function fill(f){const r=fromLink(f.url.value,BRAND,CAT);if(!r)return;f.url.value=r.url;for(const k of['title','brand','category'])if(r[k]&&!f[k].value)f[k].value=r[k]}
document.addEventListener('input',e=>{if(e.target.name==='url')fill(e.target.form)});
document.addEventListener('change',async e=>{const d=e.target.dataset;
 if(d.f){F[d.f]=e.target.value;render()}
 if(d.state){try{await run(db.from('products').update({state:e.target.value}).eq('id',d.state))}finally{e.target.blur();load()}}});
document.addEventListener('click',async e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;
 if(d.vote)await run(db.from('votes').upsert({product_id:d.id,user_id:me,choice:d.vote,comment:$(`[data-c="${d.id}"]`).value}));
 else if(d.remove){const r=prompt('Pourquoi retirer cet article ?')?.trim();if(!r)return;await run(db.from('products').update({removed_reason:r}).eq('id',d.remove))}
 else if(d.del){if(!confirm('Supprimer cet article ?'))return;await run(db.from('products').delete().eq('id',d.del))}
 else if(b.id==='theme'){const r=document.documentElement;r.dataset.theme=r.dataset.theme==='dark'?'':'dark';localStorage.theme=r.dataset.theme;return}
 else if(b.id==='out'){await db.auth.signOut();location.reload();return}
 else return;
 document.activeElement?.blur();load()});
document.addEventListener('submit',async e=>{e.preventDefault();const f=e.target,o=Object.fromEntries(new FormData(f)),btn=f.querySelector('button');btn.disabled=true;
 try{
  if(f.id==='login'){await run(db.auth.signInWithPassword(o));document.activeElement?.blur();return start()}
  if(f.id==='set')await run(db.from('settings').update(o).eq('id',1));
  if(f.id==='prof')await run(db.from('profiles').update(o).eq('id',me));
  if(f.id==='add'){const photos=[];
   for(const file of f.files.files){const path=crypto.randomUUID()+'.'+file.name.split('.').pop();await run(db.storage.from('photos').upload(path,file));photos.push(db.storage.from('photos').getPublicUrl(path).data.publicUrl)}
   delete o.files;o.url=o.url||null;await run(db.from('products').insert({...o,photos}));f.reset();location.hash='pending'}
  document.activeElement?.blur();await load()
 }finally{btn.disabled=false}});
async function start(){
 const{data}=await db.auth.getSession();
 if(!data.session){$('#main').innerHTML='<form class="card" id="login"><h1>Connexion</h1><label>E-mail<input name="email" type="email" required></label><label>Mot de passe<input name="password" type="password" required></label><button class="p">Se connecter</button></form>';return}
 me=data.session.user.id;if(shared)location.hash='add';await load();
 if(!users.some(u=>u.id===me)){$('#main').textContent='Compte non ajouté au groupe (voir README).';return}
 db.channel('all').on('postgres_changes',{event:'*',schema:'public'},()=>{clearTimeout(timer);timer=setTimeout(load,200)}).subscribe();
 addEventListener('focus',load)}
addEventListener('hashchange',()=>me&&render());
try{document.documentElement.dataset.theme=localStorage.theme||''}catch{}
start();
