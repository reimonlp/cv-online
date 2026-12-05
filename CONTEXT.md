# CV Portfolio Context

Glossary for Ramón Ligorria's online CV and portfolio. It fixes the vocabulary used across the specification, the design and the code so that "one part of the page at a time" has a single meaning.

## Content

**CV**:
The verified set of career facts about the person. _Avoid_: résumé, curriculum

**CV file**:
The printable A4 document handed out in person and distributed unchanged by the site. _Avoid_: PDF, print output

**Portfolio**:
The online presentation of the CV facts, in which no section is ever collapsed. _Avoid_: page, site, web

**Toggle**:
A control that switches the whole presentation between two languages or two screen themes. _Avoid_: button, switch, pill

**Public link**:
A URL reachable without authentication that may be rendered as an anchor. _Avoid_: external link, repo link

## Navigation

**SPA**:
The single HTML document in which all content is presented without a page reload. _Avoid_: app, router, client-side routing

**Scene**:
A logical group of sections that presents one topic. _Avoid_: section, screen, slide, step

**Panel**:
One resting position that occupies the viewport and is shown alone. _Avoid_: scene, page, slide, frame

**Sub-panel**:
An additional panel created when a scene's content does not fit in one viewport. _Avoid_: nested scroll, overflow panel, continuation

**Resting offset**:
The scroll position at which snapping comes to rest. _Avoid_: scrollTop, offset, index

**Active panel**:
The panel currently at the resting offset. _Avoid_: current scene, visible section

## State

**Deterministic resting state**:
The guarantee that the same offset, hash, language and theme always produce the same panel, DOM structure and positions. _Avoid_: idempotent, idempotency, stateless

**Slide index**:
The position of the automatic capture carousel, driven by elapsed time rather than by scroll position. _Avoid_: carousel state, frame
