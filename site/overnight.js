const park4night=(id,name,town,coords,forum)=>({
 name,town,coords,url:'https://park4night.com/es/place/'+id,forum
});

const places={
 laSarra:park4night(38303,'Aparcamiento de La Sarra','Sallent de Gállego',[42.7970,-0.3318],'https://www.furgovw.org/foro/index.php?topic=266285.0'),
 sanMiguel:park4night(645778,'Aparcamiento de la calle San Miguel','Panticosa',[42.7241,-0.2829]),
 panticosaRoad:park4night(711736,'Aparcamiento de la carretera de Panticosa','Panticosa',[42.7239,-0.2997]),
 anayet:park4night(183662,'Aparcamiento de la A-136, sector Anayet','Sallent de Gállego',[42.7874,-0.3947]),
 someres:park4night(605205,'Aparcamiento público de Camino Les Someres','Benasque',[42.6055,0.5206]),
 sanAnton:park4night(573672,'Aparcamiento de Camino San Antón','Benasque',[42.5999,0.5155]),
 cerler:park4night(710438,'Aparcamiento de la calle Mirador de Cerler','Benasque',[42.6021,0.5253]),
 torla:park4night(282922,'Explanada de la avenida de Ordesa','Torla-Ordesa',[42.6333,-0.1125]),
 linas:park4night(336853,'Aparcamiento de Linás de Broto','Linás de Broto',[42.6129,-0.2014]),
 rascafria:park4night(408765,'Aparcamiento de la calle de la Torre','Rascafría',[40.9067,-3.8794]),
 granja:park4night(120972,'Aparcamiento del paseo Fuente del Príncipe','Real Sitio de San Ildefonso',[40.9045,-4.0061]),
 navacerrada:park4night(336060,'Aparcamiento de la avenida del Rosal','Navacerrada, pueblo',[40.7234,-4.0194]),
 cercedilla:park4night(385755,'Aparcamiento de Navalcaballo, junto al polideportivo','Cercedilla',[40.7411,-4.0480]),
 caminoRio:park4night(648619,'Aparcamiento del Camino del Río','Navacerrada, pueblo',[40.7353,-4.0041]),
 navafria:park4night(730052,'Aparcamiento de la SG-V-6112','Navafría, pueblo',[41.0570,-3.8275]),
 molinos:park4night(543314,'Aparcamiento de la calle Los Molinos','Navafría, pueblo',[41.0535,-3.8262]),
 mataelpino:park4night(165846,'Aparcamiento de la calle Manuel de Falla','Mataelpino',[40.7343,-3.9442]),
 manzanares:park4night(114174,'Aparcamiento frente al castillo','Manzanares el Real',[40.7274,-3.8598]),
 soto:park4night(663618,'Aparcamiento del polideportivo, calle Egidillo','Soto del Real',[40.7466,-3.7853])
};

const zonaNavacerrada=['navacerrada','caminoRio','cercedilla','mataelpino'];
const byZone={
 cotos:['granja','rascafria'], navafria:['molinos','navafria','rascafria'],
 navacerrada:zonaNavacerrada, 'navacerrada–morcuera':zonaNavacerrada, 'la barranca':zonaNavacerrada,
 cercedilla:zonaNavacerrada, 'collado mediano':zonaNavacerrada,
 'la pedriza':['manzanares','mataelpino','soto'], miraflores:['soto','rascafria'],
 panticosa:['sanMiguel','panticosaRoad','laSarra'], 'aspe–ossau':['anayet','laSarra','sanMiguel'],
 benasque:['someres','sanAnton','cerler'], 'posets–maladeta':['someres','sanAnton','cerler'],
 ordesa:['torla','linas']
};

function distanceKm(a,b){
 const radians=Math.PI/180;
 const dlat=(b[0]-a[0])*radians,dlon=(b[1]-a[1])*radians;
 const h=Math.sin(dlat/2)**2+Math.cos(a[0]*radians)*Math.cos(b[0]*radians)*Math.sin(dlon/2)**2;
 return 12742*Math.asin(Math.min(1,Math.sqrt(h)));
}
export function overnightOptions(zone,point){
 const key=zone.replace(/\s+/g,' ');
 const keys=Object.hasOwn(byZone,key)?byZone[key]:[];
 const options=keys.map(key=>{
  const site=places[key];
  return {...site,km:point?distanceKm(point.slice(1,3),site.coords):null};
 });
 return point?options.sort((a,b)=>a.km-b.km):options;
}
