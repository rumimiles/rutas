import {english, locale, tr} from './i18n.js';
import {forecast,localDate,fmtDate,weatherSymbol,nightMinimum,val} from './weather.js';
import {bulletin,aragon} from './snow.js';
import {overnightOptions} from './overnight.js';
import {droneInfo} from './drone.js';
import {journalParts} from './cuaderno.js';
import {morePlaces,foodTowns} from './locales.js';

const $=(s,root=document)=>root.querySelector(s);
const main=$('main'),nav=$('#nav'),dialog=$('#ficha'),detail=$('#ficha-contenido');
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fold=x=>String(x??'').normalize('NFD').replace(/\p{Diacritic}/gu,'').toLowerCase();
const ext=(url,label)=>url?.startsWith('https://')?'<a href="'+esc(url)+'" target="_blank" rel="noopener noreferrer">'+esc(label)+'</a>':'';
const link=(id,label,style='')=>'<a class="button '+style+'" href="#'+id+'">'+esc(label)+'</a>';
const read=async file=>{const r=await fetch('./'+file);if(!r.ok)throw Error(file);return r.json();};
const shuffle=list=>{const result=[...list];for(let i=result.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[result[i],result[j]]=[result[j],result[i]];}return result;};
const fromWikiloc=id=>'https://es.wikiloc.com/wikiloc/user.do?id=11286735&event=favorites&listId='+id;
const definitions={
 rutas:['Encuéntrame una ruta','Tres propuestas de ruta para el grupo. A ver si esta vez "me da igual" significa "me da igual".'],
 rico:['Proponme un plan rico','Hay quien elige la ruta por las vistas. Nosotros también miramos a qué hora cierra la cocina.'],
 'senderismo-iniciacion':['Iniciación al senderismo','Rutas para poder hablar en la subida. Ya elegirás tú con quién.','inicioSendero',1421719],
 'senderismo-avanzado':['Senderismo nivel avanzado','Quien dijo "luego ya llanea" puede ir explicándose.','avanzado',1526864],
 'alpinismo-iniciacion':['Iniciación al alpinismo','El primer reto es ponerse los crampones con guantes. Luego ya hablamos de la cima.','inicioAlpino',1746918],
 'escalada-iniciacion':['Iniciación a la escalada','"Hay un pie buenísimo". Sí, pero ¿en qué provincia?','inicioEscalada',2532932],
 explorar:['Quiero explorar más','Vienes a mirar una ruta. Sales con siete pestañas y el sábado comprometido.'],
 checklist:['Checklist de material','Marca lo que llevas. "Juraría que lo metí" todavía no cuenta como material.'],
 jugar:['Vamos a jugar','Para cuando ya os habéis preguntado dos veces cuánto queda y toca cambiar de tema.'],
 cuaderno:['Cuaderno de viaje Rumimiles','Las rutas que hemos subido a Wikiloc y lo que nos pasó por el camino.']
};
const aemet='https://www.aemet.es/es/eltiempo/prediccion/montana';
const avisos='https://www.aemet.es/es/eltiempo/prediccion/avisos';
const bpa=aemet+'/boletin_peligro_aludes';
const activities=['Senderismo','Alpinismo','Escalada'];
const zones={
 'Guadarrama y alrededores':['Abantos y El Escorial','Cercedilla y Fuenfría','Navacerrada y La Barranca','Cotos y Peñalara','La Pedriza y Los Porrones','Morcuera y Canencia','Valle del Lozoya','La Cabrera','Sierra Norte','Sierra Oeste','Valsaín y La Granja'],
 'Sierra de Gredos':['Gredos norte','Gredos sur y Valle del Tiétar','Gredos occidental'],
 'Pirineos':['Navarro','Aragonés','Catalán','Francés','Andorra'],
 'Cordillera Cantábrica':['Picos de Europa','Montaña asturiana','Montaña cántabra','Montaña leonesa','Montaña palentina'],
 'Sierra Nevada y alrededores':['Sierra Nevada','Alpujarra','Sierra de Huétor','Sierra de Almijara y Tejeda'],
 'Otras zonas':['Sierra de Ayllón','Serranía de Cuenca','Alto Tajo','Otros destinos']
};
Object.assign(zones,{
 'Alpes franceses':['Chamonix y Mont Blanc','Vanoise','Giffre y Passy','Écrins'],
 'Alpes italianos':['Valle de Aosta','Monte Rosa y Cervino','Alpes del Piamonte'],
 'Dolomitas':['Cortina y Cadore','Val Gardena y Odle','Sella y Alta Badia','Fanes y Braies','Marmolada']
});
const regions=Object.keys(zones);
const shortRouteMood='Menos de 4 h';
const moods=['Paseíto','Emociones fuertes','Con vistas','Con gente que llora',shortRouteMood];
const catalogPlace=name=>morePlaces.find(row=>row[2]===name).slice(2);
const cafes={
 canencia:catalogPlace('Cafetería Violeta'),
 cercedilla:['Cafés del Valle',4.8,'Cercedilla','https://es.restaurantguru.com/Cafes-del-Valle-Cercedilla','Café para desayunar o hacer una pausa en Cercedilla.'],
 navacerrada:['El Torreón de Navacerrada',4.5,'Navacerrada','https://es.restaurantguru.com/Brunch-Aperitivos-Canallas-Comidas-De-Cuchara-y-Tenedor-Navacerrada','Café y desayunos en el hotel El Torreón, en Navacerrada.'],
 manzanares:['Tukitos Cafetería',4.8,'Manzanares el Real','https://maxiocio.es/ficha/tukitos-manzanares-el-real','Cafetería con tostadas, dulces y pan casero sin gluten.'],
 gredos:['Bar Frutos',4.5,'Navarredonda de Gredos','https://es.restaurantguru.com/Bar-Frutos-Navarredonda-de-Gredos','Bar de pueblo para tomar café o picar algo antes de la ruta.'],
 ordesa:['Bocatería Marboré',4.1,'Torla-Ordesa','https://es.restaurantguru.com/Marbore-Torla-Ordesa','Una parada en Torla para un café o un bocadillo.'],
 moralzarzal:['La Buena Miga',4.4,'Moralzarzal','https://es.restaurantguru.com/La-Buena-Miga-Moralzarzal','Pan, bollería artesana y café para arrancar en Moralzarzal.'],
 escorial:['Paco Pastel · Zaburdón',4.1,'San Lorenzo de El Escorial','https://es.restaurantguru.com/Pasteleria-Paco-Pastel-San-Lorenzo-de-El-Escorial','El obrador original de Paco Pastel, con bollería, pasteles y desayunos.'],
 lozoya:['CicloLodge',4.8,'Lozoya','https://es.restaurantguru.com/Hotel-and-SPA-Ciclolodge-Lozoya','Parada en el centro de Lozoya con cafetería y terraza.'],
 cadalso:['La Corderita',4.3,'Cadalso de los Vidrios','https://es.restaurantguru.com/RESTAURANTE-LA-CORDERITA-Cadalso-de-los-Vidrios','Café y repostería en un bar del pueblo.'],
 patones:['El Rincón de Patones',4.4,'Patones de Arriba','https://es.restaurantguru.com/Rincon-De-Patones-Spain','Café o postre entre las calles de pizarra de Patones.'],
 hoyos:['Bar Gredos',4.3,'Hoyos del Espino','https://es.restaurantguru.com/cafe-Hoyos-del-Espino-t6','Un café en el pueblo antes de subir hacia La Plataforma.'],
 panticosa:["Bar O’Tochal",4.4,'Panticosa','https://es.restaurantguru.com/O-Tochal-Panticosa','Bar para un café o una ración en el pueblo de Panticosa.']
};
const restaurants={
 canencia:catalogPlace('El Pajar de Canencia'),
 colorines:catalogPlace('Colorines Restaurante'),
 cercedilla:['Los Sarmientos de Gómez',4.4,'Cercedilla','https://es.restaurantguru.com/Los-Sarmientos-Cercedilla','Cocina mediterránea en Cercedilla, con carnes y postres como torrijas y tarta de pera.'],
 navacerrada:['Restaurante Carande',4.4,'Navacerrada','https://es.restaurantguru.com/Restaurante-Carande-Navacerrada','Cocina internacional, con croquetas, bacalao y carrilleras.'],
 manzanares:['La Pedriza Cervezas Artesanas',4.6,'Manzanares el Real','https://es.restaurantguru.com/La-Pedriza-Cerveza-Artesana-Manzanares-el-Real-2','Cerveza artesana, tapas y hamburguesas. Tiene opciones vegetarianas y veganas.'],
 gredos:['Restaurante del Parador de Gredos',4.4,'Navarredonda de Gredos','https://es.restaurantguru.com/dinner-Navarredonda-de-Gredos-m9623','Cocina serrana con judías de El Barco, patatas revolconas y asados. La nota de Google corresponde al Parador.'],
 ordesa:['Restaurante El Duende',4.6,'Torla-Ordesa','https://es.restaurantguru.com/El-Duende-Torla-Ordesa','Cocina de montaña en una antigua casa del casco histórico de Torla.'],
 helio:['Casa Helio',4.6,'Cercedilla','https://es.restaurantguru.com/Helio-Cercedilla','Mesón familiar frente a la estación de Cercedilla, con cocina casera.'],
 moralzarzal:['El Tablao',4.4,'Moralzarzal','https://es.restaurantguru.com/El-Tablao-Moralzarzal','Tapas y cocina española en Moralzarzal.'],
 escorial:['Restaurante Horizontal',4.4,'San Lorenzo de El Escorial','https://es.restaurantguru.com/Horizontal-San-Lorenzo-de-El-Escorial','Cocina mediterránea y española con una terraza en el pinar.'],
 lozoya:['El Pajar de Fuente Hernando',4.3,'Lozoya','https://es.restaurantguru.com/El-Pajar-de-Fuente-Hernando-Lozoya','Cocido por encargo, arroces y carnes al horno de leña.'],
 cadalso:['Casa Moncho',4.3,'Cadalso de los Vidrios','https://es.restaurantguru.com/Casa-Moncho-Cadalso-de-los-Vidrios','Cocina de pueblo para reponer fuerzas después de la placa.'],
 patones:['El Lavadero de Patones',4.5,'Patones de Arriba','https://es.restaurantguru.com/pub-and-bar-Patones-t2','Cocina mediterránea y parrilla en Patones de Arriba.'],
 hoyos:['La Bodeguilla',4.3,'Hoyos del Espino','https://es.restaurantguru.com/cafe-Hoyos-del-Espino-t6','Cocina española en Hoyos del Espino, antes de bajar de Gredos.'],
 panticosa:['Tango Fusion Restorante',4.9,'Panticosa','https://rutaculinaria.com/restaurante-en-pueblo-panticosa-tango-fusion-restorante-15684','Propuesta de cocina fusión en el pueblo de Panticosa.']
};
const placePhotos={
 "La Buena Miga":["https://img3.restaurantguru.com/w550/h367/rfc1-La-Buena-Miga-Corner-Heladeria-Regma-design-2025-07.jpg", "https://es.restaurantguru.com/La-Buena-Miga-Moralzarzal", "Foto de La Buena Miga"],
 "Paco Pastel · Zaburdón":["https://img.restaurantguru.com/w550/h367/r078-Paco-Pastel-interior-2023-12.jpg", "https://es.restaurantguru.com/Pasteleria-Paco-Pastel-San-Lorenzo-de-El-Escorial", "Foto de Paco Pastel · Zaburdón"],
 "Casa Helio":["https://img4.restaurantguru.com/w550/h367/r4f9-Restaurante-Helio-horario-de-reservas-de-Miercoles-a-Domingo-de-10-00-a-20-00-interior.jpg", "https://es.restaurantguru.com/Helio-Cercedilla", "Foto de Casa Helio"],
 "El Pajar de Fuente Hernando":["https://img3.restaurantguru.com/w550/h367/r9f3-interior-El-Pajar-de-Fuente-Hernando-2025-10.jpg", "https://es.restaurantguru.com/El-Pajar-de-Fuente-Hernando-Lozoya", "Foto de El Pajar de Fuente Hernando"],
 "Restaurante Horizontal":["https://img4.restaurantguru.com/w550/h367/r59c-Restaurante-Horizontal-interior-2026-09.jpg", "https://es.restaurantguru.com/Horizontal-San-Lorenzo-de-El-Escorial", "Foto de Restaurante Horizontal"],
 "El Tablao":["https://img3.restaurantguru.com/w550/h367/r0ba-Restaurante-El-Tablao-Moralzarzal-interior-2025-09.jpg", "https://es.restaurantguru.com/El-Tablao-Moralzarzal", "Foto de El Tablao"],
 "La Corderita":["https://img3.restaurantguru.com/w550/h367/r728-RESTAURANTE-LA-CORDERITA-design-2025-10-2.jpg", "https://es.restaurantguru.com/RESTAURANTE-LA-CORDERITA-Cadalso-de-los-Vidrios", "Foto de La Corderita"],
 "Casa Moncho":["https://img3.restaurantguru.com/w550/h367/r669-Casa-Moncho-design-2025-09-2.jpg", "https://es.restaurantguru.com/Casa-Moncho-Cadalso-de-los-Vidrios", "Foto de Casa Moncho"],
 'Restaurante del Parador de Gredos':["./assets/locales/parador.webp", "https://commons.wikimedia.org/wiki/File:Parador_de_Gredos.JPG", "Exterior del Parador de Gredos", "Foto: Asqueladd · CC BY-SA 3.0"],
 'Cafés del Valle':['https://img4.restaurantguru.com/w550/h367/r37e-Cafes-del-Valle-interior.jpg','https://es.restaurantguru.com/Cafes-del-Valle-Cercedilla','Interior de Cafés del Valle'],
 'El Torreón de Navacerrada':['https://eltorreondenavacerrada.com/wp-content/uploads/2021/04/desayunos-el-torreon-de-navacerrada.jpg','https://eltorreondenavacerrada.com/nuestra-cocina/desayunos/','Desayuno de El Torreón'],
 'Tukitos Cafetería':['https://manzanareselreal.es/wp-content/uploads/2024/09/Tukitos-escaparate.jpg','https://directorio-empresarial.manzanareselreal.es/places/tukitos/','Escaparate de Tukitos'],
 'Los Sarmientos de Gómez':['https://lossarmientos.com/wp-content/uploads/2024/02/Solomillo_vinotinto_foie-1.jpg','https://lossarmientos.com/','Plato de Los Sarmientos'],
 'Restaurante Carande':['https://i0.wp.com/restaurantecarande.com/wp-content/uploads/2025/11/pato-scaled.jpg?resize=600%2C400&ssl=1','https://restaurantecarande.com/','Plato de Restaurante Carande'],
 'La Pedriza Cervezas Artesanas':['https://img4.restaurantguru.com/w550/h367/rb72-interior-La-Pedriza-Cervezas-Artesanas-2026-05-1.jpg','https://es.restaurantguru.com/La-Pedriza-Cerveza-Artesana-Manzanares-el-Real-2','Interior de La Pedriza Cervezas Artesanas'],
 'Bar Frutos':['https://img.restaurantguru.com/w550/h367/re7e-BAR-FRUTOS-dishes-2022-10-1.jpg','https://es.restaurantguru.com/Bar-Frutos-Navarredonda-de-Gredos','Plato de Bar Frutos'],
 'Bocatería Marboré':['https://img02.restaurantguru.com/c263-Pub-and-bar-Bocateria-Bar-Terrace-Arbore-facade.jpg','https://es.restaurantguru.com/Marbore-Torla-Ordesa','Exterior de la Bocatería Marboré'],
 'Restaurante El Duende':['https://restauranteelduende.com/Media/restauranteelduende/dayvo/sld1.jpg','https://restauranteelduende.com/','Fotografía de la web de El Duende'],
 'CicloLodge':['https://cyclemadrid.com/wp-content/uploads/2020/01/Fachada-Exterior-1.jpg','https://cyclemadrid.com/es/entidad/ciclo-lodge-el-nevero/','Fachada y terraza de CicloLodge'],
 'El Rincón de Patones':['https://elrincondepatones.com/data/uploads/web/galeriainicio/4.jpg','https://elrincondepatones.com/','Comedor de El Rincón de Patones'],
 'El Lavadero de Patones':['https://files.123inventatuweb.com/cf/23/cf2347d9-ce3d-4cec-addd-2fba8d085704.jpg','https://ellavaderodepatones.com/galeria','Terraza de El Lavadero de Patones'],
 'Bar Gredos':['https://media-cdn.tripadvisor.com/media/photo-s/03/1d/79/ae/bar-gredos.jpg','https://www.tripadvisor.es/Restaurant_Review-g656881-d2363630-Reviews-Bar_Gredos-Hoyos_del_Espino_Province_of_Avila_Castile_and_Leon.html','Fachada y terraza de Bar Gredos'],
 'La Bodeguilla':['https://media-cdn.tripadvisor.com/media/photo-s/12/d6/84/ba/photo0jpg.jpg','https://www.tripadvisor.com.mx/Restaurant_Review-g656881-d4363689-Reviews-La_Bodeguilla-Hoyos_del_Espino_Province_of_Avila_Castile_and_Leon.html','Plato de La Bodeguilla'],
 'Bar O’Tochal':['https://panticosa.es/wp-content/uploads/Bar-O-Tochal-250x210.jpg','https://panticosa.es/secciones/otochal/','Fotografía municipal de Bar O’Tochal'],
 'Tango Fusion Restorante':['https://img05.restaurantguru.com/rbcd-meals-Tango-Fusion-Restorante-2025-08-1.jpg','https://es.restaurantguru.com/Tango-Fusion-Restorante-Panticosa','Plato de Tango Fusion Restorante']
};
const plans=[
 ['wk16734188','canencia','Abedules y cascada. El café y la tortilla os esperan abajo.'],
 ['wk177828231','canencia','Primero Cabeza de la Braña. Luego dejad de hablar de desnivel y pedid la carta.','colorines'],
 ['wk229459209','canencia','Dos puentes y una parada para comer en el pueblo.'],
 ['g6','cercedilla','Las vistas son gratis. El segundo café lo negociáis entre vosotros.'],
 ['g5','navacerrada','Primero el café. Luego ya vemos quién quería madrugar.'],
 ['wk191854564','moralzarzal','Tres miradores. La Buena Miga cuenta como punto de interés.'],
 ['wk281655787','escorial','Abantos y una palmera de chocolate. Ya tienes el argumento para convencer al grupo.'],
 ['wk194890093','cercedilla','En el Mirador de los Poetas podéis improvisar un verso. En Casa Helio, pedir la carta.','helio'],
 ['wk181925017','lozoya','Bosque finlandés y comida en Lozoya. El único cambio de país se hace andando.'],
 ['wk268117438','manzanares','El Yelmo les parece enorme a todos. Luego ven el tamaño del plato y se les pasa.'],
 ['wk182742059','navacerrada','En La Barranca hay varios miradores. Desde el café solo hace falta mirar la carta.'],
 ['rb1','navacerrada','La sobremesa es el único tramo del día que puede alargarse sin mirar el reloj.'],
 ['rb5','navacerrada','Hoy hay canal y mesa. Lo de improvisar, mejor con el postre.'],
 ['wk206614260','lozoya','Nevero, lagunillas y horno de leña. Adivina dónde querrás quitarte los guantes.'],
 ['wk204959632','navacerrada','Por el Tubo de Todos sale todo el grupo. El último trozo de tarta ya se negocia.'],
 ['cl1','manzanares','Si alguien dice que hay un pie buenísimo, que señale también dónde están las croquetas.'],
 ['cl2','patones','Calentamiento en Patones. El café también cuenta como aproximación.'],
 ['cl3','cadalso','Fisura, placa y sobremesa. Si en alguna descansas tres veces, que sea en la última.'],
 ['wk164318184','gredos','El pinar abre el apetito y las patatas revolconas hacen el resto.'],
 ['wk228665381','hoyos','Dos cabezos en la ruta. Un solo café antes se nos antoja poco.'],
 ['wk7108467','hoyos','En los Barrerones se habla de desnivel. En la mesa, de qué pedimos.'],
 ['r17','ordesa','Sí, la ruta termina en una cascada. El plan termina en una mesa.'],
 ['r18','ordesa','Misma cascada, otra ruta. En la sobremesa podéis discutir cuál tenía más cuesta.'],
 ['r9','panticosa','Ibones fríos, sobremesa caliente. Esta parte del plan la entiende hasta el del termo vacío.'],
 ['r2','panticosa','El Tablato se prepara con cabeza. El postre se puede decidir sobre la marcha.']
];
let data,games,gear,routeMap,observer;
let criteria={activity:'',region:'Guadarrama y alrededores',subregion:'',mood:'',day:localDate(1)},seen=[],richActivity='Senderismo',richRegion='Guadarrama y alrededores',richSubregion='',richIndex=0,exploreRegion='Guadarrama y alrededores',exploreSubregion='',exploreActivity='',explorePage=0,exploreQuery='',exploreMedals=false,kitSeason='Verano',kitActivity='Senderismo',gameName='',gameAnswers=[],quizAnswered=false,deck=[],deckIndex=0;
let journalActivity='';
let stored={};
try{stored=JSON.parse(localStorage.getItem('rumimiles-publico-kit')||'{}')||{};}catch{}
const previousKitLabels={'capas de abrigo':'pantalón largo o mallas','algo para comer':'barrita','asegurador (GriGri)':'asegurador',magnesera:'magnesera con cremallera'};
for(const season of ['Verano','Invierno'])for(const [name,oldName] of Object.entries(previousKitLabels)){
 const key=season+'|'+name,oldKey=season+'|'+oldName;
 if(!Object.hasOwn(stored,key)&&Object.hasOwn(stored,oldKey))stored[key]=stored[oldKey];
 delete stored[oldKey];
}
function saveKit(){try{localStorage.setItem('rumimiles-publico-kit',JSON.stringify(stored));}catch{}}
const get=id=>routeMap.get(id);
const fabric=(name,size=48)=>'<img class="fabric-icon" src="./assets/fieltro/'+name+'.webp" width="'+size+'" height="'+size+'" style="--icon-size:'+size+'px" alt="" decoding="async">';
const titleIcons={rutas:'sendero',rico:'taza','senderismo-iniciacion':'bota','senderismo-avanzado':'bastones','alpinismo-iniciacion':'crampon','escalada-iniciacion':'cuerda',explorar:'mapa',checklist:'mochila',jugar:'cartas',cuaderno:'mapa'};
const illustratedHeading=(tag,title,icon,size=48)=>'<'+tag+' class="illustrated-heading">'+(icon?fabric(icon,size):'')+'<span>'+esc(title)+'</span></'+tag+'>';
const intro=(title,desc,icon)=>'<section class="intro"><div class="wrap">'+illustratedHeading('h1',title,icon,64)+'<p>'+esc(desc)+'</p></div></section>';
const section=html=>'<div class="wrap section">'+html+'</div>';
const grid=html=>'<div class="grid">'+html+'</div>';
const current=()=>location.hash.slice(1)||'inicio';
function photo(r,lazy=true){
 const p=r?.photo;if(!p)return '';
 let src='./assets/routes/'+p.file;
 if(p.remote){try{const u=new URL(p.remote);if(u.protocol==='https:'&&['upload.wikimedia.org','thumb.wikimedia.org'].includes(u.hostname))src=u.href;else return '';}catch{return '';}}
 return '<img '+(lazy?'loading="lazy" ':'')+'decoding="async" referrerpolicy="no-referrer" src="'+esc(src)+'" alt="'+esc(p.label)+'" width="640" height="384">';
}
// Total registrado en las fichas originales de Wikiloc consultadas el 24/12/2026.
const recordedTimes={"r13":454,"wk284052236":316,"wk281655787":240,"wk268117438":467,"wk224514851":289,"wk224045720":191,"wk172824051":191,"wk191854564":130,"wk192843642":433,"wk194890093":190,"wk213139304":375,"wk191146705":274,"wk181925017":273,"wk182742059":177,"wk184031923":486,"wk189622096":539,"wk190410403":426,"wk200110140":375,"wk200948265":402,"wk204959632":567,"wk206614260":368,"wk206796058":456,"wk174470305":426,"wk293441315":228,"wk72494822":503,"wk144041687":460,"wk274933967":701,"wk221209285":492,"wk229459209":144,"wk190553286":372,"wk229847363":138,"wk198981758":156,"wk94888103":125,"wk9801330":448,"wk129379485":300,"wk85257223":1383,"wk39532701":393,"wk18716968":470,"wk282140435":1391,"wk5347642":540,"wk57083888":350,"wk81344750":531,"wk178798506":343,"wk26759459":405,"wk285683576":159,"wk284507012":569,"wk285448728":527,"wk25505373":390,"wk189301412":677,"wk144254228":445,"wk28117538":519,"wk284818663":528,"wk279968753":474,"wk181009187":734,"wk289787887":496,"wk3166758":488,"wk13924472":699,"wk271885518":583,"wk281681084":422,"wk103407004":228,"wk273668632":281,"wk224276714":376,"wk220225220":513,"wk19802493":346,"wk178473317":430,"wk80847166":443,"wk222203912":376,"wk179284008":267,"wk225545088":337,"wk222665869":694,"wk5306140":426,"wk281681288":693,"wk24680066":606,"wk11413598":516,"wk232131939":274,"wk186648340":448,"wk222069990":237,"wk182843194":122,"wk225620920":2798,"wk107696980":1945};
const comparableTimes={"r4":["4–6 h aprox.","https://es.wikiloc.com/rutas-alpinismo/pena-blanca-desde-portalet-parking-inferior-255474101"],"r15":["10–12 h aprox.","https://es.wikiloc.com/rutas-senderismo/pico-aneto-la-besurta-aigualluts-basa-del-salterillo-43346503"],"wk27386968":["6–8 h aprox.","https://es.wikiloc.com/rutas-alpinismo/estaragne-campbieil-lentilla-y-maou-desde-cap-de-long-147316805"],"wk70629227":["2 días aprox.","https://www.guides-montagnes.com/prestation/le-dome-des-ecrins/"],"wk7232055":["4–6 h aprox.","https://es.wikiloc.com/rutas-alpinismo/torrecerredo-2-650-m-desde-el-refugio-del-jou-de-los-cabrones-el-mas-alto-de-picos-de-europa-27683178"]};
const multiStage={"wk257908256":"7 etapas","wk257919066":"5 etapas","wk141381221":"Varias etapas","wk39022537":"Varias etapas"};
function routeDurationMinutes(r){
 if(r.duration?.trim()){
  const time=r.duration.trim().match(/^(?:(\d+)\s*h(?:oras?)?)?\s*(?:(\d+)\s*min(?:utos?)?)?(?:\s+en movimiento)?$/i);
  return time&&(time[1]||time[2])?Number(time[1]||0)*60+Number(time[2]||0):null;
 }
 if(recordedTimes[r.id])return recordedTimes[r.id];
 if(comparableTimes[r.id]||multiStage[r.id]||r.activity!=='Senderismo')return null;
 if(!Number.isFinite(r.km)||r.km<=0||!Number.isFinite(r.gain)||r.gain<0)return null;
 const hard=/(dificil|tecnic)/.test(fold(r.difficulty));
 // Walking estimate only; use a more conservative pace for difficult hikes and add a break allowance.
 const rounding=hard?15:5;
 return Math.ceil((r.km*(hard?20:15)+r.gain/(hard?5:10)+(hard?30:15))/rounding)*rounding;
}
function fmtDuration(minutes){
 return [Math.floor(minutes/60)?Math.floor(minutes/60)+' h':'',minutes%60?minutes%60+' min':''].filter(Boolean).join(' ');
}
function durationLabel(r){
 if(r.duration?.trim())return r.duration.trim()+(current()==='rutas'&&criteria.mood===shortRouteMood?(english?' (listed)':' según la ficha'):'');
 if(recordedTimes[r.id])return fmtDuration(recordedTimes[r.id])+(english?' (recorded)':' (registro)');
 if(comparableTimes[r.id])return comparableTimes[r.id][0];
 if(multiStage[r.id])return multiStage[r.id];
 if(r.activity==='Escalada')return english?'Time depends on climbs':'Tiempo según vías';
 const minutes=routeDurationMinutes(r);
 if(minutes===null)return english?'Time: see route':'Tiempo: consultar ficha';
 return fmtDuration(minutes)+(english?' approx.':' aprox.');
}
function durationSource(r){
 if(comparableTimes[r.id])return '<p class="small">'+ext(comparableTimes[r.id][1],english?'Comparable route (estimate)':'Referencia de itinerario similar (estimación)')+'</p>';
 if(recordedTimes[r.id])return '<p class="small">'+(english?'Historical total time, not an expected duration.':'Tiempo total registrado en Wikiloc; no garantiza la duración de otra salida.')+'</p>';
 if(!r.duration&&r.activity==='Senderismo'&&routeDurationMinutes(r)!==null)return '<p class="small">'+(english?'Walking estimate only; terrain and conditions may extend it.':'Estimación de marcha en buenas condiciones; terreno y paradas pueden alargarla.')+'</p>';
 return '';
}
const metrics=r=>[Number.isFinite(r.km)?val(r.km,' km'):'',Number.isFinite(r.gain)?val(r.gain,' m D+'):'',durationLabel(r)].filter(Boolean).join(' · ');
function routeDifficulty(r){
 const name=fold(r.difficulty);
 const icon=name.includes('dificil')?'cabra-fuerte':name.includes('moderad')?'cabra-normal':name.includes('facil')?'cabra-bebe':'';
 return icon?'<p class="route-grade" title="Dificultad en Wikiloc">'+fabric(icon,36)+'<span>'+esc(r.difficulty.replace(/ en Wikiloc$/i,''))+'<small> en Wikiloc</small></span></p>':r.difficulty?'<p class="small">'+esc(r.difficulty)+'</p>':'';
}
const weatherSlot=(r,full=false)=>'<div class="weather" data-weather="'+r.id+'"'+(full?' data-full="true"':'')+'><p>Consultando previsión…</p></div>';
function card(r){
 return '<article class="card">'+photo(r)+(r.photo?.referencePhoto?'<p class="small" style="margin:.35rem .75rem 0">'+(english?'Area photo: ':'Foto del entorno: ')+esc(r.photo.label)+'</p>':'')+'<div class="card-content"><p class="small">'+esc(r.zone)+' · '+esc(r.activity)+'</p><h3>'+esc(r.name)+'</h3>'+
 (current()==='explorar'&&isMedal(r)?'<span class="medal-label">Medallero Rumimiles</span>':'')+
 '<p class="small">'+esc(metrics(r)||'Consulta las reseñas del sector')+(Number.isFinite(r.alt)?' · 🏔 '+val(r.alt,' m'):'')+'</p>'+routeDifficulty(r)+weatherSlot(r)+
 '<div class="actions"><button type="button" class="button alt" data-route="'+r.id+'">Ver ficha</button>'+
 (r.exploreOnly?ext(r.url,'Wikiloc'):'')+'</div></div></article>';
}
function home(){
 return '<section class="hero"><img class="hero-image" src="./assets/cabri-portada.webp" width="1536" height="1024" alt="Cabri, una cabrita montesa de peluche, guiña un ojo entre pinos." fetchpriority="high"><div class="wrap"><h1>¿Dónde nos metemos hoy?</h1><p>Senderismo con un puntito más.</p><div class="actions">'+link('rutas',definitions.rutas[0])+link('rico',definitions.rico[0],'alt')+'</div></div></section>'+
 section(illustratedHeading('h2','Explora las rutas','mapa')+grid(Object.entries(definitions).slice(2,7).map(([id,[title,joke]])=>
 '<article class="card"><img src="./assets/colecciones/'+id+'.webp" width="510" height="340" alt="" loading="lazy" decoding="async"><div class="card-content"><h3>'+esc(title)+'</h3><p>'+esc(joke)+'</p><div class="actions">'+link(id,'Explorar','alt')+'</div></div></article>').join('')))+
 section('<article class="journal-home"><img src="./assets/cuaderno/mirador.webp" width="720" height="480" loading="lazy" decoding="async" alt="Miriam y Rubén de fieltro mirando las montañas"><div><h2>'+esc(definitions.cuaderno[0])+'</h2><p>'+esc(definitions.cuaderno[1])+'</p>'+link('cuaderno','Abrir el cuaderno')+'</div></article>')+
 section('<div class="pair">'+['checklist','jugar'].map(id=>'<article class="panel tile">'+illustratedHeading('h3',definitions[id][0],titleIcons[id])+'<p>'+definitions[id][1]+'</p>'+link(id,'Abrir','alt')+'</article>').join('')+'</div>');
}
function options(values,value,all){
 return (all?'<option value="">'+esc(all)+'</option>':'')+values.map(x=>'<option '+(value===x?'selected ':'')+'value="'+esc(x)+'">'+esc(x)+'</option>').join('');
}
function subzoneField(id,region,selected){
 return '<label>Subzona<select id="'+id+'" '+(region?'':'disabled')+'>'+options(zones[region]||[],selected,region?'Todas las subzonas':'Elige primero una zona principal')+'</select></label>';
}
const inZone=(r,region,subregion)=> (!region||r.region===region)&&(!subregion||r.subzones.includes(subregion));
function fitMood(r,mood){
 const easy=r.activity==='Senderismo'&&fold(r.difficulty).startsWith('facil');
 if(mood===shortRouteMood){
  const minutes=routeDurationMinutes(r);
  return minutes!==null&&minutes>0&&minutes<240;
 }
 if(mood==='Con gente que llora')return easy;
 if(mood==='Paseíto')return easy&&r.km<=12;
 if(mood==='Emociones fuertes')return r.activity!=='Senderismo'||/dificil|tecnico/.test(fold(r.difficulty));
 if(mood==='Con vistas')return r.scenic||['g3','g5','g6','g7','g8','rb2','rb3','rb4','r3','r6','r15','r16','r18','r19','cl1','cl2'].includes(r.id);
 return true;
}
function suggest(){
 const hasActivity=r=>!criteria.activity||r.activity===criteria.activity;
 const hasMood=r=>fitMood(r,criteria.mood);
 const eligible=data.routes.filter(r=>hasActivity(r)&&inZone(r,criteria.region,criteria.subregion)&&hasMood(r));
 const unseen=eligible.filter(r=>!seen.includes(r.id));
 const pick=shuffle(unseen).slice(0,3);
 if(pick.length<3){
  const remaining=eligible.filter(r=>!pick.includes(r));
  pick.push(...shuffle(remaining).slice(0,3-pick.length));
  seen=[];
 }
 seen.push(...pick.map(r=>r.id));
 const alternatives=pick.length<3?data.routes.filter(r=>!pick.includes(r)).map(route=>{
  const differences=[];
  if(!hasActivity(route))differences.push(route.activity);
  if(!hasMood(route))differences.push(criteria.mood===shortRouteMood?
   (routeDurationMinutes(route)===null?'duración sin estimar':'duración de 4 h o más'):'otro tipo de ruta');
  if(!inZone(route,criteria.region,criteria.subregion))differences.push(route.subzones[0]||route.region);
  const priority=(hasActivity(route)?0:16)+(hasMood(route)?0:8)+(inZone(route,criteria.region,criteria.subregion)?0:route.region===criteria.region?2:4);
  return {route,differences,priority};
 }).sort((a,b)=>a.priority-b.priority).slice(0,3-pick.length):[];
 const matches=pick.length?grid(pick.map(card).join('')):'<p class="panel">No hay rutas que cumplan todos los filtros.</p>';
 const extra=alternatives.length?'<div class="results-head"><h3>Alternativas con filtros distintos</h3></div>'+
  grid(alternatives.map(({route,differences})=>'<div><p class="small">'+esc(differences.join(' · '))+'</p>'+card(route)+'</div>').join('')):'';
 $('#suggestions').innerHTML=matches+extra;
 watchWeather();
}
function finder(){
 return section('<div class="panel"><div class="filters"><label>Actividad<select id="activity">'+options(activities,criteria.activity,'Cualquiera')+'</select></label>'+
 '<label>Zona principal<select id="region">'+options(regions,criteria.region,'Todas las zonas')+'</select></label>'+subzoneField('subregion',criteria.region,criteria.subregion)+
 '<label>Lo que te apetece<select id="mood">'+options(moods,criteria.mood,'Lo que salga')+'</select></label><label>Fecha de salida<input type="date" id="day" value="'+esc(criteria.day)+'" min="'+localDate()+'" max="'+localDate(9)+'"></label></div>'+
 '<p class="small">"Con gente que llora" reúne rutas fáciles. "Menos de 4 h" usa el tiempo de la ficha o una estimación a partir de la distancia y el desnivel. Los tiempos «registro» son los totales históricos de Wikiloc; «aprox.» son estimaciones, no garantías. El terreno, las paradas y las condiciones pueden alargar la salida.</p></div>'+
 '<div class="results-head"><h2>Rutas propuestas</h2><button class="button" data-action="suggest">Hazme otra propuesta</button></div><div id="suggestions" aria-live="polite"></div>');
}
const mapQuery=s=>'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(s);
function placeImage(image,width,height){
 return image?'<img class="place-photo" src="'+esc(image[0])+'" alt="'+esc(image[2])+'" width="'+width+'" height="'+height+'" loading="lazy" decoding="async" referrerpolicy="no-referrer">':'';
}
const photoCredit=image=>image?ext(image[1],image[3]||'Fuente de la foto'):'';
function restaurantCard(title,[name,rating,town,source,summary],r){
 const coords=r.points[0]?.slice(1,3).join(',');
 const directions='https://www.google.com/maps/dir/?api=1&destination='+encodeURIComponent(name+' '+town)+(coords?'&origin='+encodeURIComponent(coords)+'&travelmode=driving':'');
 const image=placePhotos[name];
 const preview=placeImage(image,550,309);
 const cafe=title==='Cafetería';
 const stopIcon=cafe?fabric('taza',52):'<span class="rich-plate" aria-hidden="true"><svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><circle cx="24" cy="24" r="13"/><circle cx="24" cy="24" r="9"/><path d="M5 8v12m4-12v12m4-12v12m-8 0q4 6 8 0m-4 4v15m34-31q-6 7-6 13h6m0-13v31"/></svg></span>';
 return '<article class="panel rich-stop '+(cafe?'rich-cafe':'rich-restaurant')+'"><div class="rich-stop-head">'+stopIcon+'<div><span class="rich-stop-kicker">'+(cafe?'PARADA DULCE':'A LA MESA')+'</span><strong>'+esc(title)+'</strong></div></div><div class="rich-stop-body">'+preview+'<h3>'+esc(name)+'</h3><p class="rich-stop-meta">★ '+val(rating)+'/5 en Google · '+esc(town)+'</p><p>'+esc(summary)+'</p><div class="actions">'+ext(mapQuery(name+' '+town),'Ver en Google Maps')+' '+ext(directions,'Cómo llegar')+' '+ext(source,'Fuente de la valoración')+' '+photoCredit(image)+'</div></div></article>';
}
function placeListItem([name,rating,town,source,summary],icon){
 const image=placePhotos[name];
 const map=mapQuery(name+' '+town);
 return '<li class="place-list-item"><a class="place-thumb" href="'+esc(map)+'" target="_blank" rel="noopener noreferrer" aria-label="'+esc('Ver fotos de '+name+' en Google Maps')+'">'+
 placeImage(image,96,76)+fabric(icon,42)+'</a>'+
 '<div class="place-list-copy"><p class="place-name">'+ext(map,name)+'</p>'+
 '<p class="small">'+esc(town)+' · ★ '+val(rating)+'/5 en Google</p>'+(summary?'<p>'+esc(summary)+'</p>':'')+
 '<p class="small place-credit">'+ext(source,'Fuente de la nota')+(image?' · '+photoCredit(image):'')+'</p></div></li>';
}
function areaPlaces(region,subregion,open=false){
 const eligible=plans.filter(([id])=>inZone(get(id),region,subregion));
 const subzones=subregion?[subregion]:zones[region]||Object.keys(foodTowns);
 const towns=subregion?foodTowns[subregion]||[]:[region||''];
 const types=[['Cafeterías y paradas para café',cafes,'taza','cafe',([,area])=>area],
  ['Restaurantes',restaurants,'comida','restaurant',([,area,,restaurant])=>restaurant||area]];
 const title=subregion?subregion+' · '+region:region||'todas las zonas';
 return '<details class="panel area-places"'+(open?' open':'')+'><summary>Cafeterías y restaurantes en '+esc(title)+'</summary><div class="pair">'+types.map(([heading,entries,icon,kind,key])=>{
  const found=[...new Set(eligible.map(key))].map(id=>entries[id]).concat(morePlaces.filter(([area,type])=>subzones.includes(area)&&type===kind).map(row=>row.slice(2)));
  const places=[...new Map(found.filter(place=>place[1]>4).map(place=>[fold(place[0])+'|'+fold(place[2]),place])).values()];
  if(subregion==='Morcuera y Canencia')places.sort((a,b)=>Number(b[2]==='Canencia')-Number(a[2]==='Canencia'));
  const search=towns.filter(Boolean).map(town=>ext(mapQuery((kind==='cafe'?'cafeterías':'restaurantes')+' en '+town),town)).join(' · ');
  return '<div><h3>'+heading+'</h3>'+(places.length?'<ul class="place-list" role="list">'+places.map(place=>placeListItem(place,icon)).join('')+'</ul>':'<p class="small">Consulta los locales de esta zona en el mapa.</p>')+
  (search?'<p class="small">Ver más en Google Maps · '+search+'</p>':'')+'</div>';
 }).join('')+'</div><p class="small">Selección de locales con nota de Google superior a 4/5 en las fuentes enlazadas. Las notas y los horarios pueden cambiar.</p></details>';
}
function rich(){
 const matches=plans.filter(([id])=>{
  const r=get(id);
  return (!richActivity||r.activity===richActivity)&&inZone(r,richRegion,richSubregion);
 });
 const selection=matches[richIndex%matches.length];
 const filters='<div class="filters"><label>Actividad<select id="rich-activity">'+options(activities,richActivity,'Cualquier actividad')+'</select></label>'+
 '<label>Zona principal<select id="rich-region">'+options(regions,richRegion,'Todas las zonas')+'</select></label>'+subzoneField('rich-subregion',richRegion,richSubregion)+
 (matches.length>1?'<button class="button" data-action="rich-next">Otro plan rico</button>':'')+'</div>';
 if(!selection)return section('<div class="panel">'+filters+'<p>Aún no hay un plan de ruta y comida para esa combinación.</p></div>'+areaPlaces(richRegion,richSubregion,true));
 const [id,area,joke,restaurant]=selection;
 return section('<div class="panel">'+filters+'<p>'+esc(joke)+'</p></div><div class="results-head"><h2>Tu plan</h2><p class="small" role="status">Propuesta '+(richIndex%matches.length+1)+' de '+matches.length+'</p></div>'+
 '<div class="grid rich-plan-grid">'+card(get(id))+restaurantCard('Cafetería',cafes[area],get(id))+restaurantCard('Restaurante',restaurants[restaurant||area],get(id))+'</div>'+areaPlaces(richRegion||get(id).region,richSubregion)+
 '<p class="small">Selección por zona. Valoraciones de Google recogidas en las fuentes enlazadas, consultadas el 7 de diciembre de 2026. Abre "Cómo llegar" para ver el tiempo de trayecto y consulta el horario del local.</p>');
}
function collections(key){
 const [title,,group,listId]=definitions[key];
 const cards=data.groups[group].map(get);
 const note=key==='alpinismo-iniciacion'?'<p class="notice">Itinerarios para explorar con formación invernal o acompañamiento cualificado. Consulta boletín, itinerario y material según las condiciones.</p>':'';
 return section('<div class="panel wikiloc-panel">'+illustratedHeading('h2','Mi lista de Wikiloc','mapa',44)+
 '<p>'+esc(title)+'</p><div class="actions"><a class="button" href="'+esc(fromWikiloc(listId))+'" target="_blank" rel="noopener noreferrer">Abrir lista en Wikiloc</a></div></div>'+note+
 '<div class="results-head"><h2>Rutas de la lista</h2></div>'+grid(cards.map(card).join('')));
}
const explorePins=[
 ['Cordillera Cantábrica','Cantábrica',30,19],['Pirineos','Pirineos',77,20],
 ['Sierra de Gredos','Gredos',35,52],['Guadarrama y alrededores','Guadarrama',55,40],
 ['Otras zonas','Otras zonas',76,59],['Sierra Nevada y alrededores','Sierra Nevada',56,79],
 ['Alpes franceses','Alpes franceses',25,32],['Alpes italianos','Alpes italianos',47,57],['Dolomitas','Dolomitas',76,29]
];
const wikilocRegions={
 'Guadarrama y alrededores':'/espana/comunidad-de-madrid',
 'Sierra de Gredos':'/espana/castilla-y-leon',
 'Pirineos':'/espana/aragon',
 'Cordillera Cantábrica':'/espana/principado-de-asturias',
 'Sierra Nevada y alrededores':'/espana/andalucia',
 'Otras zonas':'/espana/castilla-la-mancha',
 'Alpes franceses':'/francia/auvergne-rhone-alpes',
 'Alpes italianos':'/italia/valle-di-aosta',
 'Dolomitas':'/italia/veneto'
};
const explorePageSize=6;
const wikilocActivities={Senderismo:'senderismo',Alpinismo:'alpinismo',Escalada:'escalada','Vía ferrata':'via-ferrata'};
const isMedal=r=>r.medal||data.groups.medallero?.includes(r.id);
const searchWords=value=>fold(value).match(/[\p{L}\p{N}]+/gu)||[];
function exploreMap(pins,asset,label){
 return '<div class="explore-map" role="group" aria-label="'+esc(label)+'"><img src="./assets/mapa/'+asset+'" alt="" width="1320" height="860" decoding="async">'+
 pins.map(([name,short,x,y])=>'<button type="button" class="map-pin" data-explore-zone="'+esc(name)+'" aria-pressed="'+(exploreRegion===name&&!exploreQuery)+'" style="--map-x:'+x+'%;--map-y:'+y+'%">'+esc(short)+'</button>').join('')+'</div>';
}
function explore(){
 const map='<div class="explore-maps">'+exploreMap(explorePins.slice(0,6),'relieve-fieltro.webp','Elige una zona en el mapa de la península y los Pirineos')+
 exploreMap(explorePins.slice(6),'alpes-europa.webp','Elige una zona en el mapa de los Alpes y el norte de Italia')+'</div>';
 const search='<form id="explore-search" class="explore-search"><label for="explore-query">Busca en nuestro catálogo</label><div class="explore-search-row"><input id="explore-query" type="search" value="'+esc(exploreQuery)+'" placeholder="Aneto, Vanoise, Dolomitas…" maxlength="120"><button class="button" type="submit">Buscar</button>'+
 (exploreQuery?'<button class="button alt" type="button" data-action="clear-explore-search">Borrar</button>':'')+'</div></form>';
 const r=exploreRegion;
 const exact=[...(data.groups.medallero||[]),...(data.groups.explorarDestacadas||[]),...data.groups.explorarVerano,...data.groups.explorarInvierno];
 const words=searchWords(exploreQuery);
 const order=new Map([...new Set(exact)].map((id,i)=>[id,i]));
 const matches=data.routes.filter(route=>{
  if(!exploreQuery)return inZone(route,r,exploreSubregion);
  const terms=[route.name,route.zone,route.region,route.country,...route.subzones,route.activity];
  const searchText=searchWords(terms.concat(english?terms.map(tr):[]).join(' ')).join(' ');
  return words.every(word=>searchText.includes(word));
 });
 const hasMedals=matches.some(isMedal);
 const rows=matches.filter(route=>(!exploreActivity||route.activity===exploreActivity)&&(!exploreMedals||isMedal(route)))
  .sort((a,b)=>(order.get(a.id)??exact.length)-(order.get(b.id)??exact.length));
 const pages=Math.max(1,Math.ceil(rows.length/explorePageSize));
 const start=explorePage*explorePageSize;
 const more=exploreQuery?'':ext('https://es.wikiloc.com/rutas/'+(wikilocActivities[exploreActivity]||'senderismo')+(exploreSubregion==='Alpes del Piamonte'?'/italia/piamonte':wikilocRegions[r]),'Buscar más rutas en Wikiloc');
 const controls='<div class="results-head"><h2 id="explore-results" tabindex="-1">'+(exploreQuery?'Resultados para "'+esc(exploreQuery)+'"':esc(r))+'</h2>'+more+'</div><div class="filters">'+
 (exploreQuery?'':subzoneField('explore-subregion',r,exploreSubregion))+'<label>Actividad<select id="explore-activity">'+options(Object.keys(wikilocActivities),exploreActivity,'Todas las actividades')+'</select></label>'+
 (hasMedals||exploreMedals?'<label class="medal-filter"><input id="explore-medals" type="checkbox" '+(exploreMedals?'checked':'')+'>Solo Medallero Rumimiles</label>':'')+'</div>'+
 '<p class="small explore-count">'+rows.length+(rows.length===1?' ruta':' rutas')+'</p>';
 const pagination=pages>1?'<div class="actions explore-pagination"><button type="button" class="button alt" data-explore-page="'+(explorePage-1)+'" '+(explorePage===0?'disabled':'')+'>Anterior</button><span class="small">Página '+(explorePage+1)+' de '+pages+'</span><button type="button" class="button" data-explore-page="'+(explorePage+1)+'" '+(explorePage+1>=pages?'disabled':'')+'>Ver más rutas</button></div>':'';
 return section('<div class="actions wikiloc-profiles"><a class="button alt" href="https://es.wikiloc.com/wikiloc/user.do?id=11202594" target="_blank" rel="noopener noreferrer">Wikiloc Ru</a><a class="button alt" href="https://es.wikiloc.com/wikiloc/user.do?id=11286735" target="_blank" rel="noopener noreferrer">Wikiloc Mi</a></div>'+
 search+map+controls+(rows.length?grid(rows.slice(start,start+explorePageSize).map(card).join('')):'<p class="panel">No hay rutas con esta combinación. Prueba otro término o cambia los filtros.</p>')+pagination);
}
function showExploreResults(){
 render();
 const heading=$('#explore-results');
 heading.focus({preventScroll:true});
 heading.scrollIntoView({block:'start'});
}
const kitRows=()=>[...gear.base,...gear.season[kitSeason],...gear.activity[kitActivity],
 ...(kitSeason==='Invierno'&&kitActivity==='Alpinismo'?gear.snow:[]),...gear.reserve].sort((a,b)=>a[2]-b[2]);
