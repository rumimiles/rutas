const localRules = [
  {
    routes: ['g5', 'g6', 'g7', 'g8', 'rb4', 'rb5', 'rb7', 'rb8', 'cl1',
      'wk284052236', 'wk268117438', 'wk224514851', 'wk224045720', 'wk192843642',
      'wk184031923', 'wk200110140', 'wk200948265', 'wk204959632', 'wk206796058'],
    color: 'red',
    label: 'Prohibido en el parque',
    description: 'El Parque Nacional de la Sierra de Guadarrama prohíbe el uso recreativo de drones. La restricción se aplica a los tramos del espacio protegido, incluido el vuelo que entre en él desde fuera.',
    source: ['Normas del Parque Nacional', 'https://www.parquenacionalsierraguadarrama.es/visita/info-act/90-normas']
  },
  {
    routes: ['r13', 'r14', 'r16', 'r17', 'r18', 'wk3000610'],
    color: 'red',
    label: 'Prohibido en la zona protegida',
    description: 'El Gobierno de Aragón prohíbe el sobrevuelo recreativo en el Parque Nacional de Ordesa y Monte Perdido y en su zona periférica de protección.',
    source: ['Normas de vuelo del Gobierno de Aragón', 'https://www.aragon.es/-/vuelo-drones-espacios-naturales-protegidos']
  },
  {
    routes: ['r15', 'r19'],
    color: 'red',
    label: 'Prohibido en el parque',
    description: 'El Gobierno de Aragón prohíbe el sobrevuelo recreativo en el Parque Natural de Posets-Maladeta.',
    source: ['Normas de vuelo del Gobierno de Aragón', 'https://www.aragon.es/-/vuelo-drones-espacios-naturales-protegidos']
  },
  {
    routes: ['wk18725436', 'wk29603244', 'wk105363522'],
    color: 'red',
    label: 'Prohibido en el parque',
    description: 'El Parque Nacional de los Picos de Europa prohíbe el uso de drones sin autorización. Las excepciones se reservan a actividades justificadas, como gestión o conservación.',
    source: ['Normas de visita de Picos de Europa', 'https://parquenacionalpicoseuropa.es/visitas/prepara-tu-visita/']
  },
  {
    routes: ['wk9801330', 'wk40551631', 'wk13556932'],
    color: 'red',
    label: 'Prohibido en el parque',
    description: 'El espacio aéreo restringido del Parque Nacional de Sierra Nevada excluye el vuelo recreativo. Consulta en ENAIRE los límites para el tramo que te interese.',
    source: ['Zonas restringidas en la publicación aeronáutica de ENAIRE', 'https://aip.enaire.es/AIP/contenido_AIP/ENR/LE_ENR_5_1_en.pdf']
  },
  {
    routes: ['wk7108467', 'wk228665381', 'wk18285291'],
    color: 'orange',
    label: 'Parque protegido · consulta permisos',
    description: 'En el Parque Regional de la Sierra de Gredos hay enclaves sensibles donde volar sin autorización está prohibido. Confirma los límites y consulta con la administración del parque si el vuelo es autorizable en tu punto.',
    source: ['Información del Ministerio del Interior', 'https://www.interior.gob.es/opencms/es/detalle/articulo/Seis-denuncias-a-un-creador-de-contenido-digital-por-actividades-ilegales-en-el-Parque-Regional-de-la-Sierra-de-Gredos/']
  }
];

const countries = {
  España: {
    sources: [['Consultar ENAIRE Drones', 'https://drones.enaire.es/'],
      ['Condiciones de categoría abierta · AESA', 'https://www.seguridadaerea.gob.es/es/node/1524']],
    conditions: 'Si el punto admite vuelo en categoría abierta, mantén el dron a la vista, evita las concentraciones de personas y respeta el límite general de 120 m desde la superficie más próxima y cualquier límite local más bajo.'
  },
  Francia: {
    sources: [['Consultar Géoportail · Restricciones de vuelo', 'https://www.service-public.gouv.fr/particuliers/vosdroits/R51382'],
      ['Condiciones de categoría abierta · DGAC', 'https://www.ecologie.gouv.fr/politiques-publiques/exploitation-drones-categorie-ouverte']]
  },
  Italia: {
    sources: [['Consultar el mapa de d-flight', 'https://www.d-flight.it/new_portal/en/services/mappe/'],
      ['Limitaciones de vuelo · ENAC', 'https://www.enac.gov.it/sicurezza-aerea/droni/zone-geografiche-space/voli-con-droni-uas-limitazioni-riserve-dello']]
  },
  Andorra: {
    sources: [['Normativa y preguntas sobre drones · Govern d’Andorra', 'https://www.govern.ad/es/tematiques/accio-climatica/transports/transport-aeri']]
  }
};

const rulesByRoute = new Map(localRules.flatMap(rule => rule.routes.map(id => [id, rule])));

export function droneInfo(route) {
  const local = rulesByRoute.get(route.id);
  const country = countries[route.country];
  return {
    color: local?.color ?? 'yellow',
    label: local?.label ?? 'Permiso sin confirmar',
    description: local?.description ?? 'La posibilidad de volar depende del espacio aéreo y la normativa local en el lugar y la fecha elegidos.',
    conditions: local?.color === 'red' ? '' : country?.conditions,
    sources: [...(local ? [local.source] : []), ...(country?.sources ?? [])]
  };
}
