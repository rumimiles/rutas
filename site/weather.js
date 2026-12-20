import {locale} from './i18n.js';
export const official = {
 España:{weather:['AEMET · Pirineo Aragonés','https://www.aemet.es/es/eltiempo/prediccion/montana?p=arn1&w='],snow:['AEMET · BPA Pirineo Aragonés','https://www.aemet.es/documentos/es/eltiempo/prediccion/montana/boletin_peligro_aludes/BPA_PirineoAragones.pdf'],uas:['ENAIRE Drones','https://drones.enaire.es/']},
 Francia:{weather:['Météo-France · Pirineos','https://meteofrance.com/meteo-montagne/pyrenees'],snow:['Météo-France · BERA (seleccionar Aspe–Ossau)','https://meteofrance.com/meteo-montagne/pyrenees'],uas:['Géoportail · Restricciones UAS','https://www.service-public.gouv.fr/particuliers/vosdroits/R51382']},
 Italia:{weather:['Meteotrentino · meteorología de montaña','https://www.meteotrentino.it/'],snow:['AINEVA · boletines regionales','https://bollettini.aineva.it/'],uas:['ENAC · zonas UAS y acceso a d-flight','https://www.enac.gov.it/sicurezza-aerea/droni/zone-geografiche-space/voli-con-droni-uas-limitazioni-riserve-dello']},
};
export const daily=['weather_code','temperature_2m_max','temperature_2m_min','apparent_temperature_max','apparent_temperature_min','precipitation_sum','precipitation_probability_max','snowfall_sum','wind_speed_10m_max','wind_gusts_10m_max','wind_direction_10m_dominant'];
export const hourly=['weather_code','temperature_2m','apparent_temperature','precipitation','precipitation_probability','snowfall','wind_speed_10m','wind_gusts_10m','wind_direction_10m','is_day'];
export const weatherCache=new Map();
const pendingForecasts=new Map();
export async function forecast(point,force=false) {
 const key=JSON.stringify(point.slice(1,4));
 if(pendingForecasts.has(key))return pendingForecasts.get(key);
 if(!force && Date.now()-(weatherCache.get(key)?.ts||0)<600000) return weatherCache.get(key).value;
 const pending=fetchForecast(point);
 pendingForecasts.set(key,pending);
 try{
  const value=await pending;
  weatherCache.set(key,{value,ts:value.ts});
  return value;
 }finally{pendingForecasts.delete(key);}
}
async function fetchForecast([,lat,lon,height]){
 const q=new URLSearchParams({latitude:lat,longitude:lon,timezone:'auto',forecast_days:'10',wind_speed_unit:'kmh',daily:daily.join(','),hourly:hourly.join(',')});
 if(Number.isFinite(height))q.set('elevation',String(height));
 const response=await fetch('https://api.open-meteo.com/v1/forecast?'+q,{signal:AbortSignal.timeout(12000)});
 if(!response.ok)throw Error('Open-Meteo no respondió');
 const data=await response.json();
 if(!Array.isArray(data.daily?.time)||data.daily.time.length!==10||!data.hourly?.time?.length)throw Error('Respuesta incompleta');
 return {data,ts:Date.now()};
}
export function localDate(offset=0,timeZone='Europe/Madrid') {
 const today=new Intl.DateTimeFormat('sv-SE',{timeZone}).format(new Date());
 const date=new Date(today+'T12:00Z');date.setUTCDate(date.getUTCDate()+offset);
 return date.toISOString().slice(0,10);
}
export const fmtDate=(date)=>new Intl.DateTimeFormat(locale,{weekday:'short',day:'numeric',month:'short',timeZone:'UTC'}).format(new Date(date+'T12:00Z'));
export const val=(x,unit='')=>Number.isFinite(x)?new Intl.NumberFormat('es-ES',{maximumFractionDigits:1}).format(x)+unit:'—';
export function droneHours(data,day,drone) {
 const h=data.hourly;
 const thresholds=[drone.sustained,drone.gust].map(Number);
 if(![drone.sustained,drone.gust].every(x=>String(x).trim())||thresholds.some(x=>x<=0||!Number.isFinite(x)))return null;
 const eligible=h.time.map((t,i)=>({t,i})).filter(({t,i})=>t.startsWith(day)&&h.is_day[i]===1);
 const assessed=eligible.filter(({i})=>[h.wind_speed_10m[i],h.wind_gusts_10m[i],h.precipitation[i],h.precipitation_probability[i],h.snowfall[i]].every(Number.isFinite));
 if(!assessed.length)return null;
 return assessed.filter(({i,t})=> {
  const localNow=new Intl.DateTimeFormat('sv-SE',{timeZone:data.timezone,dateStyle:'short',timeStyle:'short'}).format(new Date()).replace(' ','T');
  return t>=localNow && h.wind_speed_10m[i]<=thresholds[0]&&h.wind_gusts_10m[i]<=thresholds[1]&&h.precipitation[i]===0&&h.snowfall[i]===0&&h.precipitation_probability[i]<=20;
 }).map(({t})=>t.slice(11));
}