const kitKey=name=>kitSeason+'|'+name;
const kitCount=rows=>rows.filter(([name])=>stored[kitKey(name)]).length+' de '+rows.length+' preparados';
function checklist(){
 const rows=kitRows();
 const seasons=['Verano','Invierno'].map(s=>'<button class="button '+(s===kitSeason?'':'alt')+'" aria-pressed="'+(s===kitSeason)+'" data-kit-season="'+s+'">'+fabric(s==='Verano'?'sol':'nieve',28)+'<span>'+s+'</span></button>').join('');
 const types=activities.map(a=>'<button class="button '+(a===kitActivity?'':'alt')+'" aria-pressed="'+(a===kitActivity)+'" data-kit-activity="'+a+'">'+esc(a)+'</button>').join('');
 return section('<div class="panel"><fieldset class="filter-group"><legend>Temporada</legend><div class="actions">'+seasons+'</div></fieldset>'+
 '<fieldset class="filter-group"><legend>Actividad</legend><div class="actions">'+types+'</div></fieldset>'+
 '<p class="small" id="kit-count" role="status">'+kitCount(rows)+'</p>'+
 '<div class="checks">'+rows.map(([name,icon],i)=>'<label class="check">'+(icon?fabric(icon,44):'<span class="gear-icon-space" aria-hidden="true"></span>')+
 '<input type="checkbox" data-kit="'+i+'" '+(stored[kitKey(name)]?'checked':'')+'><span>'+esc(name)+'</span></label>').join('')+'</div>'+
 '<div class="actions"><button class="button alt" data-action="reset-kit">Desmarcar todo</button></div><p class="small">Tus marcas se guardan en este navegador. Revisa qué material técnico requiere el itinerario en las condiciones del día.</p></div>');
}
const gameDefs={
 sender:['¿Qué senderista eres?','Un test sin ninguna validez científica, pero con bastante trabajo de campo.','bota'],
 cards:['Preguntas random para tu cordada','Mimipreguntas · Una carta por turno. Pasar también vale.','cartas'],
 guada:['Quiz Sierra de Guadarrama','El quiz para quien ve una cima en el horizonte y dice "esa es Peñalara" con seguridad admirable.','mapa']
};
function playing(){
 const switches='<div class="actions">'+Object.entries(gameDefs).map(([id,[title,,icon]])=>'<button class="button '+(id===gameName?'':'alt')+'" aria-pressed="'+(id===gameName)+'" data-game="'+id+'">'+fabric(icon,36)+'<span>'+esc(title)+'</span></button>').join('')+'</div>';
 if(!gameName)return section('<div class="panel">'+switches+'</div>');
 return section('<div class="stack">'+switches+'<div class="panel quiz" id="game-body" aria-live="polite"></div></div>');
}
function gameBody(){
 if(!gameName)return;
 const [title,sub,icon]=gameDefs[gameName];
 const node=$('#game-body');
 let content=illustratedHeading('h2',title,icon)+'<p>'+esc(sub)+'</p>';
 if(gameName==='cards'){
  content+='<div class="mimi">'+esc(deck[deckIndex])+'</div><div class="actions"><button class="button alt" data-action="card-prev" '+(deckIndex===0?'disabled':'')+'>Anterior</button><button class="button" data-action="card-next">'+(deckIndex+1===deck.length?'Barajar de nuevo':'Otra carta')+'</button></div><p class="small">Carta '+(deckIndex+1)+' de '+deck.length+'</p>';
 }else{
  const questions=games[gameName];
  const index=quizAnswered?gameAnswers.length-1:gameAnswers.length;
  if(index>=questions.length){
   if(gameName==='sender'){
    const counts=[0,0,0];gameAnswers.forEach(n=>counts[n]++);
    const winner=[2,1,0].find(n=>counts[n]===Math.max(...counts));
    const profile=games.profiles[winner];
    const portraits=['perfil-disfruton','perfil-contemplativo','perfil-intensito'];
    content+='<div class="profile-result">'+fabric(portraits[winner],176)+'<div><h3>'+esc(profile.title)+'</h3><p>'+esc(profile.body)+'</p><blockquote>'+esc(profile.motto)+'</blockquote></div></div>';
   }else{
    const score=gameAnswers.filter((n,i)=>n===questions[i].answer).length;
    const message=score===20?'Te creemos cuando dices "ya estamos". Es la última oportunidad que te damos.':score>=15?'Te toca elegir la próxima ruta. En el grupo ya están preguntando por el desnivel.':score>=8?'Puedes señalar una cima en el horizonte con bastante tranquilidad.':'Has venido por el bocata. Se te ve con las prioridades claras.';
    const mood=score>=15?'feliz':score>=8?'neutra':'triste';
    content+='<div class="profile-result">'+fabric('quiz-'+mood,176)+'<div><h3>'+score+' de '+questions.length+'</h3><p>'+message+'</p></div></div>';
   }
   content+='<button class="button" data-game="'+gameName+'">Volver a jugar</button>';
  }else{
   const q=questions[index];
   content+='<p class="small">Pregunta '+(index+1)+' de '+questions.length+'</p><h3>'+esc(q.title)+'</h3><div class="answers">'+q.options.map((x,i)=>'<button class="button alt" data-answer="'+i+'" '+(quizAnswered?'disabled':'')+'>'+String.fromCharCode(65+i)+'. '+esc(x)+'</button>').join('')+'</div>';
   if(quizAnswered)content+='<div class="feedback"><p><strong>'+(q.answer===gameAnswers[index]?'¡Correcto!':'La correcta era '+String.fromCharCode(65+q.answer)+'.')+'</strong> '+esc(q.explanation)+'</p>'+ext(q.source,'Fuente')+'</div><button class="button" data-action="quiz-next">'+(index===questions.length-1?'Ver puntuación':'Siguiente pregunta')+'</button>';
  }
 }
 node.innerHTML=content;
}
const journalActivities=['Senderismo','Alpinismo','Escalada','Vía ferrata'];
const journalIndex=new Map(journalParts.flatMap(part=>part.sections.flatMap(section=>
 section.chapters.map(chapter=>[chapter.id,{chapter,part}]))));
