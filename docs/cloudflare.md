# Cloudflare rules of reimon.dev

GitHub Pages has no redirects, so the CDN makes them: **Rules → Redirect Rules**, in this order. The site works without
rules 2 and 3 (small pages in `dist/` do the same with a script, `src/ui/entrance.mjs`), only slower.

`<paths>` is this list, and it must never hold an address under `/es/` or `/en/`, or the site redirects to itself forever:

```
{"/" "/bdd-pipeline" "/bdd-pipeline/" "/germinator" "/germinator/" "/tareas-hogar" "/tareas-hogar/" "/turnero" "/turnero/" "/reibot" "/reibot/" "/curso-inicial" "/curso-inicial/" "/cinema" "/cinema/" "/pyzza" "/pyzza/" "/centro-estudiantes" "/centro-estudiantes/" "/menu" "/menu/" "/disparate" "/disparate/"}
```

| # | Name | When (custom filter expression) | URL (dynamic) | Status |
| --- | --- | --- | --- | --- |
| 1 | www | `(http.host eq "www.reimon.dev")` | `concat("https://reimon.dev", http.request.uri.path)` | 301 |
| 2 | English | `(http.host eq "reimon.dev" and http.request.uri.path in <paths> and http.cookie contains "cv-language=en")` | `concat("https://reimon.dev/en", http.request.uri.path)` | 302 |
| 3 | Spanish | `(http.host eq "reimon.dev" and http.request.uri.path in <paths> and not http.cookie contains "cv-language=en")` | `concat("https://reimon.dev/es", http.request.uri.path)` | 302 |

"Preserve query string" is on in the three. Rules 2 and 3 are 302 because the answer depends on the reader: a browser
keeps a 301 and would ignore a later change of language. Publish the site before turning them on.
