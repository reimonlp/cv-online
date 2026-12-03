# Investigación y Razonamiento Profundo: Diseño Atractivo para tu CV y Portfolio (`reimon.dev` + `cv.pdf`)

**Objetivo:** Evaluar por qué la versión actual genera rechazo visual y fricción, y definir un diseño atractivo, creíble y rápido de escanear para **dos públicos simultáneos**:
1. **Empleadores / reclutadores / clientes** (decisión inicial en **6–10 segundos**; reciben el PDF en mano o abren el link).
2. **Otros desarrolladores / líderes técnicos** (inspección de **45–90 segundos** buscando criterio técnico real, arquitectura y código).

> [!NOTE]
> Este documento consolida las notas de investigación en `research_notes/Diseño atractivo de curriculum técnico/` y el análisis directo de tu repositorio actual ([`src/ui/render.mjs`](file:///home/reimon/.t3/projects/cv/src/ui/render.mjs), [`src/ui/styles.css`](file:///home/reimon/.t3/projects/cv/src/ui/styles.css), [`cv.html`](file:///home/reimon/.t3/projects/cv/cv.html) y [`docs/spec.md`](file:///home/reimon/.t3/projects/cv/docs/spec.md)). No se modificó ningún archivo del CV.

---

## 1. Diagnóstico honesto del estado actual

### Por qué `reimon.dev` "te quita las ganas de mirar"
1. **Fricción por diseño (el acordeón cerrado):** Los estudios de Nielsen Norman Group confirman que **79% de las personas escanea** la pantalla y solo 16% lee palabra por palabra. Al colapsar 8 secciones detrás de botones `+`/`−`, el visitante no ve absolutamente nada de tu experiencia ni de tus proyectos al entrar. Tiene que hacer 8 clics para saber quién sos. El costo de interacción gana y el visitante cierra la pestaña.
2. **Monospace en párrafos largos (`data-mono` mal usado):** `render.mjs` aplica `data-mono="true"` a todos los bullets de experiencia, proyectos, habilidades e idiomas. La fuente monoespaciada cansa la vista en oraciones largas y destruye la velocidad de lectura. Debe usarse para *micro-señales técnicas* (chips de stack, fechas, URLs), no para texto corrido.
3. **Jerarquía plana:** Experiencia laboral, un proyecto complejo de IoT + IA, el cargo de Presidente del Centro de Estudiantes y un curso de masajes comparten exactamente la misma apariencia: borde gris, título verde chico y pila de párrafos.
4. **Links descontextualizados:** En `featuredProjects`, los dos enlaces públicos (`tareas-hogar` y `mate-tinta-disparate`) se agregan sueltos al fondo de la sección, separados de la tarjeta/entrada del proyecto al que pertenecen (`Mate, Tinta y Disparate` ni siquiera está en `featuredProjects`, sino en `otherProjects`).
5. **Header `sticky` pesado en mobile + controles chicos:** Ocupa demasiado alto fijo arriba en pantallas de celular y los botones miden ~28 px (muy por debajo del mínimo táctil de 44–48 px).

### Por qué `cv.html` / `cv.pdf` (para imprimir y entregar en mano) se siente anticuado
1. **Estética de documento de texto plano (Times New Roman / serif centrado):** Transmite formato académico rígido del año 2000, no el perfil de alguien que construye PWAs offline-first, sistemas IoT con ESP32, pipelines BDD y despliegues en Docker.
2. **Muro de habilidades sin agrupar:** 29 tecnologías tiradas en una sola oración separada por comas (`Python, Node.js, ... prompt engineering`) obligan a leer palabra por palabra para saber qué sabés hacer.
3. **El mismo peso visual para todo:** En una primera lectura rápida en papel, logros de altísimo nivel técnico (contenerizar Ubuntu antiguo con Docker + bridge Java para impresora térmica; o arquitectura distribuida ESP32-C3 + Arch Linux ARM + Gemini) quedan enterrados entre párrafos largos y al mismo nivel visual que credenciales no-IT.

---

## 2. El activo oculto en tu trayectoria (qué debemos hacer brillar)

Tu contenido actual **ya es muy fuerte**, pero está mal empaquetado. Tenés una combinación poco común que atrae tanto a empleadores como a otros devs:

- **Ingeniería pragmática que resuelve problemas reales:** No son "to-do apps" de tutorial. Son sistemas funcionando en facultades de la UNLP (Fotocopiadora de Arquitectura, Turnero de Derecho, Curso Inicial 2022), herramientas open-source con base científica (`Neurohogar / Tareas Hogar`), infraestructura IoT física (`Germinator`), electrónica en KiCad/SPICE (`Controlador NAS`) y herramientas de ingeniería (`bdd-pipeline` en TS + Clojure).
- **Puente Hardware ↔ Software ↔ Linux ↔ IA:** Pocos perfiles combinan firmware C++ en ESP32, Arch Linux ARM en edge, React/SvelteKit, Docker y testing serio (BDD + Gherkin + mutation testing + Playwright).
- **Habilidades humanas reales:** 10+ años de atención al público y cocina bajo presión (Restobar Friends) + liderazgo institucional (Presidente del Centro de Estudiantes de Informática, UNLP). Para un empleador, eso significa que sabés escuchar a un cliente y responder bajo estrés, no solo picar código aislado.

**Conclusión estratégica:** El diseño tiene que lograr que esa historia se entienda **en 8 segundos sin hacer un solo clic**.

---

## 3. Cómo diseñar para los dos públicos al mismo tiempo

| Necesidad | Qué busca **Empleador / Reclutador** (6–10s) | Qué busca **Otro Desarrollador / Tech Lead** (45–90s) | Solución de diseño unificada |
| :--- | :--- | :--- | :--- |
| **Claridad inmediata** | Rol claro, ciudad, disponibilidad, contacto directo, resumen humano. | Stack real, qué tipo de sistemas construye, links a GitHub sin rodeos. | **Hero sin fricción**: Nombre + Rol + Subtítulo de especialización + 3–4 líneas de resumen + barra de acciones directa (Email, GitHub, Imprimir PDF A4, ES/EN). |
| **Escaneo rápido** | Títulos en negrita, fechas alineadas, viñetas cortas con impacto. | Chips de tecnologías por proyecto, enlaces directos al repo al lado del proyecto. | **Tarjetas con pirámide invertida**: Título + fecha/contexto → 1 línea de qué resuelve → 2 bullets concisos de ejecución/arquitectura → **chips de stack** + link del repo ahí mismo. |
| **Prueba de nivel** | Experiencia comprobable (UNLP, atención al público, proyectos entregados). | Decisiones técnicas reales (Docker+bridge, offline-first, mutation testing, KiCad/SPICE). | **Resaltar la decisión técnica** en cada bullet (ej. *qué restricción resolviste y cómo*) sin convertirlo en un ensayo. |
| **Skills evaluables** | Verificar en 3s si cumple los requisitos del puesto. | Entender perfil real (sin barras falsas de "80% Python"). | **Matriz de habilidades agrupadas por dominio** (Web & Frontend, Backend & Datos, Sistemas & Linux, Hardware & IoT, Calidad & IA) en pastillas limpias. |
| **Ruido cero** | Que el perfil principal no quede tapado por cursos no relacionados. | Que la web demuestre buen oficio de frontend/accesibilidad. | **Jerarquía de 2 niveles**: Proyectos destacados + Experiencia IT arriba con aire; Otros proyectos y Formación complementaria en bloque compacto subordinado al pie. |

---

## 4. Razonamiento de diseño visual y tipográfico

### A. Adiós clics obligatorios (Contenido 100% abierto por defecto)
- **Regla nueva:** *Todo el contenido del CV es visible desde el primer render sin interacción del usuario.*
- El scroll vertical con buena tipografía, aire y separadores claros permite escanear el perfil completo en menos de 10 segundos.
- Si en el futuro quisieras agregar notas de arquitectura extensas para devs, se pueden poner como un link al README o un `<details>` opcional puntual *dentro* de un proyecto, nunca ocultando la sección entera.

### B. Sistema tipográfico (Legibilidad + Identidad técnica)
- **Sans-serif para lectura humana:** `system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif` (sin fuentes externas, manteniendo carga instantánea y offline). Títulos con peso `700/800`, cuerpo `400` a `16px` (`1rem`), interlineado `1.55`, longitud máxima de línea `65ch–72ch`.
- **Monospace solo para datos técnicos y anclajes:** `ui-monospace, SFMono-Regular, Menlo, Consolas, monospace` exclusivamente para fechas/períodos, etiquetas de contexto, chips de tecnologías y URLs.
- **Alineación izquierda estricta** en pantalla y en papel (nunca bloques largos centrados ni justificados; mantiene el anclaje del ojo en patrón F).

### C. Paleta y capas (Salir del "terminal plano")
En lugar de fondo negro plano + texto + una línea gris:
- **En pantalla (Dark editorial de alto contraste WCAG AAA):**
  - Base: `#0b0f14` (sin `#000` puro para evitar halación).
  - Superficie de tarjetas/bloques: `#121821` con borde sutil `#232d3b` (da sensación de orden y estructura sin ruido).
  - Texto primario: `#e8eef5` (contraste > 13:1).
  - Texto secundario (fechas, subtítulos, contexto): `#9aa7b8` (contraste > 6.5:1, cómodo de leer).
  - Acento principal (`#3ddc97` verde menta) y secundario (`#56d4dd` cian): usados **con moderación quirúrgica** (indicadores de sección, hover en links, foco visible, sutil tag activo), nunca pintando bloques gigantes.
- **Extra recomendado en pantalla:** Toggle discreto **Oscuro / Claro** (o respetar `prefers-color-scheme`) además de ES/EN, porque muchos empleadores de RR.HH. leen mejor en tema claro.
- **En papel / PDF (`@media print` A4):**
  - Fondo `#ffffff`, texto `#111827`, texto secundario `#4b5563`, bordes `#d1d5db`, acento sobrio azul-pizarra o gris grafito (`#1f2937` / `#0f766e` oscuro que imprima nítido incluso en impresora blanco y negro!).
  - Cero botones en papel (`Imprimir`, `ES/EN`, `Tema` ocultos).

### D. Ergonomía y Navegación
- **Sin header `sticky` gigante:** En su lugar, una barra superior muy fina (o integrada arriba del Hero) con los controles (`ES / EN`, `Imprimir / Guardar PDF`) de **44–48px** de alto mínimo táctil, y debajo un **Hero limpio** que scrollea con el contenido.
- **Navegación rápida opcional (Anchor Pills):** En la parte superior (justo debajo del Hero), 4–5 pastillas limpias (`Experiencia`, `Proyectos`, `Habilidades`, `Educación`) para saltar rápido si alguien quiere ir directo a un bloque, sin esconder nada.

---

## 5. Estrategia específica para "PDF e imprimir y presentar en mano" (`cv.html` / `cv.pdf`)

Acá hay una tensión real que conviene resolver de raíz:
- Hoy tenés **dos fuentes de verdad** separadas: `cv.html` (serif clásico, con tu teléfono `221 303-9396`, todo en español) y `src/` (`reimon.dev`, sin teléfono por privacidad pública en internet, bilingüe ES/EN).
- Para **entregar en mano** a un empleador local, el PDF impreso **necesita**:
  1. **Teléfono visible** (en mano la gente llama o manda WhatsApp).
  2. **Estética moderna, limpia y compacta** (dejar atrás el Times New Roman plano).
  3. **Extensión controlada:** Idealmente **2 páginas A4 perfectamente balanceadas** (sin huérfanas ni cortes de tarjeta a mitad de página) o una **versión ejecutiva de 1 página A4** según a dónde lo entregues.
  4. **Puente físico → digital (Código QR):** Un pequeño QR en el encabezado del PDF impreso que apunte a `https://reimon.dev` permite que quien recibe la hoja en mano escanee con el celular y vea tus repositorios de GitHub y código en 2 segundos.

---

## 6. Propuestas concretas para decidir juntos

Antes de tocar una sola línea de código o cambiar `docs/spec.md`, te propongo elegir el enfoque que mejor calza con lo que imaginás:

### Opción A — **"Sistema Unificado Web + Print A4"** (Recomendada)
- Rediseñamos `reimon.dev` con estética **Editorial Técnico Escaneable**: todo abierto sin clics, Hero con posicionamiento claro, Experiencia y Proyectos destacados en tarjetas con chips de tecnologías y links integrados, Skills en matriz categorizada, Otros proyectos y Formación en grilla compacta abajo.
- El mismo sitio tiene un botón **"Descargar / Imprimir PDF A4"** (`@media print` impecable en blanco y negro/grafito).
- Actualizamos también `cv.html` / `cv.pdf` para que comparta exactamente este nuevo diseño moderno para imprimir y entregar en mano (incluyendo teléfono y opcionalmente QR a `reimon.dev`).

### Opción B — **"Bento / Showcase de Ingeniería"** (Más visual para devs)
- Además de sacar el acordeón, el encabezado de `reimon.dev` incorpora una grilla **Bento** compacta de 3–4 bloques de señal rápida arriba de todo (ej. *Perfil & Foco*, *Stack principal*, *Open Source / Neurohogar*, *Contacto & PDF*) antes de bajar a las tarjetas de proyectos y timeline de experiencia.
- Visualmente llama más la atención de otros desarrolladores, mientras la versión impresa A4 mantiene el formato editorial sobrio de 2 columnas o 1 columna estructurada.

### Opción C — **"Doble Versión Especializada"**
- `reimon.dev`: portfolio técnico enfocado 100% en software/IoT/sistemas (dejando lo gastronómico/masajes resumido como contexto mínimo al pie).
- `cv-en-mano.pdf`: versión impresa A4 de **1 sola hoja** pensada para entregar en mano en cualquier ámbito (IT, soporte técnico o comercios/instituciones en La Plata), con máxima densidad visual limpia.

---

## 7. Cuatro decisiones puntuales para confirmar antes de implementar

1. **¿Qué opción de diseño preferís (A, B o C)?**
2. **¿Cómo querés que figure tu rol principal en el encabezado?**
   - Mantener solo `Asesor Informático`, o enriquecerlo con subtítulo de foco (ej. `Asesor Informático · Desarrollo Web, Sistemas Linux & IoT`).
3. **¿Qué hacemos en el CV técnico con la formación no-IT (`Masajista profesional`, `Chef profesional`)?**
   - Dejarla en un bloque compacto al final, o moverla solo a un CV general y dejar el perfil web/IT más enfocado.
4. **En el PDF para entregar en mano:**
   - ¿Preferís **1 hoja A4** (recortando detalles secundarios para que entre todo en una cara) o **2 hojas A4** (completo, con buen aire y fácil de leer)?
   - ¿Querés incluir un **QR a `https://reimon.dev`** en la versión impresa?
