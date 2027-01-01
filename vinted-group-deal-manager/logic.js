const status=v=>v.some(x=>x.choice==='no')?'refused':v.filter(x=>x.choice==='yes').length===3?'approved':'pending';
function budget(ps,s){const live=ps.filter(p=>!p.removed_reason),sum=a=>a.reduce((t,p)=>t+Math.round(p.total*100),0)/100;
 const res=live.filter(p=>p.state==='none'&&status(p.votes)==='approved'),bought=live.filter(p=>p.state!=='none');
 const r=+s.rate||null,mad=e=>r?e*r:null,spent=sum(bought),reserved=sum(res);
 return{count:ps.length,approved:res.length+bought.length,eur:spent+reserved,spent,reserved,mad,left:r?s.budget_mad-(spent+reserved)*r:null}}
if(typeof module!=='undefined')module.exports={status,budget};
