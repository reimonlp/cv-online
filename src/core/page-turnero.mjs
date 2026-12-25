// The data of the project page served at `turnero/`, in both languages. The browser loads this module on that page only.
import { contactCall, fromPanel, talkButton } from './page-parts.mjs';
import { panel, shot, t, tech } from './panels.mjs';

function turneroPage() {
  const project = panel('turnero');
  const shots = [
    shot('turnero-monitor.webp', t('Monitor de la sala con el turno llamado, el puesto y los turnos previos', 'Waiting-room monitor with the called ticket, its desk and the previous tickets'), t('Monitor', 'Monitor')),
    shot('turnero-puesto.webp', t('Puesto de atención con la cola de turnos en espera', 'Service desk with the queue of waiting tickets'), t('Puesto · cola', 'Desk · queue')),
    shot('turnero-config.webp', t('Configuración de las colas que ofrece el tótem', 'Settings for the queues the kiosk offers'), t('Configuración', 'Settings'))
  ];
  // Only a window shows its caption, as the window's title (R43).
  const capture = (name, frame) => {
    const { src, alt, caption } = shots.find((item) => item.src.endsWith(`/turnero-${name}.webp`));
    return frame === 'window' ? { src, alt, caption, frame } : { src, alt, frame };
  };
  const kiosk = {
    src: project.photos[0],
    alt: t('El tótem de la fotocopiadora con las seis colas para elegir', 'The copy centre kiosk with its six queues to choose from'),
    frame: 'photo'
  };

  return {
    id: 'turnero',
    documentTitle: t('Turnero del CED — reimon.dev', 'CED queue system — reimon.dev'),
    description: t(
      'Turnero del CED: el sistema de turnos de la fotocopiadora del Centro de Estudiantes de Derecho de la UNLP. Tótem, puestos de atención y monitor, del botón al ticket impreso.',
      'CED queue system: the ticket system of the copy centre of the Law School Student Union at UNLP. Kiosk, service desks and monitor, from the button to the printed ticket.'
    ),
    ...fromPanel(project),
    pitch: t(
      'La fotocopiadora del Centro de Estudiantes de Derecho atendía todos sus trámites con una sola fila frente al mostrador. Diseñé el sistema de turnos que la reemplazó y lo dejé andando con el hardware que ya había.',
      'The Law School Student Union copy centre handled every errand through a single line at the counter. I designed the queue system that replaced it, and got it running on the hardware already there.'
    ),
    capture: capture('monitor', 'tv'),
    actions: [
      talkButton(),
      { href: '#app-title', label: t('Ver las pantallas ↓', 'See the screens ↓') }
    ],
    figures: [
      { value: t('3'), label: t('aplicaciones: tótem, puesto de atención y monitor', 'apps: kiosk, service desk and monitor') },
      { value: t('+5', '5+'), label: t('puestos de atención llamando a la vez', 'service desks calling at the same time') },
      { value: t('6'), label: t('colas en el tótem, una de atención prioritaria', 'queues on the kiosk, one of them for priority service') },
      { value: t('5 s'), label: t('entre cada actualización del monitor', 'between updates of the monitor') }
    ],
    // R51 (S19, S20): the word of the monitor's call that opens every section; its number is the section's place (sectionCall).
    call: t('Turno', 'Ticket'),
    sections: [
      {
        id: 'problem',
        name: t('01 · El problema', '01 · The problem'),
        title: t('Una fila que nadie ordenaba', 'A line nobody kept in order'),
        body: t(
          'Fotocopias, librería, programas, encargues y retiro de pedidos compartían una sola fila frente al mostrador. Nadie sabía quién seguía, algunos se colaban y cada puesto atendía al que tenía más cerca. Hacía falta que cada estudiante tuviera su número, que cada puesto llamara al siguiente de lo suyo y que la sala supiera a quién le tocaba.',
          'Copies, the bookshop, course programmes, orders and pick-ups all shared one line at the counter. Nobody knew who was next, some people cut in, and each desk served whoever stood closest. Every student needed a number, every desk needed to call the next one in its own queues, and the room needed to see whose turn it was.'
        )
      },
      {
        id: 'advisor',
        name: t('02 · Cómo funciona', '02 · How it works'),
        title: t('Del botón al puesto, sin fila', 'From the button to the desk, with no line'),
        steps: [
          { lead: t('Sacar turno.', 'Take a ticket.'), text: t('En el tótem cada estudiante elige su trámite y se lleva un ticket con su número y la hora.', 'At the kiosk each student picks what they came for and takes a ticket with their number and the time.') },
          { lead: t('Esperar sentado.', 'Wait seated.'), text: t('El monitor de la sala muestra el turno llamado y su puesto, los últimos cinco turnos y la demora promedio, entre avisos que van rotando.', 'The waiting-room monitor shows the called ticket and its desk, the last five tickets and the average wait, between rotating notices.') },
          { lead: t('Llamar.', 'Call.'), text: t('Cada puesto entra con su usuario, ve cuánto lleva esperando cada turno y llama al siguiente de sus colas, o repite el último.', 'Each desk signs in, sees how long each ticket has been waiting and calls the next one in its queues, or repeats the last call.') },
          { lead: t('Ajustar.', 'Adjust.'), text: t('Desde la configuración se eligen las colas que ofrece el tótem, su letra y los avisos del monitor, sin tocar código.', 'From the settings the staff choose the queues the kiosk offers, their letter and the monitor notices, without touching code.') }
        ],
        capture: kiosk
      },
      {
        id: 'app',
        name: t('03 · Las pantallas', '03 · The screens'),
        title: t('Una pantalla para cada lado del mostrador', 'One screen for each side of the counter'),
        screens: [
          { ...capture('puesto', 'window'), title: t('Puesto de atención', 'Service desk'), text: t('La cola en espera con su demora, su letra y su trámite; llamar, repetir o descartar está a un toque.', 'The waiting queue with its wait, its letter and its errand; calling, repeating or dropping a ticket is one tap away.') },
          { ...capture('config', 'window'), title: t('Configuración', 'Settings'), text: t('Las colas que ofrece el tótem, cuáles se ven y con qué letra, y los avisos que rota el monitor.', 'The queues the kiosk offers, which ones show and with which letter, and the notices the monitor rotates.') }
        ]
      },
      {
        id: 'safety',
        name: t('04 · El ticket', '04 · The ticket'),
        title: t('Una impresora que solo hablaba con un Ubuntu viejo', 'A printer that only spoke to an old Ubuntu'),
        lead: t(
          'La impresora térmica de tickets solo tenía driver para una versión antigua de Ubuntu. En lugar de atar el sistema a esa máquina, encapsulé el driver en Docker y lo expuse con un puente en Java:',
          'The thermal ticket printer only had a driver for an old Ubuntu release. Instead of tying the system to that machine, I wrapped the driver in Docker and exposed it through a Java bridge:'
        ),
        cuts: [
          { title: t('El tótem pide el turno', 'The kiosk asks for a ticket'), text: t('Manda la cola elegida al servidor.', 'It sends the chosen queue to the server.') },
          { title: t('La base lo numera', 'The database numbers it'), text: t('Un procedimiento de MySQL le suma uno al último número de esa cola: F12, F13.', 'A MySQL procedure adds one to the last number of that queue: F12, F13.') },
          { title: t('El puente lo imprime', 'The bridge prints it'), text: t('Un servicio en Java, dentro del contenedor con el driver, recibe el número y le habla a la impresora.', 'A Java service, inside the container with the driver, receives the number and talks to the printer.') },
          { title: t('Sale el ticket', 'The ticket comes out'), text: t('Logo, fecha y hora, el número en grande y el corte del papel.', 'Logo, date and time, the number in large type, and the paper cut.') }
        ]
      },
      {
        id: 'stack',
        name: t('05 · Con qué está hecho', '05 · What it is built with'),
        title: t('Tres aplicaciones web y un puente al hardware', 'Three web apps and a bridge to the hardware'),
        chips: tech('React', 'Vite', 'JavaScript', 'Node.js', 'Express', 'MySQL', 'Java', 'Docker', 'Ubuntu'),
        body: t(
          'El tótem, el puesto y el monitor son aplicaciones React servidas por una API en Node.js con Express sobre MySQL; los puestos entran con usuario y contraseña. La impresora queda detrás de su propio servicio, así el resto del sistema no depende de su driver.',
          'The kiosk, the desk and the monitor are React apps served by a Node.js and Express API on MySQL; desks sign in with a username and password. The printer sits behind its own service, so the rest of the system does not depend on its driver.'
        )
      }
    ],
    contact: contactCall(project,
      t('¿Tu atención al público todavía depende de una fila?', 'Does your front desk still depend on a line?'),
      t('Puedo diseñar el sistema y dejarlo andando con el hardware que ya tenés.', 'I can design the system and get it running on the hardware you already have.'))
  };
}

export const page = turneroPage();
