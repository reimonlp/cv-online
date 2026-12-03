# 03 — UX, Tipografía, Contraste, Ergonomía e Impresión A4

## 1. Diagnóstico del CSS actual (`src/ui/styles.css` + `cv.html`)

- `src/ui/styles.css` tiene 31 líneas: un header `sticky` que ocupa mucho alto en pantallas chicas (nombre + rol + ciudad + contacto + botón todo apilado), `section` genéricas separadas por una línea horizontal, todos los bullets y metadatos forzados a `data-mono` (la fuente monoespaciada en párrafos largos cansa la vista y empeora el escaneo), sin tokens de superficie/elevación (`--surface`), sin chips, sin escala modular, y botones de ~28px (por debajo de 48px táctil).
- `cv.html` usa `Times New Roman` / serif clásico centrado arriba y texto corrido sin chips ni separación visual entre logros y metadatos, lo cual hace que a simple vista parezca un documento plano de texto académico más que el CV de alguien que diseña soluciones modernas de software y hardware.

## 2. Principios de Diseño Visual y Ergonomía (Web + Iris WCAG AAA)

1. **Ritmo modular (base 4px / 8px) y medida de lectura:**
   - Contenedor principal de `60ch–72ch` (~`54rem` a `60rem` si hay layout de 2 columnas en desktop, o `48rem` en columna única cómoda) para evitar líneas eternas en monitores anchos.
   - Espaciados consistentes (`4px`, `8px`, `12px`, `16px`, `24px`, `32px`, `48px`).
   - Texto alineado a la izquierda en todo el cuerpo (nunca justificado ni centrado en bloques de lectura) para sostener el anclaje visual en F.
2. **Tipografía con propósito (Sans + Mono bien calibrados):**
   - **Sans-serif para lectura:** Título principal, subtítulos, resúmenes y bullets de experiencia/proyectos en sans-serif limpia (`system-ui`, `-apple-system`, `Segoe UI`, `sans-serif`) con `line-height` ~`1.5–1.55` en pantalla.
   - **Monospace solo para micro-datos técnicos (señal, no ruido):** Fechas (`2022 – 2024`), etiquetas de rol/contexto, chips de stack (`SvelteKit`, `ESP32-C3`, `Docker`), URLs y comandos/métricas cortas. Usar monospace en párrafos completos destruye la velocidad de lectura.
3. **Dark Mode legible (evitar efecto terminal plano y halación):**
   - No usar `#000000` puro ni verde neón saturado sobre texto largo.
   - Usar capas de profundidad: fondo base (`#0b0f14` o `#0d1117`), tarjetas/superficies elevadas (`#131922` / `#161b22`), borde sutil (`rgba(255,255,255,0.08)` o `#26303d`), texto primario off-white (`#e6edf3`, contraste > 12:1), texto secundario silenciado (`#9da7b3`, contraste > 6:1 — superando 4.5:1 mínimo).
   - Acentos (`--accent` verde menta desaturado / `--accent-2` cian suave) reservados para identificadores de sección, estados activos, links y bordes sutiles de tags — nunca para bloques enormes de texto.
   - Opcionalmente considerar toggle de tema (oscuro/claro) o respetar `prefers-color-scheme`, manteniendo la identidad visual técnica.
4. **Header limpio no invasivo:**
   - No dejar un header `sticky` gigante tapando el 25% de la pantalla en mobile. O bien un header editorial amplio arriba (Hero) que hace scroll con la página + barra superior mínima/compacta (o sin sticky en mobile), dejando el protagonismo al contenido.
5. **Targets táctiles y accesibilidad:**
   - Controles interactivos (toggle de idioma, botón de imprimir/PDF, links de proyectos) con área táctil mínima de `44–48px` de alto, `:focus-visible` nítido de alto contraste y soporte `prefers-reduced-motion`.

## 3. Dualidad Web ↔ Papel A4 (Presentar en mano)

- **Regla de oro:** Un mismo sistema de diseño puede vivir en pantalla (dark, interactivo, bilingüe, con links clicables) y al imprimir / exportar a PDF A4 convertirse automáticamente en una pieza editorial limpia, fondo blanco `#ffffff`, texto `#111111`, sin botones, con tipografía de `10pt–10.5pt` e interlineado `1.35`.
- **Para entregar en mano (A4):**
  - El ojo de un empleador argentino/local que recibe el CV en mano busca en los primeros 5 segundos: **Nombre y título claro arriba a la izquierda o centrado limpio, datos de contacto (incluyendo teléfono si es para entrega en mano, o web/email), resumen corto de 3 líneas, Experiencia + Proyectos destacados en la cara 1**, y el resto ordenado en la cara 2 (o todo en 2 páginas A4 balanceadas sin cortes feos usando `break-inside: avoid` y `break-after: avoid`).
  - **Importante sobre privacidad web vs. papel en mano:** El proyecto hoy oculta el teléfono en `reimon.dev` (`FORBIDDEN_TEXT` en `src/core/rules.mjs`) pero lo incluye en `cv.html`/`cv.pdf`. Esa separación es muy inteligente y debe tenerse en cuenta si se unifica o si `cv.html` evoluciona en paralelo con la web.
