import {english} from './i18n.js';
const source='https://static-aludes.aragon.es/bulletins/latest/ES-AR_es_CAAMLv6.json';
export const aragon=['Centro de Aludes de Aragón','https://aludes.aragon.es/'];
const ratings=english?{low:'1 · Low',moderate:'2 · Moderate',considerable:'3 · Considerable',high:'4 · High',very_high:'5 · Very high',no_snow:'No snow reported'}:{low:'1 · Débil',moderate:'2 · Limitado',considerable:'3 · Notable',high:'4 · Fuerte',very_high:'5 · Muy fuerte',no_snow:'Sin nieve según el boletín'};
const problems=english?{new_snow:'New snow',wind_slab:'Wind slab',persistent_weak_layers:'Persistent weak layers',wet_snow:'Wet snow',gliding_snow:'Gliding snow',cornices:'Cornices'}:{new_snow:'Nieve reciente',wind_slab:'Placas de viento',persistent_weak_layers:'Capas débiles persistentes',wet_snow:'Nieve húmeda',gliding_snow:'Deslizamientos basales',cornices:'Cornisas'};
const periods=english?{all_day:'All day',earlier:'Early in the day',later:'Later in the day',am:'Morning',pm:'Afternoon'}:{all_day:'Todo el día',earlier:'Primera parte del día',later:'Segunda parte del día',am:'Mañana',pm:'Tarde'};
const aspects=english?{N:'N',NE:'NE',E:'E',SE:'SE',S:'S',SW:'SW',W:'W',NW:'NW'}:{N:'N',NE:'NE',E:'E',SE:'SE',S:'S',SW:'SO',W:'O',NW:'NO'};
function altitude(e){
 const bound=x=>/^-?\d+(?:\.\d+)?$/.test(String(x??''))?Number(x):null;
 const low=bound(e?.lowerBound),high=bound(e?.upperBound);
 if(low!==null&&high!==null)return low+'–'+high+' m';
 if(low!==null)return (english?'From ':'Desde ')+low+' m';
 if(high!==null)return (english?'Up to ':'Hasta ')+high+' m';
 return '';
}
let cached,expires=0,pending;
async function fetchBulletin(){
 if(Date.now()<expires&&cached)return cached;
 if(pending)return pending;
 pending=(async()=>{
  let response;
  try{response=await fetch(source,{signal:AbortSignal.timeout(8000)});}catch{}
  if(!response?.ok)response=await fetch('./aludes.json',{signal:AbortSignal.timeout(5000)});
  if(!response.ok)throw Error('Boletín no disponible');
  const data=await response.json();
  if(!Array.isArray(data.bulletins))throw Error('Formato desconocido');
  cached=data.bulletins;expires=Date.now()+300000;
  return cached;
 })();
 try{return await pending;}finally{pending=null;}
}
export async function bulletin(regionId,now=Date.now()){
 if(!regionId)return null;
 const rows=await fetchBulletin();
 const b=rows.filter(b=>Date.parse(b.validTime?.startTime)<=now&&Date.parse(b.validTime?.endTime)>now&&Date.parse(b.publicationTime)<=now&&b.regions?.some(r=>r.regionID===regionId))
  .sort((a,b)=>Date.parse(b.publicationTime)-Date.parse(a.publicationTime))[0];
 if(!b)return null;
 const danger=(b.dangerRatings||[]).filter(r=>Object.hasOwn(ratings,r.mainValue)).map(r=>({level:['low','moderate','considerable','high','very_high'].indexOf(r.mainValue)+1, label:[ratings[r.mainValue],altitude(r.elevation),periods[r.validTimePeriod]||''].filter(Boolean).join(' · '),allDay:r.validTimePeriod==='all_day'}));
 if(!danger.length)return null;
 return {zone:b.regions.find(r=>r.regionID===regionId).name,updated:b.publicationTime,valid:b.validTime,danger,
  problems:(b.avalancheProblems||[]).map(r=>[problems[r.problemType]||r.problemType,altitude(r.elevation),(r.aspects||[]).map(a=>aspects[a]).filter(Boolean).join(', '),periods[r.validTimePeriod]||''].filter(Boolean).join(' · '))};
}