export function weatherSymbol(code,night=false){
 if(code===0)return night?['🌙','Despejado']:['☀️','Despejado'];
 if(code===1||code===2)return [night?'☁️':'🌤️','Parcialmente nuboso'];
 if(code===3)return ['☁️','Cubierto'];
 if([45,48].includes(code))return ['🌫️','Niebla'];
 if([51,53,55].includes(code))return ['🌦️','Llovizna'];
 if([56,57,66,67].includes(code))return ['🌧️','Precipitación engelante'];
 if([61,63,65,80,81,82].includes(code))return ['🌧️','Lluvia'];
 if([71,73,75,77,85,86].includes(code))return ['🌨️','Nieve'];
 if([95,96,99].includes(code))return ['⛈️','Tormenta'];
 return ['—','Sin descripción'];
}

export function nightMinimum(data,date,next){
 const h=data?.hourly;
 if(!h?.time)return null;
 const start=h.time.indexOf(date+'T20:00'),end=h.time.indexOf(next+'T08:00');
 if(start<0||end<=start)return null;
 const values=h.temperature_2m?.slice(start,end+1);
 return values?.length===end-start+1&&values.every(Number.isFinite)?Math.min(...values):null;
}
export function nightWeather(data,date,next){
 const {hourly:h}=data,start=date+'T20:00',end=next+'T08:00';
 const rows=h.time.flatMap((time,i)=>time>=start&&time<end?[i]:[]);
 if(!rows.length||h.time[rows[0]]!==start||!h.time.includes(end))return null;
 const fields=['temperature_2m','precipitation','precipitation_probability','snowfall','wind_gusts_10m'];
 if(!fields.every(key=>rows.every(i=>Number.isFinite(h[key]?.[i]))))return null;
 const max=key=>Math.max(...rows.map(i=>h[key][i]));
 // Open-Meteo totals describe the preceding hour, so use 21:00 through 08:00.
 const totals=rows.slice(1).concat(h.time.indexOf(end));
 if(!['precipitation','snowfall','precipitation_probability'].every(key=>totals.every(i=>Number.isFinite(h[key]?.[i]))))return null;
 const sum=key=>totals.reduce((total,i)=>total+h[key][i],0);
 const conditions=rows.map(i=>h.weather_code?.[i]).filter(Number.isFinite);
 const groups=[[95,96,99],[56,57,66,67],[71,73,75,77,85,86],[61,63,65,80,81,82],[51,53,55],[45,48]];
 const code=groups.map(group=>conditions.find(c=>group.includes(c))).find(c=>c!==undefined)??(conditions.length?Math.max(...conditions):null);
 return {code,min:nightMinimum(data,date,next)??Math.min(...rows.map(i=>h.temperature_2m[i])),max:Math.max(max('temperature_2m'),h.temperature_2m[h.time.indexOf(end)]??-Infinity),rain:sum('precipitation'),probability:Math.max(...totals.map(i=>h.precipitation_probability[i])),snow:sum('snowfall'),gust:max('wind_gusts_10m')};
}
