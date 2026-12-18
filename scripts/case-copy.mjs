// The exercise data is fictional. Evidence below describes the original engineering checks only.
export const cases = ['manufacturing', 'migration', 'freight', 'documents', 'voice'];

export function stories(es, company) {
  const voice = (first, team) => company ? team : first;
  if (es) return {
    manufacturing: {
      title: voice('Cinco formas de escribir una medida', 'De la orden al dibujo técnico'),
      demo: 'Dibuja una pieza a escala',
      lead: 'Dos partidas describían una pieza idéntica. En el taller, una mostraba el dibujo y la otra dejaba al operario solo con el texto.',
      decision: voice('Puse cada partida a la vista y adapté el lector para reconocer cinco formas de escribir las medidas.', 'Separamos las partidas de la orden y ampliamos el lector para reconocer cinco formas de escribir las medidas.') +
        ' La descripción original queda junto al dibujo para que el operario pueda cotejar cada dimensión.',
      evidence: voice('Probé ambas versiones', 'Probamos ambas versiones') +
        ' con las mismas descripciones de más de mil partidas de producción. La proporción que generó un dibujo pasó del <strong>73 % al 94 %</strong>.',
      limit: 'La cifra mide cuántas partidas generaron un dibujo. El operario sigue verificando las medidas antes de fabricar la pieza.',
    },
    migration: {
      title: voice('¿De quién es este historial?', 'Vincular clientes con empresas'),
      demo: 'Resuelve tres fichas de cliente',
      lead: 'Una abreviatura podía separar años de actividad de una empresa. Durante la migración de decenas de miles de facturas y pagos, cada historial necesitaba un destino fiable.',
      decision: voice('Busqué nombres y alias conocidos antes de comparar por similitud las fichas restantes.', 'Primero buscamos nombres y alias conocidos. Para las fichas restantes usamos la similitud de nombres.') +
        ' El equipo revisó los casos dudosos, añadió alias y creó las empresas que faltaban en el directorio.',
      evidence: 'En la misma lista de fichas históricas de clientes, la cobertura de vinculación pasó de <strong>cerca del 90 % a más del 99 %</strong> tras la revisión humana y los cambios en el directorio.',
      limit: 'El porcentaje cuenta fichas vinculadas con empresas. La aplicación de pagos a facturas se verificó por separado.',
    },
    freight: {
      title: voice('La referencia era correcta. ¿Y el destinatario?', 'Verificar una importación de carga'),
      demo: 'Audita el envío guardado',
      lead: 'Un envío puede conservar la referencia correcta y terminar con el destinatario equivocado. Contar expedientes importados dejaría pasar ese error.',
      decision: voice('Volví a leer los envíos guardados y comparé', 'Volvimos a leer los envíos guardados y comparamos') +
        ' los campos, las referencias y la función de cada participante con el documento de origen. Así se puede detectar incluso un intercambio entre remitente y destinatario.',
      evidence: voice('Revisé', 'Revisamos') + ' <strong>cientos de expedientes</strong> después de una importación en producción. Todos los campos y las relaciones que se comprobaron coincidieron con el origen.',
      limit: 'La revisión cubrió esa importación. Las coincidencias dudosas con el directorio comercial quedaron abiertas para revisión.',
    },
    documents: {
      title: voice('La línea que el lector se saltó', 'Elegir una configuración de OCR'),
      demo: 'Compara tres lecturas',
      lead: 'La configuración más rápida del reconocimiento de texto omitía una línea legible de la foto. El operario necesitaba esa línea para confirmar el formulario.',
      decision: voice('Comparé', 'Comparamos') +
        ' <strong>27 lecturas</strong> de las mismas tres fotos con cinco configuraciones. La comparación campo por campo permitió elegir una que conservaba los detalles necesarios.',
      evidence: 'En tres comprobaciones posteriores en producción, la mediana desde seleccionar la foto hasta poder confirmar el formulario fue de <strong>5,6 segundos</strong>. Incluye la carga, la extracción y la actualización del formulario.',
      limit: 'La muestra excluye tomar la foto, iniciar sesión y revisar los campos. Esas tres mediciones solo describen esta prueba.',
    },
    voice: {
      title: voice('¿Se completó la transferencia?', 'Verificar el traspaso de una llamada'),
      demo: 'Sigue una llamada paso a paso',
      lead: 'El agente de voz puede anunciar una transferencia antes de que la central la complete. Una transcripción puede terminar justo cuando más importa saber qué pasó.',
      decision: voice('Cotejé lo que dijo el agente con la respuesta del sistema. Protegí la transferencia frente a interrupciones y añadí una prueba para verificar esa configuración.', 'Comparamos las palabras del agente con la respuesta del sistema. Protegimos la transferencia frente a interrupciones y añadimos una prueba para verificar esa configuración.'),
      evidence: 'En más de <strong>mil llamadas con transcripción</strong>, cerca de una de cada cien contenía al menos una acción interrumpida.',
      limit: 'La revisión abarcó varias herramientas. Con ese recuento no se puede calcular la tasa de transferencias fallidas ni el efecto del cambio.',
    },
  };
  return {
    manufacturing: {
      title: voice('One part, five ways to write its size', 'From work order to shop drawing'),
      demo: 'Draw a part to scale',
      lead: 'Two work order lines described the same part. On the shop floor, one gave the operator a drawing. The other showed only text.',
      decision: voice('I brought each line into view and extended the reader', 'We brought each line into view and extended the reader') +
        ' to recognize five ways of writing dimensions. The original description stays beside the drawing so the operator can cross-check each measurement.',
      evidence: voice('I ran', 'We ran') + ' both versions against the same set of over 1,000 production line descriptions. The share that produced a drawing rose <strong>from 73% to 94%</strong>.',
      limit: 'This measures drawing coverage. The operator still checks the dimensions before making the part.',
    },
    migration: {
      title: voice('Whose history is this?', 'Matching customers to companies'),
      demo: 'Review three customer records',
      lead: 'An abbreviation could separate a company from years of activity. A migration involving tens of thousands of invoices and payments needed a reliable home for each customer history.',
      decision: voice('I checked', 'We checked') + ' names and known aliases first, then used name similarity to suggest candidates for the remaining records. The team reviewed uncertain matches, added aliases and created missing companies in the directory.',
      evidence: 'On the same list of historical customer records, the share linked to a company rose from <strong>about 90% to over 99%</strong> after human review and directory updates.',
      limit: 'The denominator is customer records. Applying payments to invoices was a separate step.',
    },
    freight: {
      title: voice('Right reference, wrong consignee?', 'Verifying a freight import'),
      demo: 'Audit the saved shipment',
      lead: 'A shipment can keep its reference while picking up the wrong consignee. A file count would let that error through.',
      decision: voice('I read', 'We read') + ' the saved shipments back and compared the fields, references and role of each party with the source. This catches a swap even when both names are present.',
      evidence: voice('I reviewed', 'We reviewed') + ' <strong>hundreds of shipment files</strong> after one production import. Every field and relationship checked matched its source.',
      limit: 'The finding applies to that import. Uncertain links to the sales directory remained open for review.',
    },
    documents: {
      title: voice('The line the reader missed', 'Choosing an OCR configuration'),
      demo: 'Compare three readings',
      lead: 'The fastest text recognition setting skipped a legible line in a photo. The operator needed that line to confirm the form.',
      decision: voice('I compared', 'We compared') + ' <strong>27 scans</strong> of the same three photos across five configurations. A field-by-field comparison revealed which setting kept the necessary details.',
      evidence: 'In three further production checks, the median time from selecting a photo to enabling confirmation was <strong>5.6 seconds</strong>. This included upload, text extraction and the form update.',
      limit: 'These three checks excluded taking the photo, signing in and reviewing the fields. The timing describes this sample only.',
    },
    voice: {
      title: voice('Did the call go through?', 'Verifying a voice handoff'),
      demo: 'Step through a call',
      lead: 'A voice agent can announce a transfer before the phone system completes it. The transcript alone can leave the most important question unanswered.',
      decision: voice('I compared', 'We compared') + ' the agent’s words with the tool results, protected the transfer step from interruptions and added a regression test for that setting.',
      evidence: 'Across <strong>more than 1,000 transcribed calls</strong>, about one in a hundred contained at least one interrupted tool action.',
      limit: 'The review covered multiple tools. This count cannot establish a failed-transfer rate or measure the effect of the change.',
    },
  };
}
