# Cloudflare rules of reimon.dev

GitHub Pages has no redirects, so the CDN makes them: **Rules → Redirect Rules**, in this order: the first one that matches
wins. The site works without rules 2 to 4, only slower: GitHub Pages adds the final slash itself, through an `http://`
address, and small pages in `dist/` choose the language with a script (`src/ui/entrance.mjs`).

`<paths>` is this list, and it must never hold an address under `/es/` or `/en/`, or the site redirects to itself forever:

```
{"/" "/bdd-pipeline" "/bdd-pipeline/" "/germinator" "/germinator/" "/tareas-hogar" "/tareas-hogar/" "/turnero" "/turnero/" "/reibot" "/reibot/" "/curso-inicial" "/curso-inicial/" "/cinema" "/cinema/" "/pyzza" "/pyzza/" "/centro-estudiantes" "/centro-estudiantes/" "/menu" "/menu/" "/disparate" "/disparate/"}
```

| # | Name | When (custom filter expression) | URL (dynamic) | Status |
| --- | --- | --- | --- | --- |
| 1 | www | `(http.host eq "www.reimon.dev")` | `concat("https://reimon.dev", http.request.uri.path)` | 301 |
| 2 | Slash | `(http.host eq "reimon.dev" and not ends_with(http.request.uri.path, "/") and not http.request.uri.path contains "." and not starts_with(http.request.uri.path, "/cdn-cgi/"))` | `concat("https://reimon.dev", http.request.uri.path, "/")` | 301 |
| 3 | English | `(http.host eq "reimon.dev" and http.request.uri.path in <paths> and http.cookie contains "cv-language=en")` | `concat("https://reimon.dev/en", http.request.uri.path)` | 302 |
| 4 | Spanish | `(http.host eq "reimon.dev" and http.request.uri.path in <paths> and not http.cookie contains "cv-language=en")` | `concat("https://reimon.dev/es", http.request.uri.path)` | 302 |

"Preserve query string" is on in the four. Rules 3 and 4 are 302 because the answer depends on the reader: a browser
keeps a 301 and would ignore a later change of language. Publish the site before turning them on.

Rule 2 leaves out every path with a dot, which is how it tells a file (`/cv.pdf`) from a page: no page address may hold one.
A saved change can take a minute to reach every server, so a check right after it may see both answers.
