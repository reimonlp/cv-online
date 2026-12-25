// The data of the project page served at `cinema/`, in both languages. The browser loads this module on that page only.
import { contactCall, fromPanel, talkButton, windowCapture } from './page-parts.mjs';
import { panel, shot, site, t, tech } from './panels.mjs';

// The Cinema CEFI page, the case of the web app that picked the Wednesday film of the CEFI room.
// Its facts come from the app's code; it gives no usage figures and does not link its private repository.
function cinemaPage() {
  const project = panel('cinema');
  // The app's other pages: the panel shows only the week's results.
  const film = shot('cine-peliculas.webp', t('Películas en votación, con sus pósters', 'Films up for the vote, with their posters'), t('Películas', 'Films'));
  const vote = shot('cine-pelicula.webp', t('Una película: tráiler, sinopsis y botón para votarla', 'One film: trailer, synopsis and the button to vote for it'), t('Votar', 'Vote'));
  const stats = shot('cine-estadisticas.webp', t('Votos y participantes de la semana, del mes y en total', 'Votes and voters this week, this month and overall'), t('Estadísticas', 'Stats'));

  return {
    id: 'cinema',
    documentTitle: t('Cinema CEFI — reimon.dev'),
    description: t(
      'Cinema CEFI: la web que elegía la película de cada miércoles en la Sala CEFI de la Facultad de Informática de la UNLP. Votación semanal con cuenta de Google, cartelera en Trello y resultados en vivo.',
      "Cinema CEFI: the site that picked the Wednesday film in the CEFI room of the School of Computer Science at UNLP. A weekly vote with a Google account, the line-up on Trello and live results."
    ),
    ...fromPanel(project),
    highlight: project.highlight,
    pitch: t(
      'Cada miércoles, la Sala CEFI proyectaba una película elegida por los propios estudiantes. Desarrollé la web de la votación: cada alumno entraba con su cuenta de Google, repartía sus votos entre las candidatas y seguía los resultados en vivo hasta el día de la función.',
      'Every Wednesday the CEFI room screened a film chosen by the students themselves. I built the voting site: each student signed in with their Google account, spread their votes across the candidates and followed the results live until screening day.'
    ),
    capture: { src: project.app.src, alt: project.app.alt, frame: 'screen' },
    actions: [
      talkButton(),
      { href: '#advisor-title', label: t('Ver cómo se vota ↓', 'See how the vote works ↓') }
    ],
    figures: [
      { value: t('3'), label: t('votos por alumno cada semana', 'votes per student every week') },
      { value: t('1'), label: t('voto como máximo por película', 'vote at most per film') },
      { value: t('3'), label: t('puestos en el podio; el 2º y el 3º siguen en carrera', 'places on the podium; 2nd and 3rd stay in the race') },
      { value: t('1'), label: t('función por semana, los miércoles', 'screening a week, on Wednesdays') }
    ],
    sections: [
      {
        id: 'problem',
        name: t('01 · El problema', '01 · The problem'),
        title: t('Una sala, una función, muchas opiniones', 'One room, one screening, many opinions'),
        body: t(
          'La película de cada semana tenía que salir de los estudiantes, con reglas que nadie pudiera discutir: una persona, tres votos, uno por película, y un resultado a la vista de todos. La cartelera ya la armaba el equipo del Centro de Estudiantes en un tablero de Trello, y la votación tenía que leerla de ahí, sin cargar nada dos veces.',
          "Each week's film had to come from the students, under rules nobody could argue with: one person, three votes, one per film, and a result in plain sight. The Student Union team already kept the line-up on a Trello board, and the vote had to read it from there, without entering anything twice."
        )
      },
      {
        id: 'advisor',
        name: t('02 · Cómo se vota', '02 · How the vote works'),
        title: t('De la cartelera al podio', 'From the line-up to the podium'),
        steps: [
          { lead: t('Entrar.', 'Sign in.'), text: t('El alumno inicia sesión con su cuenta de Google y vuelve a la misma página en la que estaba.', 'The student signs in with their Google account and lands back on the page they were on.') },
          { lead: t('Elegir.', 'Choose.'), text: t('La cartelera muestra las candidatas con su póster; cada película tiene su tráiler y su sinopsis.', 'The line-up shows the candidates with their posters; every film has its trailer and synopsis.') },
          { lead: t('Votar.', 'Vote.'), text: t('Tres votos por semana, uno por película; un voto se puede retirar y usar en otra antes del cierre.', 'Three votes a week, one per film; a vote can be withdrawn and spent on another before the close.') },
          { lead: t('Seguir.', 'Follow.'), text: t('Los resultados muestran el porcentaje de cada película en vivo y el podio de esta semana y de la anterior.', "The results show each film's share live and the podium of this week and the last.") }
        ],
        capture: windowCapture(film, t('Cinema CEFI'))
      },
      {
        id: 'gates',
        name: t('03 · Las reglas', '03 · The rules'),
        title: t('Una semana de jueves a miércoles', 'A week from Thursday to Wednesday'),
        lead: t(
          'Las reglas de la votación viven en el código, no en la buena voluntad de nadie:',
          "The voting rules live in the code, not in anyone's goodwill:"
        ),
        cards: [
          { title: t('Abre el jueves, cierra el miércoles', 'Opens Thursday, closes Wednesday'), text: t('La votación abre a las 0 h del jueves y cierra a las 0 h del miércoles, el día de la función; ese día los votos quedan en pausa.', 'The vote opens at midnight on Thursday and closes at midnight on Wednesday, screening day; that day voting is paused.') },
          { title: t('Tres votos, uno por película', 'Three votes, one per film'), text: t('El servidor cuenta los votos de cada cuenta en la semana y rechaza el cuarto o un segundo voto a la misma película.', "The server counts each account's votes for the week and refuses a fourth, or a second vote for the same film.") },
          { title: t('El 2º y el 3º siguen', '2nd and 3rd stay on'), text: t('La más votada se proyecta; la segunda y la tercera pasan a la votación siguiente.', 'The most voted film is screened; the second and third move on to the next vote.') },
          { title: t('Semanas sin función', 'Weeks with no screening'), text: t('Una semana sin función cierra la cartelera y la web avisa que no hay votación.', 'A week with no screening closes the line-up, and the site says there is no vote.') }
        ]
      },
      {
        id: 'safety',
        name: t('04 · De Trello a la pantalla', '04 · From Trello to the screen'),
        title: t('El equipo cambia la cartelera, la web se actualiza sola', 'The team edits the line-up, the site updates itself'),
        lead: t(
          'Nadie toca el código para cambiar las candidatas:',
          'Nobody touches the code to change the candidates:'
        ),
        cuts: [
          { title: t('Lee el tablero', 'Reads the board'), text: t('Las tarjetas con la etiqueta Votación son las candidatas; la web vuelve a leer el tablero cada minuto.', 'The cards labelled Votación are the candidates; the site reads the board again every minute.') },
          { title: t('Prepara cada película', 'Prepares each film'), text: t('Saca el tráiler de YouTube de la descripción y guarda el póster una sola vez, en WebP.', 'It takes the YouTube trailer from the description and saves the poster once, as WebP.') },
          { title: t('Cuenta los votos', 'Counts the votes'), text: t('SQLite guarda cada voto con su semana, en hora argentina, y solo el identificador de Google del votante.', "SQLite keeps every vote with its week, in Argentine time, and only the voter's Google ID.") },
          { title: t('Publica', 'Publishes'), text: t('Porcentajes, podio y estadísticas de la semana, del mes y totales, en cada visita.', 'Shares, podium and stats for the week, the month and overall, on every visit.') }
        ]
      },
      {
        id: 'app',
        name: t('05 · Las pantallas', '05 · The screens'),
        title: t('Votar y mirar los números', 'Voting and watching the numbers'),
        screens: [
          { ...windowCapture(vote, t('Cinema CEFI')), title: t('Votar', 'Vote'), text: t('El tráiler, la sinopsis y el botón del voto en la misma pantalla.', 'The trailer, the synopsis and the vote button on the same screen.') },
          { ...windowCapture(stats, t('Cinema CEFI')), title: t('Estadísticas', 'Stats'), text: t('Votos y participantes de la semana, del mes y desde el primer día.', 'Votes and voters this week, this month and since day one.') }
        ]
      },
      // The Student Union's own 2022 posts. The copy never says these three films were voted: the card is later than all of them (S16).
      {
        id: 'billboard',
        name: t('06 · En cartelera', '06 · Now showing'),
        title: t('La cartelera de 2022', 'The 2022 line-up'),
        lead: t(
          'Cada función se anunciaba en las redes del Centro de Estudiantes; desde octubre, la película salía de la votación:',
          "Every screening was announced on the Student Union's social accounts; from October on, the film came out of the vote:"
        ),
        posters: [
          { ...shot('cine-flyer-broly.webp', t('Flyer de la función del miércoles 14/9 en la Sala CEFI: Dragon Ball Super: Broly', 'Flyer for the Wednesday 14 September screening in the CEFI room: Dragon Ball Super: Broly'), t('Dragon Ball Super: Broly')), when: t('14 sep. 2022 · función inaugural', '14 Sep 2022 · opening night') },
          { ...shot('cine-flyer-animatrix.webp', t('Flyer de la función del miércoles 28/9 en la Sala CEFI: The Animatrix', 'Flyer for the Wednesday 28 September screening in the CEFI room: The Animatrix'), t('The Animatrix')), when: t('28 sep. 2022', '28 Sep 2022') },
          { ...shot('cine-flyer-moonfall.webp', t('Flyer de la función del miércoles 5/10 en la Sala CEFI: Moonfall', 'Flyer for the Wednesday 5 October screening in the CEFI room: Moonfall'), t('Moonfall')), when: t('5 oct. 2022', '5 Oct 2022') }
        ],
        call: shot('cine-placa.webp', t('Placa de Cinema CEFI: «Elegí la película», con la dirección cinecefi.franjainfounlp.ar', 'Cinema CEFI card: “Pick the film”, with the address cinecefi.franjainfounlp.ar'), t('La placa que llevaba a la votación', 'The card that sent students to the vote'))
      },
      {
        id: 'stack',
        name: t('07 · Con qué está hecho', '07 · What it is built with'),
        title: t('Sin contraseñas ni panel de carga', 'No passwords, no admin panel'),
        chips: tech('Python', 'Flask', 'Jinja', 'SQLite', 'Google OAuth', 'Trello', 'Bootstrap'),
        body: t(
          'Una aplicación Flask con plantillas Jinja y Bootstrap. Google OAuth identifica a cada votante sin pedirle una contraseña, SQLite guarda los votos y Trello hace de cartelera: el equipo del Centro de Estudiantes cambia las candidatas desde el tablero que ya usaba.',
          'A Flask app with Jinja templates and Bootstrap. Google OAuth identifies each voter without asking for a password, SQLite keeps the votes and Trello serves as the line-up: the Student Union team changes the candidates from the board it already used.'
        )
      }
    ],
    contact: contactCall(project,
      t('¿Tu comunidad tiene que decidir algo cada semana?', 'Does your community have to decide something every week?'),
      t('Puedo construir una votación simple, con reglas claras y resultados a la vista de todos.', 'I can build a simple vote, with clear rules and results in plain sight.'))
  };
}

export const page = cinemaPage();
