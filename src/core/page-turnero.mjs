// The data of the project page served at `turnero/`, in both languages. The browser loads this module on that page only.
import { contactCall, fromPanel, windowCapture } from './page-parts.mjs';
import { panel, shot, t, tech } from './panels.mjs';
import { DESK, OPENING, QUEUES, roomOf } from './queue.mjs';

// The queues of the kiosk, by letter: as its photo writes them, and in short.
const QUEUE_NAMES = {
  L: { name: t('Librería', 'Bookshop') },
  P: { name: t('Programas', 'Programmes') },
  F: { name: t('Fotocopias', 'Copies') },
  E: { name: t('Encargues de libros', 'Book orders'), short: t('Encargues', 'Orders') },
  A: { name: t('Embarazadas, personas con discapacidad y profesores', 'Pregnancy, disability and teaching staff'), short: t('Prioridad', 'Priority') },
  R: { name: t('Retiro de pedidos', 'Order pick-up'), short: t('Retiros', 'Pick-up') }
};

// The Turnero del CED page (R51): it does what the system does. The kiosk of the photo gives a ticket, the desk calls it and the
// room's monitor shows it, worked out by core/queue. It gives no usage figures, and neither links nor names the repository.
function turneroPage() {
  const project = panel('turnero');
  const settings = shot('turnero-config.webp',
    t('Configuración de las colas que ofrece el tótem', 'Settings for the queues the kiosk offers'), t('Configuración', 'Settings'));

  return {
    id: 'turnero',
    documentTitle: t('Turnero del CED — reimon.dev', 'CED queue system — reimon.dev'),
    description: t(
      'Turnero del CED: el sistema de turnos de la fotocopiadora del Centro de Estudiantes de Derecho de la UNLP. Tótem, puestos de atención y monitor, del botón al ticket impreso.',
      'CED queue system: the ticket system of the copy centre of the Law School Student Union at UNLP. Kiosk, service desks and monitor, from the button to the printed ticket.'
    ),
    ...fromPanel(project),
    highlight: t('CED'),
    pitch: t(
      'La fotocopiadora del Centro de Estudiantes de Derecho tenía una sola fila para todo. Diseñé el sistema de turnos que la reemplazó y lo dejé andando con el hardware que ya había.',
      'The Law School Student Union copy centre had a single line for everything. I designed the queue system that replaced it, and got it running on the hardware already there.'
    ),
    // What the page shows on arrival; ui/room works out the rest.
    first: roomOf(OPENING),
    desk: DESK,
    kiosk: {
      id: 'totem',
      ask: t('El tótem de la foto funciona: tocá una cola y sacá tu turno.', 'The kiosk in the photo works: touch a queue and take your ticket.'),
      photo: { src: project.photos[0], alt: t('El tótem de la fotocopiadora del CED, con sus seis colas', 'The CED copy centre kiosk, with its six queues') },
      take: t('Sacar turno: {queue}', 'Take a ticket: {queue}')
    },
    // In the kiosk's order.
    queues: Object.fromEntries(QUEUES.map((letter) => [letter, QUEUE_NAMES[letter]])),
    ticket: {
      logo: t('Fotocopiadora del CED', 'CED copy centre'),
      last: t('El último número que salió', 'The last number issued'),
      invite: t('El próximo puede ser el tuyo.', 'The next one can be yours.'),
      mine: t('Tu turno es {ticket}', 'Your ticket is {ticket}'),
      ahead: {
        none: t('Sos el próximo en {queue}.', 'You are next in {queue}.'),
        one: t('Hay 1 persona antes que vos en {queue}.', 'There is 1 person ahead of you in {queue}.'),
        many: t('Hay {ahead} personas antes que vos en {queue}.', 'There are {ahead} people ahead of you in {queue}.')
      },
      called: t('Te toca: pasá al puesto {desk}.', "It's your turn: go to desk {desk}."),
      toRoom: { href: '#sala', label: t('Pasar a la sala ↓', 'Go to the waiting room ↓') }
    },
    room: {
      id: 'sala',
      title: t('Ahora atendé vos', 'Now run the desk'),
      lead: t(
        'Elegí qué colas atiende tu puesto y llamá. El sistema trae a quien llegó primero entre esas colas, y la sala se entera por el monitor.',
        'Choose which queues your desk takes, then call. The system brings whoever arrived first among those queues, and the room finds out from the monitor.'
      ),
      monitor: {
        label: t('Monitor de la sala', 'Waiting-room monitor'),
        head: t('Fotocopiadora del CED', 'CED copy centre'),
        desk: t('Puesto', 'Desk'),
        ticket: t('Turno', 'Ticket'),
        previous: t('Turnos previos', 'Previous tickets'),
        average: t('Demora promedio', 'Average wait'),
        notice: t('Por favor, retire número para su atención', 'Please take a number to be served')
      },
      none: t('Todavía no sacaste turno.', 'You have no ticket yet.'),
      toKiosk: { href: '#totem', label: t('Volver al tótem ↑', 'Back to the kiosk ↑') },
      counter: {
        title: t('Puesto {desk}', 'Desk {desk}'),
        attends: t('Colas que atiende', 'Queues it takes'),
        call: t('Llamar al siguiente', 'Call the next one'),
        again: t('Repetir', 'Repeat'),
        next: t('Sigue {ticket}, esperando hace {minutes} min', '{ticket} is next, {minutes} min waiting'),
        justNow: t('Sigue {ticket}, recién llegado', '{ticket} is next, just arrived'),
        nobody: t('Nadie espera en estas colas. Sumá otra.', 'Nobody is waiting in these queues. Add another.'),
        list: t('En espera, por orden de llegada', 'Waiting, in order of arrival'),
        columns: { ticket: t('Turno', 'Ticket'), queue: t('Cola', 'Queue'), wait: t('Espera', 'Wait') },
        minutes: t('{minutes} min'),
        you: t('vos', 'you'),
        more: t('y {count} más', 'and {count} more'),
        empty: t('No queda nadie esperando.', 'Nobody is left waiting.')
      },
      said: t('Turno {ticket}, puesto {desk}.', 'Ticket {ticket}, desk {desk}.')
    },
    print: {
      id: 'impresora',
      title: t('Una impresora que solo hablaba con un Ubuntu viejo', 'A printer that only spoke to an old Ubuntu'),
      lead: t(
        'La impresora térmica solo tenía driver para una versión antigua de Ubuntu. En lugar de atar todo el sistema a esa máquina, encerré el driver en un contenedor y le puse adelante un puente en Java. Este es el camino de {ticket}:',
        "The thermal printer only had a driver for an old Ubuntu release. Instead of tying the whole system to that machine, I sealed the driver in a container and put a Java bridge in front of it. This is the way {ticket} went:"
      ),
      container: t('Contenedor Docker con el Ubuntu viejo', 'Docker container with the old Ubuntu'),
      stops: {
        kiosk: { title: t('El tótem', 'The kiosk'), text: t('Manda la cola elegida.', 'It sends the chosen queue.') },
        base: { title: t('MySQL', 'MySQL'), text: t('Le suma uno al último número de esa cola.', 'It adds one to the last number of that queue.') },
        bridge: { title: t('El puente en Java', 'The Java bridge'), text: t('Recibe el número y le habla al driver.', 'It receives the number and talks to the driver.') },
        paper: { title: t('El papel', 'The paper'), text: t('Logo, fecha, número en grande y corte.', 'Logo, date, the number in large type, and the cut.') }
      }
    },
    made: {
      id: 'configuracion',
      title: t('Las colas las maneja el CED', 'The CED runs its own queues'),
      texts: [
        t('Qué colas ofrece el tótem, con qué letra, en qué orden y qué avisos rota el monitor: todo se cambia desde la configuración, sin tocar código.',
          'Which queues the kiosk offers, with which letter, in which order, and which notices the monitor rotates: all of it changes from the settings, without touching code.'),
        t('Tótem, puestos y monitor son aplicaciones web sobre una misma API. Cada puesto entra con su usuario, y el monitor pregunta cada cinco segundos a quién se llamó.',
          'Kiosk, desks and monitor are web apps on one API. Each desk signs in with its own user, and the monitor asks every five seconds who has been called.')
      ],
      chips: tech('React', 'Vite', 'Node.js', 'Express', 'MySQL', 'Java', 'Docker')
    },
    capture: windowCapture(settings),
    contact: contactCall(project,
      t('¿Tu atención al público todavía depende de una fila?', 'Does your front desk still depend on a line?'),
      t('Puedo diseñar el sistema y dejarlo andando con el hardware que ya tenés.', 'I can design the system and get it running on the hardware you already have.'))
  };
}

export const page = turneroPage();
