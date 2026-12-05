# 02 — Patrones de portafolio y el costo real del contenido oculto

## 1. Por qué el acordeón arruinó la experiencia del prototipo actual

Los estudios de usabilidad de **Nielsen Norman Group (NN/g)** (*Accordions on Desktop*, *Accordions Are Not Always the Answer for Complex Content on Desktops*, *Accordions on Mobile*) documentan exactamente lo que percibiste al abrir la página por primera vez:

- **El 79% de los usuarios escanea, solo el 16% lee palabra por palabra.** El usuario quiere deslizar la vista (scroll vertical) y absorber estructura en segundos.
- **Costo de interacción (Interaction Cost):** Obligar al visitante a leer 8 encabezados, decidir cuáles valen la pena y hacer 8 clics para poder ver el contenido genera **fricción acumulativa**. Frente a un portafolio de un desconocido, el visitante simplemente abandona.
- **Pérdida de visibilidad y comparación:** El contenido colapsado recibe drásticamente menos atención y rompe la posibilidad de comparar secciones entre sí (ej. cruzar *Experiencia* con *Proyectos* y *Habilidades* de un vistazo).
- **El scroll vence al clic en contenido relacionado:** En páginas de portafolio/CV donde todas las secciones responden a una misma pregunta (*"¿qué sabe hacer esta persona y qué construyó?"*), el scroll continuo con buena jerarquía visual supera siempre al colapso por secciones.

## 2. Cuándo sí tiene sentido la divulgación progresiva (Progressive Disclosure)

La regla de Jakob Nielsen es clara: **mostrar de frente todo lo que el usuario necesita con frecuencia; diferir solo detalles secundarios o de nicho**.

Aplicado a un CV técnico:
- **Siempre visible sin clics:** Identidad y rol, propuesta de valor breve, contacto/links, experiencia principal, proyectos destacados (resumen + stack + resultado + link), educación y habilidades agrupadas.
- **Opcionalmente colapsable (con `<details>` o expansión opt-in, nunca todo cerrado):** Únicamente detalles profundos que solo un par técnico curioso querría abrir (ej. notas de arquitectura extra, o historial secundario/complementario si hace la página demasiado larga), o directamente mantener todo visible con jerarquía visual donde lo secundario ocupa menos peso visual (compacto y en grilla).

## 3. Patrones que funcionan para portafolios y CVs técnicos

1. **Pirámide invertida por tarjeta/entrada:**
   - **Línea 1:** Qué es + contexto/fecha (ej. `Germinator — Sistema IoT de germinación (prototipo inicial de 27 celdas; luego, macetas húmedas con film)` · `2026`).
   - **Línea 2 (gancho):** Qué problema resuelve o cuál fue el impacto en 1–2 líneas claras.
   - **Línea 3:** Detalle técnico clave (decisiones/arquitectura) + **chips de tecnologías** (`ESP32-C3`, `C++`, `Arch Linux ARM`, `Gemini`).
   - **Línea 4 (si aplica):** Link directo al repositorio público o demo.
2. **Habilidades en matriz categorizada (no párrafo plano ni barras de %):**
   - Agrupar por dominio (*Lenguajes*, *Frontend & Web*, *Backend & Datos*, *Infraestructura & Linux*, *Hardware & IoT*, *Calidad & IA*) permite tanto a RR.HH. validar requisitos en 3 segundos como a un dev entender tu perfil real (ej. ver `Arch Linux` + `Docker` + `ESP32` + `BDD/Mutation testing` juntos cuenta una historia potente).
3. **Destacar 3 proyectos estrella en formato enriquecido + proyectos secundarios compactos:**
   - En lugar de tratar igual un proyecto de 2 meses con arquitectura distribuida y hardware real que una app puntual o una formación complementaria, se usa **peso visual diferenciado** (tarjetas destacadas con chips vs. lista compacta de 1–2 líneas para "Otros proyectos").
4. **Acceso directo a Imprimir / Guardar PDF A4:**
   - Botón discreto en pantalla (`Imprimir / PDF A4`) que dispara `window.print()` aprovechando una hoja de estilos `@media print` impecable, unificando el CV web y el CV para entregar en mano.
