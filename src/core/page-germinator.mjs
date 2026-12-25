// The data of the project page served at `germinator/`, in both languages. The browser loads this module on that page only.
import { captureFrom, contactCall, fromPanel, groupedNumber, pipelinePageLink, PORTFOLIO, talkButton } from './page-parts.mjs';
import { panel, shot, site, t, tech } from './panels.mjs';

// R49 (S28): a part of Germinator's cabinet: where its marker sits on the render, in percent of its width (x) and
// height (y), then its lead in bold and the rest of its line.
const cabinetPart = (x, y, lead, text) => ({ lead, text, marker: { x, y } });

function germinatorPage() {
  const project = panel('germinator');
  const shots = [
    ...project.shots,
    shot('plantas-mobile.webp', t('Macetas activas con etapa y trasplante', 'Active pots with stage and transplant'), t('Plantas · en vivo', 'Plants · live')),
    shot('energia-mobile.webp', t('Consumo eléctrico: gasto, proyección y equipos', 'Power use: cost, projection and devices'), t('Energía · en vivo', 'Energy · live')),
    shot('asesor-mobile.webp', t('Asesor con Gemini: consultas sobre plantas y clima', 'Gemini advisor: questions about plants and climate'), t('Asesor · en vivo', 'Advisor · live')),
    shot('clima-historial-mobile.webp', t('Historial de cambios con botones de revertir', 'Change history with revert buttons'), t('Historial · en vivo', 'History · live')),
    shot('plantas-historial-mobile.webp', t('Historial de plantas: descartadas y cosechadas', 'Plant history: discarded and harvested'), t('Cosechas · en vivo', 'Harvests · live'))
  ];
  const capture = captureFrom(shots);
  // What the repository's features/ cover, from the board to the advisor, by name: counts would go stale (R49).
  const areas = [
    { name: t('Seguridad de actuadores', 'Actuator safety') },
    { name: t('Control de clima', 'Climate control') },
    { name: t('Relés y escrituras firmadas', 'Relays and signed writes') },
    { name: t('Telemetría y energía', 'Telemetry and energy') },
    { name: t('Alertas', 'Alerts') },
    { name: t('Cámara y timelapse', 'Camera and timelapse') },
    { name: t('Plantas', 'Plants') },
    { name: t('Programas agronómicos', 'Growing programmes') },
    { name: t('Asesor con IA', 'AI advisor') }
  ];
  // The heater's cuts, in the order the firmware checks them, and the ceiling the gateway holds the AI to:
  // the header's facts read both from here (R49).
  const cuts = [
    { title: t('Sensor sin lectura válida', 'No valid sensor reading'), text: t('Cuatro lecturas malas seguidas, unos 8 segundos, y el calor se apaga.', 'Four bad readings in a row, about 8 seconds, and the heat goes off.') },
    { title: t('Sensor trabado', 'Stuck sensor'), text: t('Tras 6 minutos de calor, si la temperatura no subió medio grado, el dato no es confiable.', 'After 6 minutes of heat, if the temperature has not risen half a degree, the reading cannot be trusted.') },
    { title: t('Sobretemperatura', 'Overheating'), text: t('Corta el calor y prende el extractor hasta volver al rango.', 'It cuts the heat and runs the extractor fan until the temperature is back in range.') },
    { title: t('Pausa obligatoria', 'Mandatory pause'), text: t('30 segundos de descanso después de cada tanda.', '30 seconds of rest after every run.') },
    { title: t('Tope continuo', 'Continuous limit'), text: t('Nunca más de 3 minutos seguidos, lo haya prendido quien lo haya prendido.', 'Never more than 3 minutes in a row, whoever turned it on.') }
  ];
  const ceiling = '32 °C';

  return {
    id: 'germinator',
    documentTitle: t('Germinator — reimon.dev'),
    description: t(
      'Germinator: un germinador que se cuida solo. Firmware propio en un ESP32-C3, un teléfono reciclado como servidor y una web app con asesor de IA.',
      'Germinator: a germination chamber that looks after itself. My own firmware on an ESP32-C3, a recycled phone as the server and a web app with an AI advisor.'
    ),
    ...fromPanel(project),
    pitch: t(
      'Un germinador que se cuida solo: una placa con firmware propio sostiene el clima, un teléfono reciclado hace de servidor y todo se maneja desde el celular.',
      'A germination chamber that looks after itself: a board with my own firmware holds the climate, a recycled phone is the server, and everything is run from a phone.'
    ),
    capture: capture('clima-mobile'),
    actions: [
      talkButton(),
      { href: `${PORTFOLIO}bdd-pipeline/`, label: t('Cómo lo pruebo', 'How I test it') }
    ],
    figures: [
      { value: t('2 s'), label: t('entre un control de seguridad y el siguiente', 'between one safety check and the next') },
      { value: groupedNumber(cuts.length), label: t('condiciones que cortan el calefactor por sí solas', 'conditions that each cut the heater on their own') },
      { value: t(ceiling), label: t('es el techo que la IA no puede subir', 'is the ceiling the AI cannot raise') },
      { value: t('90 días', '90 days'), label: t('de historial de clima, minuto a minuto', 'of climate history, minute by minute') }
    ],
    sections: [
      {
        id: 'problem',
        name: t('01 · El problema', '01 · The problem'),
        title: t('Un calefactor de 250 W no puede depender del wifi', 'A 250 W heater cannot depend on the Wi-Fi'),
        body: t(
          'Una plántula necesita calor, luz y humedad estables las 24 horas, en un ambiente que en invierno ronda los 4 °C. Automatizarlo es fácil; lo difícil es que siga siendo seguro cuando se cae la red, falla un sensor o alguien toca el botón equivocado. Germinator está diseñado alrededor de esos casos.',
          'A seedling needs steady heat, light and humidity around the clock, in a room that drops to about 4 °C in winter. Automating that is easy; the hard part is keeping it safe when the network goes down, a sensor fails or someone presses the wrong button. Germinator is designed around those cases.'
        )
      },
      {
        id: 'cabinet',
        name: t('02 · El gabinete', '02 · The cabinet'),
        title: t('Un clima completo en un gabinete hecho a medida', 'A complete climate in a cabinet built to measure'),
        // The 3D render of the cabinet, with a marker over each part.
        figure: {
          src: 'assets/site/germinator-gabinete.webp',
          alt: t('Modelo 3D del gabinete de Germinator', "3D model of Germinator's cabinet"),
          caption: t('Con un lateral abierto para ver el interior.', 'With one side cut open to show the inside.')
        },
        parts: [
          cabinetPart(50.8, 22.6, t('Calefactor infrarrojo de 250 W.', '250 W infrared heater.'),
            t('En el centro y apuntando hacia abajo. Pasa por los cinco cortes de seguridad.', 'In the middle, pointing down. It goes through the five safety cuts.')),
          cabinetPart(28.2, 38.3, t('Ocho focos LED de cultivo.', 'Eight LED grow bulbs.'),
            t('Dos grupos de cuatro, a cada lado del calefactor.', 'Two groups of four, one on each side of the heater.')),
          cabinetPart(75.4, 33.9, t('Extractor de 120 mm a 3.000 rpm.', '120 mm exhaust fan at 3,000 rpm.'),
            t('Lo maneja un relé: renueva el aire y baja la temperatura cuando se pasa del rango.', 'A relay drives it: it renews the air and brings the temperature down when it goes over the range.')),
          cabinetPart(41.1, 26.4, t('ESP32-C3 y relés.', 'ESP32-C3 and relays.'),
            t('La placa decide; los relés encienden y cortan la potencia.', 'The board decides; the relays switch the power on and off.')),
          cabinetPart(65.1, 51.7, t('El teléfono servidor.', 'The server phone.'),
            t('Guarda el historial, sirve la web app y saca el timelapse desde su brazo.', 'It keeps the history, serves the web app and takes the timelapse from its arm.')),
          cabinetPart(31.1, 76.6, t('Dos ventiladores de entrada de 80 mm a 5.000 rpm.', 'Two 80 mm intake fans at 5,000 rpm.'),
            t('Abajo y del lado opuesto al extractor, siempre encendidos: el aire fresco cruza todo el gabinete antes de salir.', 'Low on the side opposite the exhaust and always on: fresh air crosses the whole cabinet before it leaves.'))
        ]
      },
      {
        id: 'layers',
        name: t('03 · Arquitectura', '03 · Architecture'),
        title: t('Cada capa sigue funcionando si se cae la de arriba', 'Each layer keeps working if the one above goes down'),
        layers: [
          {
            kind: t('Interfaz', 'Interface'),
            title: t('Web app'),
            text: t('TypeScript, instalable en el celular. Muestra el clima en vivo, las plantas, la energía y la cámara.', 'TypeScript, installable on a phone. It shows the live climate, the plants, the energy use and the camera.'),
            when: t('Si se cae', 'If it goes down'),
            then: t('El cultivo ni se entera.', 'The plants never notice.'),
            link: t('HTTPS en casa · Tailscale desde afuera', 'HTTPS at home · Tailscale from outside')
          },
          {
            kind: t('Gateway'),
            title: t('Moto E5 con Arch Linux ARM', 'Moto E5 running Arch Linux ARM'),
            text: t('Un teléfono en desuso convertido en servidor: historial en Python, timelapse con su propia cámara, alertas y el asesor con Gemini.', 'A retired phone turned into a server: history in Python, timelapse with its own camera, alerts and the Gemini-powered advisor.'),
            when: t('Si se cae', 'If it goes down'),
            then: t('La placa conserva su configuración y sigue regulando.', 'The board keeps its settings and goes on regulating.'),
            link: t('Cada orden viaja firmada con HMAC-SHA256 y vale una sola vez', 'Every command travels signed with HMAC-SHA256 and is valid only once')
          },
          {
            kind: t('Control'),
            title: t('ESP32-C3 con firmware en C++', 'ESP32-C3 with C++ firmware'),
            text: t('Lee el sensor, decide y acciona. No necesita internet para sostener la temperatura ni para protegerse.', 'It reads the sensor, decides and acts. It needs no internet to hold the temperature or to protect itself.'),
            when: t('Si se reinicia', 'If it restarts'),
            then: t('Arranca con todo apagado y retoma en automático.', 'It starts with everything off and resumes on its own.'),
            parts: [t('Sensor de temperatura y humedad', 'Temperature and humidity sensor'), t('Calefactor 250 W', '250 W heater'), t('Luces', 'Lights'), t('Extractor', 'Extractor fan')]
          }
        ]
      },
      {
        id: 'safety',
        name: t('04 · Seguridad', '04 · Safety'),
        title: t('Cinco motivos para cortar, ninguno para saltearlos', 'Five reasons to cut the heat, none to skip them'),
        lead: t(
          'Toda orden de calor, sea automática, manual o de la IA, pasa por la misma compuerta en el firmware. Se evalúan en este orden y basta con una.',
          'Every request for heat, whether automatic, manual or from the AI, goes through the same gate in the firmware. They are checked in this order, and one is enough.'
        ),
        cuts
      },
      {
        id: 'advisor',
        name: t('05 · Asesor', '05 · Advisor'),
        title: t('La IA propone, una persona decide', 'The AI proposes, a person decides'),
        steps: [
          { lead: t('Mira.', 'It looks.'), text: t('Antes de diagnosticar, busca en el timelapse un cuadro con las luces encendidas y revisa maceta por maceta.', 'Before diagnosing, it finds a timelapse frame taken with the lights on and checks pot by pot.') },
          { lead: t('Fundamenta.', 'It shows its sources.'), text: t('Cada número sale del estado en vivo o del historial, con su unidad y su fuente.', 'Every number comes from the live state or the history, with its unit and its source.') },
          { lead: t('Propone.', 'It proposes.'), text: t('Un cambio llega como una tarjeta con su motivo. Nada se ejecuta hasta que una persona toca «Aplicar».', 'A change arrives as a card with its reason. Nothing runs until a person taps "Apply".') },
          { lead: t('Tiene un techo.', 'It has a ceiling.'), text: t(`El gateway rechaza toda propuesta fuera de rango: la IA no puede subir los topes térmicos por encima de ${ceiling}.`, `The gateway rejects any proposal out of range: the AI cannot raise the thermal limits above ${ceiling}.`) }
        ],
        capture: capture('asesor-mobile')
      },
      {
        id: 'app',
        name: t('06 · La app', '06 · The app'),
        title: t('Todo el cultivo en el bolsillo', 'The whole grow in your pocket'),
        screens: [
          { ...capture('clima-mobile'), title: t('Clima', 'Climate'), text: t('Temperatura, humedad y VPD contra el rango del programa activo.', 'Temperature, humidity and VPD against the range of the active programme.') },
          { ...capture('plantas-mobile'), title: t('Plantas', 'Plants'), text: t('Cada maceta con su etapa, su edad y su próximo trasplante.', 'Every pot with its stage, its age and its next transplant.') },
          { ...capture('energia-mobile'), title: t('Energía', 'Energy'), text: t('Lo gastado, la proyección del período y qué equipo consume más.', 'What was spent, the projection for the period and which device uses the most.') },
          { ...capture('clima-historial-mobile'), title: t('Historial', 'History'), text: t('Cada cambio con su valor anterior y un botón para revertirlo.', 'Every change with its previous value and a button to revert it.') },
          { ...capture('plantas-historial-mobile'), title: t('Cosechas', 'Harvests'), text: t('Historial de plantas cosechadas y descartadas con sus fechas.', 'History of harvested and discarded plants with their dates.') }
        ]
      },
      {
        id: 'tested',
        name: t('07 · Cómo está probado', '07 · How it is tested'),
        title: t('Todo probado, del relé a la pantalla', 'Everything tested, from the relay to the screen'),
        lead: t(
          'Cada regla está escrita en Gherkin y desarrollada con bdd-pipeline: firmware, gateway y web comparten la misma especificación.',
          "Every rule is written in Gherkin and developed with bdd-pipeline: firmware, gateway and web share one specification."
        ),
        uses: areas,
        more: pipelinePageLink()
      },
      {
        id: 'stack',
        name: t('08 · Con qué está hecho', '08 · What it is built with'),
        title: t('Todas las capas, un solo autor', 'Every layer, a single author'),
        chips: tech('C++', 'ESP32-C3', 'PlatformIO', 'KiCad', 'Python', 'SQLite', 'Arch Linux ARM', 'TypeScript', 'Vite', 'Gemini', 'Web Push', 'Tailscale'),
        body: t(
          'Diseñé la placa, escribí el firmware, el servidor y la web. La lógica de seguridad no depende del hardware, así que se prueba en la computadora antes de llegar a la placa.',
          'I designed the board and wrote the firmware, the server and the web app. The safety logic does not depend on the hardware, so it is tested on a computer before it reaches the board.'
        )
      }
    ],
    contact: contactCall(project,
      t('¿Un proyecto que cruza hardware y software?', 'A project that spans hardware and software?'),
      t('Puedo llevarlo de la placa a la pantalla.', 'I can take it from the board to the screen.'))
  };
}

export const page = germinatorPage();
