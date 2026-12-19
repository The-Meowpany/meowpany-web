# meowpany-web

The public website of The Meowpany: a static, bilingual (Spanish and English) site built with Astro.

El sitio web público de The Meowpany: un sitio estático y bilingüe (español e inglés) hecho con Astro.

| | English | Español |
| --- | --- | --- |
| Overview · Descripción | [docs/en/overview.md](docs/en/overview.md) | [docs/es/overview.md](docs/es/overview.md) |
| Deployment · Publicación | [docs/en/deploy.md](docs/en/deploy.md) | [docs/es/deploy.md](docs/es/deploy.md) |
| Email aliases · Alias de correo | [docs/en/email.md](docs/en/email.md) | [docs/es/email.md](docs/es/email.md) |
| Integrations · Integraciones | [docs/en/integrations.md](docs/en/integrations.md) | [docs/es/integraciones.md](docs/es/integraciones.md) |
| Running it without help · Operar sin ayuda | [docs/en/operations.md](docs/en/operations.md) | [docs/es/operacion.md](docs/es/operacion.md) |
| Reply templates · Plantillas de respuesta | [docs/en/templates.md](docs/en/templates.md) | [docs/es/plantillas.md](docs/es/plantillas.md) |

```sh
npm ci --force && npm run dev   # http://localhost:4321
npm test && npm run build       # unit tests, then the static site in dist/
npm run new:post                # start a news post in both languages · empezar una novedad
npm run check:content           # check the news posts · revisar las novedades
npm run prospect -- sites.txt   # audit and rank prospects · auditar y ordenar prospectos
```
