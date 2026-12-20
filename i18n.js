// Display-only translations keep the original route fields, filter values and links.
export const english = document.documentElement.lang === 'en';
export const locale = english ? 'en-GB' : 'es-ES';
const glossary = {
  'Saltar al contenido':'Skip to content',
  'Secciones de Rumimiles':'Rumimiles sections',
  'Cargando rutas…':'Loading routes…',
  'Volver arriba':'Back to top',
  'Fuentes y fotos':'Sources and photos',
  'Previsión de':'Forecast by',
  '¿Dónde nos metemos hoy?':'Where are we off to today?',
  'Senderismo con un puntito más.':'Hiking with a little extra.',
  'Encuéntrame una ruta':'Find me a route',
  'Proponme un plan rico':'Plan a hike and a bite',
  'Iniciación al senderismo':'Beginner hiking',
  'Senderismo nivel avanzado':'Advanced hiking',
  'Iniciación al alpinismo':'Beginner mountaineering',
  'Iniciación a la escalada':'Beginner climbing',
  'Quiero explorar más':'Explore more',
  'Checklist de material':'Gear checklist',
  'Vamos a jugar':"Let's play",
  'Cuaderno de viaje Rumimiles':'The Rumimiles travel journal',
  'Cuaderno de viaje':'Travel journal',
  'Abrir el cuaderno':'Open the travel journal',
  'Abrir':'Open',
  'Explorar':'Explore',
  'Explora las rutas':'Explore the routes',
  'El primer reto es ponerse los crampones con guantes. Luego ya hablamos de la cima.':'First challenge: put your crampons on with gloves. Then we can talk about the summit.',
  'Quien dijo "luego ya llanea" puede ir explicándose.':'Whoever said "it levels out after this" has some explaining to do.',
  'Hay quien elige la ruta por las vistas. Nosotros también miramos a qué hora cierra la cocina.':'Some people pick a hike for the views. We also check when the kitchen closes.',
  'Cerca de casa también empieza una aventura. A veces empieza con un bocata. Otras, antes de que salga el sol.':'Adventures can start close to home, too. Sometimes with a sandwich. Sometimes before sunrise.',
  'Senderismo':'Hiking','Escalada':'Climbing','Alpinismo':'Mountaineering',
  'Riesgos':'Hazards','Aludes':'Avalanches','Tormenta':'Thunderstorms','Vivac':'Bivouac',
  'Ver ficha':'View route','Cerrar ficha':'Close route','Cerrar cuaderno':'Close travel journal',
  'Leer la crónica':'Read the story','Leer la descripción completa en Wikiloc':'Read the full description on Wikiloc',
  'Anterior':'Previous','Siguiente':'Next','Todas las actividades':'All activities',
  'Guadarrama y alrededores':'Guadarrama and nearby areas','Sierra de Gredos':'Sierra de Gredos',
  'Pirineos':'Pyrenees','Cordillera Cantábrica':'Cantabrian Mountains',
  'Sierra Nevada y alrededores':'Sierra Nevada and nearby areas','Otras zonas':'Other areas',
  'Alpes franceses':'French Alps','Alpes italianos':'Italian Alps','Dolomitas':'Dolomites',
  'España':'Spain','Francia':'France','Italia':'Italy',
  'Primavera':'Spring','Verano':'Summer','Otoño':'Autumn','Invierno':'Winter',
  'Fácil':'Easy','Moderada':'Moderate','Moderado':'Moderate','Difícil':'Difficult',
  'Dificultad en Wikiloc':'Wikiloc difficulty','en Wikiloc':'on Wikiloc',
  'Paseíto':'Easy stroll','Emociones fuertes':'A bigger challenge','Con vistas':'Scenic',
  'Con gente que llora':'For reluctant hikers','Menos de 4 h':'Under 4 hours',
  'Boletín oficial de la zona':'Official bulletin for this area',
  'Previsión no disponible.':'Forecast unavailable.',
  'Consulta las condiciones en altura.':'Check conditions at higher elevations.',
  'Previsión de la salida':'Forecast for the outing',
  'Consultando el modelo…':'Checking the weather model…',
  'Consultando boletín…':'Checking the bulletin…',
  'Consultando previsión…':'Checking the forecast…',
  'El modelo no indica tormenta en este punto y fecha. Consulta también los avisos oficiales.':'The model does not indicate thunderstorms at this location on this date. Check official warnings as well.',
  'Sin datos del modelo. Consulta los avisos oficiales.':'Model data unavailable. Check official warnings.',
  'Sin coordenadas. Consulta los avisos oficiales.':'No coordinates available. Check official warnings.',
  'Punto de referencia:':'Reference point:',
  'El color resume temperatura y rachas de todo el día.':'The colour summarises temperature and gusts for the whole day.',
  'Válido hasta':'Valid until',
  'Temperatura y viento favorables al inicio':'Favourable temperature and wind at the start',
  'Abrir track en Wikiloc':'Open the track on Wikiloc'
};
let auto={};
export function tr(value){
 if(!english || typeof value!=='string')return value;
 const key=value.trim().replace(/\s+/gu,' ');
 if(!key)return value;
 let translated=Object.hasOwn(glossary,key)?glossary[key]:undefined;
 if(!translated && Object.hasOwn(auto,key))translated=auto[key];
 if(!translated && key.includes(' · '))translated=key.split(' · ').map(tr).join(' · ');
 if(!translated){
  const formats=[
   [/^(Leer la crónica de) (.+)$/u,(_,p,title)=>'Read the story: '+tr(title)],
   [/^(\d+) de (\d+)$/u,(_,a,b)=>a+' of '+b],
   [/^El modelo indica tormenta(?: a las ([0-9:, ]+))?\.$/u,(_,time)=>'The model indicates thunderstorms'+(time?' at '+time:'')+'.'],
   [/^Válido hasta (.+)$/u,(_,date)=>'Valid until '+date],
   [/^Rachas (\S.*)$/u,(_,v)=>'Gusts '+v],
   [/^a ([-\d].*)$/u,(_,v)=>'to '+v],
   [/^Punto de referencia:\s*(.*)$/u,(_,p)=>'Reference point: '+tr(p)],
   [/^Portada de Wikiloc(?: ·)?\s*(.*)$/u,(_,p)=>'Wikiloc cover'+(p?' · '+tr(p):'')],
   [/^Foto del entorno(?: ·)?\s*(.*)$/u,(_,p)=>'Photo of the area'+(p?' · '+tr(p):'')],
   [/^(.*?) km en línea recta desde el punto de referencia$/u,(_,p)=>p+' km in a straight line from the reference point'],
   [/^(.*?) según la ficha$/u,(_,p)=>p+' according to the route listing'],
  ];
  for(const [re,sub] of formats)if(sub&&re.test(key)){translated=key.replace(re,sub);break;}
 }
 if(!translated || translated===key)return value;
 return value.match(/^\s*/u)[0]+translated+value.match(/\s*$/u)[0];
}
function translateAttribute(el,attribute){
 const old=el.getAttribute(attribute);
 if(old===null)return;
 const next=tr(old);
 if(next!==old)el.setAttribute(attribute,next);
}
const attrs=['title','alt','placeholder','aria-label','aria-description'];
const seenText=new WeakMap(), seenAttrs=new WeakMap();
function translateNode(root){
 if(root.nodeType===Node.TEXT_NODE){
  if(!root.parentElement||root.parentElement.closest('script,style,[translate="no"],[data-language-switch],svg'))return;
  if(seenText.get(root)===root.data)return;
  const next=tr(root.data);
  if(root.parentElement.matches('option:not([value])'))root.parentElement.value=root.data;
  seenText.set(root,next);
  if(next!==root.data)root.data=next;
  return;
 }
 if(root.nodeType!==Node.ELEMENT_NODE||root.closest('script,style,[translate="no"],[data-language-switch],svg'))return;
 let cache=seenAttrs.get(root)||{};
 for(const a of attrs){
  if(cache[a]!==root.getAttribute(a))translateAttribute(root,a);
  cache[a]=root.getAttribute(a);
 }
 seenAttrs.set(root,cache);
 for(const child of root.childNodes)translateNode(child);
}
export function localize(){
 const nav=document.querySelector('[data-language-switch]');
 if(!nav)return;
 nav.setAttribute('aria-label',english?'Website language':'Idioma de la web');
 const current=new URL(location.href);
 for(const link of nav.querySelectorAll('a')){
  const target=new URL(current);
  if(link.hreflang==='en')target.searchParams.set('lang','en');
  else target.searchParams.delete('lang');
  link.href=target.href;
  if(link.hreflang===(english?'en':'es'))link.setAttribute('aria-current','true');
  else link.removeAttribute('aria-current');
 }
}
export async function activateLocalization(){
 localize();
 addEventListener('hashchange',localize);
 if(!english)return;
 try{
  const response=await fetch('./en.json');
  if(!response.ok)throw Error('English dictionary unavailable');
  auto=await response.json();
 }catch{
  // Keep the site usable if a deployment or connection drops this file.
  document.documentElement.lang='es';
  const notice=document.createElement('p');
  notice.className='wrap';
  notice.textContent='English could not be loaded. The Spanish version is available.';
  notice.lang='en';
  document.querySelector('main').before(notice);
  return;
 }
 document.title='Rumimiles | Where are we off to today?';
 document.querySelector('meta[name=description]').content='Hiking routes, good food and mountain games. Hiking with a little extra.';
 translateNode(document.body);
 const observer=new MutationObserver(records=>{
  for(const record of records){
   if(record.type==='childList') for(const node of record.addedNodes)translateNode(node);
   else translateNode(record.target);
  }
 });
 observer.observe(document.body,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:attrs});
}
