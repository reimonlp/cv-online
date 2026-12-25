// The data of the project page served at `reibot/`, in both languages. The browser loads this module on that page only.
import { contactCall, fromPanel, talkButton } from './page-parts.mjs';
import { panel, t, tech } from './panels.mjs';

// R52: the reiBOT page, the case of the WhatsApp bot that ran the School of Computer Science's student groups.
// Its facts come from the bot's code; it gives no usage figures and does not link its private repository.
function reibotPage() {
  const project = panel('reibot');

  return {
    id: 'reibot',
    documentTitle: t('reiBOT — reimon.dev'),
    description: t(
      'reiBOT: el bot de WhatsApp que administraba los grupos de estudiantes de la Facultad de Informática de la UNLP. Grupos por comisión con código de invitación, respuestas frecuentes y moderación.',
      "reiBOT: the WhatsApp bot that ran the student groups of the School of Computer Science at UNLP. One group per class section with an invite code, frequent answers and moderation."
    ),
    ...fromPanel(project),
    highlight: project.highlight,
    pitch: t(
      'Los grupos de WhatsApp de cada materia de la Facultad de Informática se administraban a mano. Desarrollé el bot que los ordenó: encuentra el grupo de cada comisión, suma al estudiante con un código y modera sin que nadie esté mirando.',
      "The WhatsApp groups for every subject at the School of Computer Science were run by hand. I built the bot that put them in order: it finds each class section's group, adds the student with a code and moderates with nobody watching."
    ),
    capture: { of: project.id, frame: 'chat' },
    actions: [
      talkButton(),
      { href: '#advisor-title', label: t('Ver los comandos ↓', 'See the commands ↓') }
    ],
    figures: [
      { value: t('22'), label: t('respuestas frecuentes, cada una a un comando de distancia', 'frequent answers, each one command away') },
      { value: t('6'), label: t('caracteres en el código de cada grupo', "characters in each group's code") },
      { value: t('1'), label: t('grupo por comisión, creado desde la API', 'group per class section, created from the API') },
      { value: t('4'), label: t('comandos de lista negra para los administradores', 'blacklist commands for the admins') }
    ],
    sections: [
      {
        id: 'problem',
        name: t('01 · El problema', '01 · The problem'),
        title: t('Grupos que había que ordenar a mano', 'Groups that had to be kept in order by hand'),
        body: t(
          'Cada materia tenía un grupo de WhatsApp por comisión. Encontrar el propio, pedir el enlace por privado, frenar el spam y contestar una y otra vez dónde estaba el SIU o cómo funcionaban las becas era trabajo manual de los administradores del Centro de Estudiantes.',
          "Every subject had one WhatsApp group per class section. Finding yours, asking for the link in private, stopping spam and answering over and over where the SIU was or how grants worked was manual work for the Student Union's admins."
        )
      },
      {
        id: 'advisor',
        name: t('02 · Cómo se usa', '02 · How it is used'),
        title: t('Un comando y estás en el grupo', 'One command and you are in the group'),
        steps: [
          { lead: t('Buscar.', 'Search.'), text: t('`!g b <materia>` busca por nombre y por etiquetas, sin importar las tildes, y responde con cada comisión y su código.', '`!g b <subject>` searches names and tags, accents aside, and replies with each class section and its code.') },
          { lead: t('Sumarse.', 'Join.'), text: t('`!g i <código>` agrega al estudiante al grupo y reacciona con 💜; si WhatsApp no lo deja, le manda la invitación por privado.', '`!g i <code>` adds the student to the group and reacts with 💜; if WhatsApp does not allow it, the bot sends the invite in private.') },
          { lead: t('Preguntar.', 'Ask.'), text: t('Cada respuesta frecuente es su propio comando: `!becas`, `!siu`, `!wifi`.', 'Every frequent answer is a command of its own: `!becas`, `!siu`, `!wifi`.') },
          { lead: t('Sumar respuestas.', 'Add answers.'), text: t('Un administrador cita un mensaje con `!faq <nombre>` y queda guardado como respuesta nueva.', 'An admin quotes a message with `!faq <name>` and it is saved as a new answer.') }
        ]
      },
      {
        id: 'gates',
        name: t('03 · Moderación', '03 · Moderation'),
        title: t('Moderación sin mirar el teléfono', 'Moderation without watching the phone'),
        lead: t(
          'Solo los administradores usan los comandos de moderación; el resto, el bot lo hace solo, en cada grupo donde es administrador:',
          'Only the admins use the moderation commands; the bot does the rest on its own, in every group where it is an admin:'
        ),
        cards: [
          { title: t('Lista negra', 'Blacklist'), text: t('Un número bloqueado sale del grupo apenas entra.', 'A blocked number is removed the moment it joins.') },
          { title: t('Limpieza con confirmación', 'Cleanup with confirmation'), text: t('Revisa todos los grupos y muestra a quién sacaría; los saca solo cuando un administrador lo confirma.', 'It checks every group and shows whom it would remove; it removes them only once an admin confirms.') },
          { title: t('Enlaces vigilados', 'Watched links'), text: t('Cada enlace publicado en un grupo llega al grupo de administradores, con el grupo y el autor.', 'Every link posted in a group reaches the admins\' group, with the group and the author.') },
          { title: t('Grupos cerrados', 'Locked groups'), text: t('Solo los administradores cambian el nombre, la descripción o la foto de cada grupo.', "Only the admins change each group's name, description or picture.") }
        ]
      },
      {
        id: 'safety',
        name: t('04 · La API', '04 · The API'),
        title: t('Una API que arma los grupos de cada materia', "An API that sets up each subject's groups"),
        lead: t(
          'Las materias viven en MongoDB con su cantidad de comisiones y sus etiquetas de búsqueda. Desde una API REST en Express, el bot completa lo que falta:',
          'The subjects live in MongoDB with their number of class sections and their search tags. Through a REST API in Express, the bot fills in what is missing:'
        ),
        cuts: [
          { title: t('Crea los grupos', 'Creates the groups'), text: t('Uno por comisión, con el nombre de la materia y su número.', 'One per class section, named after the subject and its number.') },
          { title: t('Los cierra', 'Locks them'), text: t('Solo los administradores editan su información.', 'Only the admins can edit their info.') },
          { title: t('Les da un código', 'Gives each a code'), text: t('Seis caracteres del hash SHA-256 de su identificador, guardados con la materia.', 'Six characters of the SHA-256 hash of its ID, stored with the subject.') },
          { title: t('Los renombra', 'Renames them'), text: t('Un cambio de nombre en la base llega al grupo de WhatsApp.', 'A rename in the database reaches the WhatsApp group.') }
        ]
      },
      {
        id: 'stack',
        name: t('05 · Con qué está hecho', '05 · What it is built with'),
        title: t('WhatsApp Web, sin nadie frente a la pantalla', 'WhatsApp Web, with nobody at the screen'),
        chips: tech('Node.js', 'JavaScript', 'whatsapp-web.js', 'Puppeteer', 'Express', 'MongoDB', 'Mongoose'),
        body: t(
          'reiBOT maneja WhatsApp Web desde un Chromium sin ventana, con Puppeteer y whatsapp-web.js. Express expone la API que crea y renombra los grupos; MongoDB guarda las materias con sus comisiones y códigos, y las respuestas frecuentes y la lista negra viven en archivos JSON.',
          'reiBOT drives WhatsApp Web from a headless Chromium, with Puppeteer and whatsapp-web.js. Express serves the API that creates and renames the groups; MongoDB stores the subjects with their class sections and codes, and the frequent answers and the blacklist live in JSON files.'
        )
      }
    ],
    contact: contactCall(project,
      t('¿Tu comunidad vive en grupos de WhatsApp?', 'Does your community live in WhatsApp groups?'),
      t('Puedo automatizar lo repetitivo y dejarles a los administradores lo que importa.', 'I can automate the repetitive part and leave the admins what matters.'))
  };
}

export const page = reibotPage();
