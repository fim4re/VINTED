const status=v=>v.some(x=>x.choice==='no')?'refused':v.filter(x=>x.choice==='yes').length===3?'approved':'pending';
function budget(ps,s){const live=ps.filter(p=>!p.removed_reason),sum=a=>a.reduce((t,p)=>t+Math.round(p.total*100),0)/100;
 const res=live.filter(p=>p.state==='none'&&status(p.votes)==='approved'),bought=live.filter(p=>p.state!=='none');
 const r=+s.rate||null,mad=e=>r?e*r:null,spent=sum(bought),reserved=sum(res);
 return{count:ps.length,approved:res.length+bought.length,eur:spent+reserved,spent,reserved,mad,left:r?s.budget_mad-(spent+reserved)*r:null}}
function fromLink(text,brands,cats){
 const url=(String(text).match(/https:\/\/[^\s]*vinted\.[a-z.]+\/[^\s]+/i)||[])[0];if(!url)return null;
 const slug=(url.match(/\/items\/\d+-([^?#/]+)/)||[])[1];let t='';try{t=decodeURIComponent(slug||'').replace(/-/g,' ').trim()}catch{}
 const has=w=>(' '+t.toLowerCase()+' ').includes(' '+w+' ');
 const words=[['sneakers','baskets'],['veste','jacket','doudoune','blouson'],['t shirt','tee shirt'],['polo'],['hoodie','capuche'],['sweatshirt','sweat'],['jogging','jogger'],['pantalon'],['jean','jeans'],['chemise'],['casquette','bonnet','ceinture']];
 const k=words.findIndex(a=>a.some(has));
 return{url,title:t&&t[0].toUpperCase()+t.slice(1),brand:brands.find(b=>has(b.toLowerCase()))||'',category:k<0?'':cats[k]}}
if(typeof module!=='undefined')module.exports={status,budget,fromLink};