function journalImage(id){
 return '<img src="./assets/cuaderno/'+esc(id)+'.webp" width="400" height="400" alt="" loading="lazy" decoding="async">';
}
const journalSelection=chapters=>chapters.filter(chapter=>!journalActivity||chapter.activity===journalActivity);
function journalCard(chapter){
 return '<article class="card journal-card">'+journalImage(chapter.id)+
 '<div class="card-content"><p class="small">'+esc(chapter.activity)+'</p><h3>'+esc(chapter.title)+'</h3>'+
 '<div class="actions"><button type="button" class="button alt" data-journal-route="'+esc(chapter.id)+'" aria-label="'+
 esc('Leer la crónica de '+chapter.title)+'">Leer la crónica</button>'+ext(chapter.url,'Wikiloc')+'</div></div></article>';
}
function journalCards(){
 return journalParts.map(part=>{
  const chapters=journalSelection(part.sections.flatMap(section=>section.chapters));
  return '<section class="journal-part" aria-labelledby="cuaderno-'+part.id+'"><div class="journal-part-heading">'+
   journalImage(part.cover)+'<div><h2 id="cuaderno-'+part.id+'" tabindex="-1">'+esc(part.title)+'</h2><p>'+esc(part.intro)+'</p></div></div>'+
   (chapters.length?grid(chapters.map(journalCard).join('')):'<p class="small">No hay crónicas de esta actividad en este destino.</p>')+'</section>';
 }).join('');
}
function journal(){
 return section('<div class="journal-about"><div class="journal-about-copy"><h2>Quiénes somos</h2>'+
 '<p>Somos Miriam y Rubén, aprendices de alpinistas. Nos encanta explorar la montaña y aprender algo en cada aventura.</p>'+
 '<p>Rumimiles nace de las ganas de guardar nuestras pequeñas y grandes aventuras, compartir lo que vamos aprendiendo y animaros a disfrutar de la montaña (y, sobre todo, animaros a cuidarla).</p></div>'+
 '<div class="journal-portraits"><img src="./assets/cuaderno/mirador.webp" width="720" height="480" alt="Miriam y Rubén de fieltro, de espaldas ante una montaña nevada">'+
 '<img src="./assets/cuaderno/cima.webp" width="720" height="480" alt="Miriam y Rubén de fieltro con sus cascos junto a una cruz de cima"></div></div>'+
 '<div class="results-head journal-heading"><h2>Cuaderno de viaje</h2><div class="filters"><label>Actividad<select id="journal-activity">'+
 options(journalActivities,journalActivity,'Todas las actividades')+'</select></label></div></div>'+
 '<nav class="actions journal-contents" aria-label="Destinos del cuaderno">'+journalParts.map(part=>
  '<button type="button" class="button alt" data-journal-part="'+part.id+'">'+esc(part.title)+'</button>').join('')+'</nav>'+
 '<p class="small journal-editorial">Nuestras crónicas de Wikiloc, con escenas ilustradas en fieltro. Consulta el track original y las condiciones antes de salir.</p>'+
 '<div id="journal-results">'+journalCards()+'</div>');
}
function journalNarrative({id,story,moment,moments}){
 const blocks=story.split(/\n\s*\n/);
 const images=Array.isArray(moments)?moments:moment?[moment]:[];
 const authoredEnglish=english&&id==='wk225756130'&&blocks[5]?.trim()==='ENGLISH'&&blocks[30]?.trim()==='ESPAÑOL';
 return blocks.map((block,i)=>{
  if(authoredEnglish && i!==1 && (i<6 || i>=30))return '';
  const shown=authoredEnglish?[...images.filter(image=>image.after===i),...(i===29?images.filter(image=>image.after>=30):[])]:images.filter(image=>image.after===i);
  return '<p class="journal-original-paragraph"'+(authoredEnglish?' translate="no"':'')+'>'+esc(block)+'</p>'+
   shown.map(image=>'<figure class="journal-moment">'+journalImage(image.image)+'<figcaption>'+esc(image.caption)+'</figcaption></figure>').join('');
 }).join('');
}
function journalDetail(id){
 const entry=journalIndex.get(id);
 if(!entry)return;
 const {chapter,part}=entry;
 const routes=journalSelection(part.sections.flatMap(section=>section.chapters));
 const index=routes.findIndex(item=>item.id===id);
 const previous=routes[index-1],next=routes[index+1];
 const chapterButton=(route,label)=>'<button type="button" class="button alt" '+(route?'data-journal-route="'+esc(route.id)+'"':'disabled')+'>'+label+'</button>';
 detail.innerHTML='<div class="closebar"><button type="button" class="button alt" data-action="close">Cerrar cuaderno</button></div>'+
 '<article class="journal-detail" aria-labelledby="ficha-titulo">'+
 '<header class="journal-chapter"><p class="journal-chapter-meta">'+esc(part.title)+' · '+esc(chapter.activity)+'</p><h2 id="ficha-titulo" tabindex="-1">'+esc(chapter.title)+'</h2></header>'+
 journalImage(chapter.id)+
 '<div class="journal-prose">'+journalNarrative(chapter)+
 '<p class="journal-original">'+ext(chapter.url,'Leer la descripción completa en Wikiloc')+'</p></div>'+
 '<nav class="journal-pagination" aria-label="Pasar página del cuaderno">'+chapterButton(previous,'Anterior')+
 '<span class="small">'+(index+1)+' de '+routes.length+'</span>'+chapterButton(next,'Siguiente')+'</nav></article>';
 if(!dialog.open)dialog.showModal();
 else $('#ficha-titulo',detail)?.focus({preventScroll:true});
 dialog.scrollTop=0;
}
function credits(){
 return section('<h2>Fuentes de la web</h2><p>Previsión por coordenadas de '+ext('https://open-meteo.com/','Open-Meteo')+'. Avisos y boletines de '+ext(aemet,'AEMET')+' y del '+ext(aragon[1],aragon[0])+'. Track y detalles en las reseñas enlazadas. Contorno del mapa de '+ext('https://www.naturalearthdata.com/','Natural Earth')+'.</p><h2>Fotografías</h2><p>Las tarjetas muestran portadas de Wikiloc y fotos del entorno. Encuadres adaptados.</p><ul>'+data.routes.map(r=>r.photo).filter((p,i,all)=>p&&all.findIndex(x=>x?.file===p.file)===i).map(p=>'<li>'+ext(p.source,p.ownCover?'Portada de Wikiloc · '+p.label:p.label)+' · '+esc(p.artist)+(p.licenseUrl?' · '+ext(p.licenseUrl,p.license):'')+'</li>').join('')+'</ul>');
}
function render(){
 observer?.disconnect();
 const key=current(),item=definitions[key];
 nav.innerHTML=Object.entries(definitions).map(([id,[label]])=>'<a href="#'+id+'" '+(key===id?'aria-current="page"':'')+
  (id==='cuaderno'?' class="journal-tab">'+fabric('mapa',36)+'<span>'+esc(label)+'</span>': '>'+esc(label))+'</a>').join('');
 const primary={rutas:finder,rico:rich,explorar:explore,checklist,jugar:playing,cuaderno:journal};
 main.innerHTML=key==='creditos'?intro('Fuentes y fotos','Si el camino tiene varias bifurcaciones, los créditos también merecen su señal.')+credits():
 item?intro(item[0],item[1],titleIcons[key])+(Object.hasOwn(primary,key)?primary[key]():collections(key)):home();
 if(key==='rutas')suggest();
 if(key==='jugar')gameBody();
 watchWeather();
}
function weatherLabel(min,max,gust,d,i){
 const code=d?.weather_code?.[i],rain=d?.precipitation_sum?.[i],snow=d?.snowfall_sum?.[i];
 if(![min,max,gust,code,rain,snow].every(Number.isFinite))return ['neutral',english?'Not enough data':'Sin datos suficientes',english?'Incomplete forecast':'Previsión incompleta'];
 let level=gust>=75||min<=-12||max>=37?3:gust>=55||min<=-6||max>=32?2:gust>=35||min<=0||max>=27?1:0;
 const factors=[];
 const add=(es,en)=>factors.push(english?en:es);
 if(min<=0)add((min<=-6?'Temperatura muy baja':'Temperatura baja')+' ('+val(min,' °C')+')',(min<=-6?'Very low temperature':'Low temperature')+' ('+val(min,' °C')+')');
 if(max>=27)add('Calor ('+val(max,' °C')+')','Heat ('+val(max,' °C')+')');
 if(gust>=35)add((gust>=75?'Viento muy fuerte':gust>=55?'Viento fuerte':'Rachas de viento')+' ('+val(gust,' km/h')+')',(gust>=75?'Very strong wind':gust>=55?'Strong wind':'Wind gusts')+' ('+val(gust,' km/h')+')');
 if(rain>0){level=Math.max(level,1);add('Precipitación ('+val(rain,' mm')+')','Precipitation ('+val(rain,' mm')+')');}
 if(snow>0||[71,73,75,77,85,86].includes(code)){level=Math.max(level,2);add('Nieve prevista','Snow forecast');}
 if([45,48].includes(code)){level=Math.max(level,2);add('Niebla','Fog');}
 if([56,57,66,67].includes(code)){level=3;add('Precipitación engelante','Freezing precipitation');}
 if([95,96,99].includes(code)){level=3;add('Tormenta prevista','Thunderstorm forecast');}
 const labels=english?['Favourable','Take care','Challenging conditions','At your own risk · not recommended']:['Favorable','Cuidadito','Cuidadito · condiciones exigentes','Bajo tu responsabilidad · no recomendable'];
 const reason=factors.length?factors.join(' · '):(english?'No adverse weather indicated at the reference point':'Sin condiciones adversas destacadas en el punto de referencia');
 return [['green','yellow','orange','red'][level],labels[level],reason];
}
function forecastRows(d,i){
 const rows=[
  ['🌡️ '+(english?'Temperature':'Temperatura'),val(d.temperature_2m_min[i],' °C')+' / '+val(d.temperature_2m_max[i],' °C')],
  ['💧 '+(english?'Precipitation':'Precipitación'),val(d.precipitation_sum[i],' mm')+' · '+val(d.precipitation_probability_max[i],'%')],
  ['❄️ '+(english?'Snow':'Nieve'),val(d.snowfall_sum[i],' cm')],
  ['💨 '+(english?'Wind / gusts':'Viento / rachas'),val(d.wind_speed_10m_max[i])+' / '+val(d.wind_gusts_10m_max[i],' km/h')]
 ];
 return '<dl style="display:grid;gap:.45rem;margin:.5rem 0 0">'+rows.map(([k,v])=>'<div style="display:grid;grid-template-columns:1fr minmax(0,1.08fr);gap:.45rem;align-items:start"><dt style="margin:0">'+esc(k)+'</dt><dd style="margin:0;text-align:right;font-weight:700">'+esc(v)+'</dd></div>').join('')+'</dl>';
}
function watchWeather(){
 observer?.disconnect();
 observer=new IntersectionObserver((entries,obs)=>{
  for(const entry of entries)if(entry.isIntersecting){
   obs.unobserve(entry.target);
   updateWeather(entry.target);
  }
 },{rootMargin:'90px'});
 main.querySelectorAll('[data-weather]').forEach(node=>observer.observe(node));
}
function forecastDay(day){return day&&day>=localDate()&&day<=localDate(9)?day:localDate(1);}
function forecastShift(day,n){const dt=new Date(forecastDay(day)+'T12:00:00Z');dt.setUTCDate(dt.getUTCDate()+n);const next=dt.toISOString().slice(0,10);return next<localDate()?localDate():next>localDate(9)?localDate(9):next;}
function forecastNav(day){
 const label=day===localDate()?(english?'Today':'Hoy')+' · '+fmtDate(day):day===localDate(1)?(english?'Tomorrow':'Mañana')+' · '+fmtDate(day):fmtDate(day);
 const arrow=(n,txt,label,disabled)=>'<button type="button" class="button alt" style="min-height:36px;padding:0 .6rem;font-size:1.35rem;line-height:1" data-forecast-step="'+n+'" aria-label="'+esc(label)+'" '+(disabled?'disabled':'')+'>'+txt+'</button>';
 return '<div class="forecast-nav" role="group" aria-label="'+(english?'Forecast date':'Fecha de previsión')+'" style="display:flex;align-items:center;justify-content:space-between;gap:.4rem;margin-bottom:.35rem">'+arrow(-1,'‹',english?'Previous day':'Día anterior',day===localDate())+'<strong aria-live="polite" style="font-size:.9rem;text-align:center">'+esc(label)+'</strong>'+arrow(1,'›',english?'Next day':'Día siguiente',day===localDate(9))+'</div>';
}
async function updateWeather(node,chosenDay){
 const r=get(node.dataset.weather),point=r.points[0];
 const day=forecastDay(chosenDay||node.dataset.weatherDay||(criteria.day&&current()==='rutas'?criteria.day:localDate(1)));
 node.dataset.weatherDay=day;
 const dateLabel=esc(fmtDate(day));
 if(!point){
  node.textContent='Previsión sin coordenadas';
  if(node.dataset.full){$('#storm',detail).textContent='Sin coordenadas. Consulta los avisos oficiales.';showVivac(null);}
  return;
 }
 try{
  const {data:met}=await forecast(point);
  if(!node.isConnected||node.dataset.weatherDay!==day)return;
  const d=met.daily,i=d.time.indexOf(day);
  if(i<0)throw Error('Fecha fuera de previsión');
  const min=d.temperature_2m_min[i],max=d.temperature_2m_max[i],gust=d.wind_gusts_10m_max[i];
 const [color,label,reason]=weatherLabel(min,max,gust,d,i);
  const [icon,condition]=weatherSymbol(d.weather_code[i]);
  node.innerHTML=forecastNav(day)+'<div style="background:rgba(127,147,152,.12);padding:.65rem;border-radius:.75rem"><p style="margin:0 0 .45rem"><span class="signal '+color+'">'+esc(label)+'</span></p><p style="margin:.2rem 0;font-weight:650">'+esc(reason)+'</p><p class="small" style="margin:.25rem 0 .65rem">'+(english?'Indicative only; check the latest information and take responsibility :)':'Indicador orientativo, revisa info actualizada y responsabilízate :)')+'</p><p style="margin:0;font-weight:650">'+icon+' '+esc(tr(condition))+'</p><p class="small" style="margin:.25rem 0">📍 '+esc(tr(point[0]))+' · '+val(met.elevation,' m')+'</p>'+forecastRows(d,i)+'</div>';
  if(node.dataset.full&&node.isConnected){
   node.insertAdjacentHTML('beforeend','<p class="small">Punto de referencia: '+esc(point[0])+' · '+val(met.elevation,' m')+' · Open-Meteo. El color resume la previsión meteorológica del punto para el día seleccionado.</p>');
   const storm=$('#storm',detail);
   const hours=met.hourly.time.map((t,j)=>t.startsWith(day)&&[95,96,99].includes(met.hourly.weather_code[j])?t.slice(11,16):null).filter(Boolean);
   storm.textContent=([95,96,99].includes(d.weather_code[i])||hours.length)?'El modelo indica tormenta'+(hours.length?' a las '+hours.join(', '):'')+'.':'El modelo no indica tormenta en este punto y fecha. Consulta también los avisos oficiales.';
   const next=new Date(Date.parse(day+'T12:00:00Z')+86400000).toISOString().slice(0,10);
   const low=nightMinimum(met,day,next);
   showVivac(low, point[0]);
  }
 }catch{
  if(!node.isConnected||node.dataset.weatherDay!==day)return;
  node.innerHTML=forecastNav(day)+'<p>Previsión no disponible.</p>';
  if(node.dataset.full&&node.isConnected){
   $('#storm',detail).textContent='Sin datos del modelo. Consulta los avisos oficiales.';
   showVivac(null);
  }
 }
}
function vivacLabel(min){
 if(!Number.isFinite(min))return null;
 const comfort=Math.floor(min-3);
 const color=comfort<=-8?'vivac-icy':comfort<=0?'vivac-blue':comfort<=7?'vivac-mild':comfort<=14?'vivac-warm':'vivac-hot';
 return {comfort,color};
}
function showVivac(low,pointLabel){
 const badge=$('#vivac-badge',detail),detailText=$('#vivac',detail);
 const target=vivacLabel(low);
 badge.className='signal '+(target?.color||'neutral');
 badge.textContent=target?(english?'Sleeping bag comfort rating ≤ ':'Confort del saco ≤ ')+val(target.comfort,' °C'):'Confort sin datos';
 detailText.textContent=target&&english?'Modelled low between 20:00 and 08:00: '+val(low,' °C')+' at '+tr(pointLabel)+'. The suggested rating adds a 3 °C allowance and rounds down. Check altitude, wind and sleeping mat insulation at your exact location.':target?'Mínima del modelo entre las 20:00 y las 08:00: '+val(low,' °C')+' en '+pointLabel+'. La etiqueta añade 3 °C de margen orientativo y redondea hacia abajo. Comprueba la cota, el viento y el aislamiento de la esterilla en el lugar exacto.':'Sin mínima nocturna disponible para este punto y fecha.';
}
const snowColor=level=>level===1?'green':level===2?'yellow':level>=3?'red':'neutral';
async function snowRisk(r,node,day=forecastDay(criteria.day&&current()==='rutas'?criteria.day:localDate(1))){
 node.dataset.day=day;
 if(!r.snowRegion){node.textContent='Consulta el boletín oficial de la zona si vas a encontrar nieve.';return;}
 if(day!==localDate()){
  node.textContent='Consulta el boletín que esté vigente en la fecha de salida.';
  return;
 }
 try{
  const b=await bulletin(r.snowRegion);
  if(!node.isConnected||node.dataset.day!==day)return;
  if(!b){node.textContent='Sin boletín vigente para este sector.';return;}
  node.innerHTML='<span class="snow-signals">'+b.danger.map(x=>'<span class="signal '+snowColor(x.level)+'">'+esc(x.label)+'</span>').join('')+'</span>'+
   '<span class="small snow-valid">'+esc(b.zone)+' · Válido hasta '+esc(new Date(b.valid.endTime).toLocaleString(locale,{timeZone:'Europe/Madrid'}))+'</span>';
 }catch{if(node.isConnected&&node.dataset.day===day)node.textContent='Boletín automático no disponible. Abre la fuente oficial.';}
}
function dronePanel(r){
 const info=droneInfo(r);
 const point=r.points[0]?.slice(1,3);
 const coords=point?.length===2?'<p class="small">Punto de referencia de la ruta · '+esc(point.map(n=>n.toFixed(5)).join(', '))+'</p>':'';
 return '<details class="panel route-extra"><summary>Dron <span class="signal '+info.color+'">'+esc(info.label)+'</span></summary>'+
 '<p>'+esc(info.description)+'</p>'+
 '<p>Comprueba en la fuente oficial el lugar de despegue, toda la zona de vuelo y los avisos vigentes para la fecha.</p>'+
 (info.conditions?'<p>'+esc(info.conditions)+'</p>':'')+coords+
 '<div class="actions">'+info.sources.map(([label,url])=>ext(url,label)).join(' ')+'</div></details>';
}
function routeDetail(r,chosenDay){
 const refs=r.sourceLinks?.length?r.sourceLinks.map(([label,url])=>ext(url,label)).join(' '):ext(r.url,'Abrir track en Wikiloc');
 const parking=overnightOptions(fold(r.zone),r.points[0])[0];
 const riskLink=r.snow|| (r.country==='España'?bpa:r.country==='Francia'?'https://meteofrance.com/meteo-montagne/pyrenees':'');
 detail.innerHTML='<div class="closebar"><button class="button alt" data-action="close">Cerrar ficha</button></div><div class="stack">'+
 '<div><p class="eyebrow">'+esc(r.zone)+' · '+esc(r.activity)+'</p><h2 id="ficha-titulo">'+esc(r.name)+'</h2><p>'+esc(metrics(r))+'</p>'+durationSource(r)+routeDifficulty(r)+(r.technicalNote?'<p class="small">'+esc(r.technicalNote)+'</p>':'')+(r.variant?'<p>'+esc(r.variant)+'</p>':'')+'<p class="route-description">'+esc(r.description)+'</p><div class="actions">'+refs+'</div></div>'+
 (r.photo?'<div class="route-detail-photo">'+photo(r,false)+'</div><p class="small route-photo-credit">'+(r.photo.ownCover?'Portada de Wikiloc · ':'Foto del entorno · ')+esc(r.photo.label)+'</p>':'')+'<div class="panel">'+illustratedHeading('h3','Previsión de la salida','sol',36)+weatherSlot(r,true)+'</div>'+
 '<div class="panel"><h3>Riesgos</h3><p><strong>Tormenta</strong> · <span id="storm">Consultando el modelo…</span></p><p><strong>Aludes</strong> · <span id="snow">Consultando boletín…</span></p><div class="actions">'+(r.country==='España'?ext(avisos,'Avisos de AEMET'):'')+' '+(riskLink?ext(riskLink,'Boletín oficial de la zona'):'')+' '+(r.snowRegion?ext(aragon[1],aragon[0]):'')+' '+(r.snowExtra?ext(r.snowExtra[1],r.snowExtra[0]):'')+'</div></div>'+
 '<details class="panel route-extra"><summary>Vivac <span class="signal neutral" id="vivac-badge" aria-live="polite">Consultando confort…</span></summary><p id="vivac">Consultando la mínima nocturna del punto de referencia…</p><p class="small">Comprueba la cota, el viento y la normativa del lugar donde dormirías.</p></details>'+
 '<details class="panel route-extra"><summary>Pernocta en vehículo</summary>'+(parking?'<p><strong>'+esc(parking.name)+'</strong> · '+esc(parking.town)+(Number.isFinite(parking.km)?' · '+val(parking.km,' km en línea recta desde el punto de referencia'):'')+'</p><p class="small">Opción indicada como gratuita en la ficha enlazada, la más cercana entre las que tenemos para esta zona. Comprueba señalización y restricciones locales antes de pernoctar.</p><div class="actions">'+ext(parking.url,'Consultar ficha de pernocta')+' '+ext(mapQuery(parking.coords.join(',')),'Ubicación')+'</div>':'<p>Sin una opción gratuita verificada en esta zona.</p>')+'</details>'+dronePanel(r)+'</div>';
 if(!dialog.open)dialog.showModal();
 const day=forecastDay(chosenDay||(criteria.day&&current()==='rutas'?criteria.day:localDate(1)));
 updateWeather($('[data-full]',detail),day);
 snowRisk(r,$('#snow',detail),day);
}
document.addEventListener('error',e=>{
 if(e.target.matches?.('.place-photo'))e.target.hidden=true;
},true);
document.addEventListener('submit',e=>{
 if(e.target.id!=='explore-search')return;
 e.preventDefault();
 const query=$('#explore-query').value.trim();
 exploreQuery=searchWords(query).length?query:'';
 exploreMedals=false;exploreSubregion='';explorePage=0;showExploreResults();
});
document.addEventListener('change',e=>{
 const target=e.target;
 if(['activity','region','subregion','mood','day'].includes(target.id)){
  criteria[target.id]=target.value;
  if(target.id==='region'){
   criteria.subregion='';
   const control=$('#subregion');
   control.innerHTML=options(zones[criteria.region]||[],'',criteria.region?'Todas las subzonas':'Elige primero una zona principal');
   control.disabled=!criteria.region;
  }
  seen=[];suggest();
 }
 if(['rich-activity','rich-region','rich-subregion'].includes(target.id)){
  if(target.id==='rich-activity')richActivity=target.value;
  if(target.id==='rich-region'){richRegion=target.value;richSubregion='';}
  if(target.id==='rich-subregion')richSubregion=target.value;
  richIndex=0;render();$('#'+target.id)?.focus();
 }
 if(target.id==='journal-activity'){
  journalActivity=target.value;
  $('#journal-results').innerHTML=journalCards();
 }
 if(['explore-subregion','explore-activity','explore-medals'].includes(target.id)){
  if(target.id==='explore-subregion')exploreSubregion=target.value;
  if(target.id==='explore-activity')exploreActivity=target.value;
  if(target.id==='explore-medals')exploreMedals=target.checked;
  explorePage=0;render();($('#'+target.id)||$('#explore-results')).focus();
 }
 if(target.hasAttribute('data-kit')){
  const rows=kitRows();
  const [name]=rows[Number(target.dataset.kit)];
  stored[kitKey(name)]=target.checked;saveKit();
  $('#kit-count').textContent=kitCount(rows);
 }
});
document.addEventListener('click',e=>{
 const b=e.target.closest('button');
 if(!b)return;
 if(b.dataset.forecastStep){
  const node=b.closest('[data-weather]');if(!node)return;
  const day=forecastShift(node.dataset.weatherDay,Number(b.dataset.forecastStep));
  node.dataset.weatherDay=day;
  node.innerHTML=forecastNav(day)+'<p>Consultando previsión…</p>';
  if(node.dataset.full){$('#storm',detail).textContent='Consultando el modelo…';showVivac(null);snowRisk(get(node.dataset.weather),$('#snow',detail),day);}
  updateWeather(node,day).then(()=>node.querySelector('[data-forecast-step="'+b.dataset.forecastStep+'"]:not(:disabled)')?.focus({preventScroll:true}));
  return;
 }
 if(b.dataset.route)routeDetail(get(b.dataset.route),b.closest('.card')?.querySelector('[data-weather]')?.dataset.weatherDay);
 if(b.dataset.journalRoute)journalDetail(b.dataset.journalRoute);
 if(b.dataset.journalPart){
  const destination=$('#cuaderno-'+b.dataset.journalPart);
  destination?.focus({preventScroll:true});
  destination?.scrollIntoView({block:'start'});
 }
 if(b.hasAttribute('data-explore-zone')){
  exploreRegion=b.dataset.exploreZone;
  exploreQuery='';exploreMedals=false;exploreSubregion='';explorePage=0;showExploreResults();
 }
 if(b.hasAttribute('data-explore-page')){
  explorePage=Number(b.dataset.explorePage);showExploreResults();
 }
 if(b.dataset.kitSeason){kitSeason=b.dataset.kitSeason;render();$('[data-kit-season="'+kitSeason+'"]').focus();}
 if(b.dataset.kitActivity){kitActivity=b.dataset.kitActivity;render();$('[data-kit-activity="'+kitActivity+'"]').focus();}
 if(b.dataset.game){gameName=b.dataset.game;gameAnswers=[];quizAnswered=false;deck=shuffle(games.cards);deckIndex=0;render();$('#game-body button')?.focus();}
 if(b.hasAttribute('data-answer')&&!quizAnswered){
  gameAnswers.push(Number(b.dataset.answer));quizAnswered=gameName==='guada';gameBody();
  $('#game-body button:not(:disabled)')?.focus();
 }
 switch(b.dataset.action){
  case 'clear-explore-search':exploreQuery='';exploreMedals=false;explorePage=0;render();$('#explore-query').focus();break;
  case 'suggest':suggest();break;
  case 'rich-next':richIndex++;render();$('[data-action="rich-next"]')?.focus();break;
  case 'reset-kit':kitRows().forEach(([name])=>{stored[kitKey(name)]=false;});saveKit();render();$('[data-action="reset-kit"]')?.focus();break;
  case 'card-next':if(++deckIndex===deck.length){deck=shuffle(games.cards);deckIndex=0;}gameBody();$('[data-action="card-next"]').focus();break;
  case 'card-prev':deckIndex--;gameBody();($('[data-action="card-prev"]:not(:disabled)')||$('[data-action="card-next"]')).focus();break;
  case 'quiz-next':quizAnswered=false;gameBody();$('#game-body button')?.focus();break;
  case 'close':dialog.close();break;
 }
});
const backTop=$('#back-top');
const updateBackTop=()=>{backTop.hidden=window.scrollY<420&&document.activeElement!==backTop;};
window.addEventListener('scroll',updateBackTop,{passive:true});
backTop.addEventListener('blur',updateBackTop);
backTop.addEventListener('click',()=>{
 $('#nav a[aria-current="page"], header .brand')?.focus({preventScroll:true});
 window.scrollTo({top:0,behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
});
window.addEventListener('hashchange',()=>{
 if(location.hash==='#contenido')return;
 if(dialog.open)dialog.close();
 render();window.scrollTo(0,0);main.focus({preventScroll:true});
});
try{
 [data,games,gear]=await Promise.all(['routes.json','games.json','gear.json'].map(read));
 routeMap=new Map(data.routes.map(r=>[r.id,r]));
 render();
}catch(error){
 console.error(error);
 main.innerHTML=section('<h1>No se han podido cargar los datos</h1><p>Abre la web desde el enlace publicado o un servidor local y vuelve a cargar la página.</p>');
}





