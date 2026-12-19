# Operar la web sin ayuda

Este manual reúne todo lo que hace falta para mantener la web y atender pedidos sin depender de nadie
externo ni de una IA. Cada tarea tiene un camino desde la web de GitHub, sin instalar nada, y otro desde la
terminal para quien prefiera trabajar en su computadora.

## Lo que pasa solo

| Qué | Cuándo | Dónde se ve |
| --- | --- | --- |
| Publicar el sitio | Con cada merge a `master` y todos los días a las 03:00 de Uruguay | Actions → `pages` |
| Revisar cada cambio: contenido, pruebas, compilación, pruebas de punta a punta, Lighthouse | En cada pull request | La pestaña *Checks* del PR |
| Armar el PR de una novedad a partir del formulario | Al crear o editar el issue | Comentario en el issue con el enlace al PR |
| Dibujar las imágenes para compartir que falten | En cada PR que toca `src/content/` | Un commit de `github-actions[bot]` en el PR |
| Actualizar dependencias menores | Dependabot abre el PR los lunes; se hace merge solo si todo pasa | PR cerrados por `github-actions[bot]` |
| Chequeo del sitio en vivo: páginas, enlaces, vulnerabilidades | Los lunes a las 09:00 de Uruguay | Un issue con la etiqueta `salud`, solo si algo falla |
| Recibir formularios, confirmar al cliente, agenda y boletín | Siempre | Correo de la empresa y la planilla «Meowpany web» ([integraciones.md](integraciones.md)) |
| Publicar opiniones de clientes aprobadas | En la publicación diaria | Inicio y Presupuestos |

## Publicar una novedad

### Desde GitHub, sin instalar nada

1. En el repositorio, *Issues → New issue → Nueva novedad / New post*.
2. Complete los dos idiomas. En el texto puede usar `**negrita**`, listas con `-`, subtítulos con `##` y
   enlaces como `[agendar una llamada](/agendar/)`. Los enlaces a la propia web van sin dominio.
3. Guarde. En unos cinco minutos aparece un comentario con el enlace al pull request, que ya incluye los
   dos archivos, la imagen para compartir y el resultado de la revisión.
4. Abra el PR, mire *Files changed* y, si está bien, *Merge pull request*. La novedad se publica en unos
   tres minutos.

Si algo falta o no pasa la revisión, el issue recibe un comentario con lo que hay que corregir. Edite el
issue y el PR se rehace solo.

### Desde la terminal

```sh
npm run new:post          # pregunta tema, títulos y resúmenes; crea los dos archivos
# escriba el texto en src/content/news/es/<nombre>.md y src/content/news/en/<nombre>.md
npm run check:content     # revisa los dos idiomas, el formato y los largos
```

Después, cree una rama, haga commit y abra el PR. La imagen para compartir la agrega el workflow
`og-images` al PR; si quiere verla antes, corra `npm run dev` y, en otra terminal, `npm run og:missing`.

### Corregir una novedad publicada

Abra el archivo en GitHub (`src/content/news/es/...`), pulse el lápiz, corrija y elija *Create a new branch
for this commit and start a pull request*. Corrija también la versión en inglés en el mismo PR.

### Reglas del contenido

`npm run check:content` las aplica en cada PR:

- Cada novedad existe en español y en inglés, con el mismo nombre de archivo.
- La fecha es `AAAA-MM-DD`. Una fecha futura publica la novedad igual, pero la ordena primero.
- El tema es `launch`, `method`, `company`, `guide` u `opinion`. El ícono es un nombre de
  [lucide.dev/icons](https://lucide.dev/icons).
- Los subtítulos van con `##`: el título de la página ya es el principal.
- Si el título pasa de 60 caracteres o el resumen de 160, Google los corta: agregue `seoTitle` o
  `seoDescription` más cortos (es un aviso, no impide publicar).

## Cambiar textos, datos y precios

| Qué quiere cambiar | Archivo |
| --- | --- |
| Correo, WhatsApp, LinkedIn, año de fundación | `src/content/site.ts` → `site` |
| Horario de llamadas, feriados y vacaciones | `src/content/site.ts` → `availability` (y `HOURS` en `integrations/google/Code.js`) |
| Servicios, proceso, garantías, preguntas frecuentes, cifras | `src/content/pages.ts` |
| Condiciones de lanzamiento y planes de soporte | `src/content/pricing.ts` |
| Rubros | `src/content/industries.ts` |
| Casos | `src/content/cases/` (un archivo por caso; las capturas van en `public/cases/`) |
| Charlas y talleres | `src/content/events.ts` |
| Textos de menús y botones | `src/shared/i18n.ts` |
| Títulos y descripciones para buscadores | `src/shared/seo.ts` |

Para editar desde GitHub: abra el archivo, pulse el lápiz, cambie solo el texto entre comillas y abra un
PR como en «Corregir una novedad publicada». Cada texto aparece dos veces, `es:` y `en:`: cambie los dos.
Si el PR queda en rojo, la sección [Si algo falla](#si-algo-falla) explica cómo leer el error.

## Atender pedidos

Cuando alguien completa un formulario:

1. Llega un correo al alias del tipo de pedido (`themeowpany+cotizaciones@gmail.com`, `+primeraversion`,
   `+estimaciones`, `+auditorias`, `+llamadas`, `+socios`...) y una fila nueva en la pestaña **Pedidos** de
   la planilla, con `status` en `new`.
2. Si es una cotización, una primera versión, una estimación o una llamada, el cliente ya recibió solo un
   correo con su página privada de seguimiento (`/seguimiento/`) y una fila en la pestaña **Proyectos**.
3. Usted responde en menos de un día hábil con la plantilla que corresponda de [plantillas.md](plantillas.md),
   y anota en **Pedidos** el `status` (`contactado`, `propuesta`, `ganado`, `perdido`) y el `next step`.
4. A medida que avanza, cambie la columna `step` de **Proyectos**: el cliente lo ve en su página. En
   `note` puede dejarle un mensaje corto y en `preview` el enlace a la primera versión.

### Armar una propuesta

1. Abra `/estimar/` en la web, cargue las funciones del sistema y las características generales.
2. Revise horas, plazo y precio. *Copiar enlace* guarda la estimación entera en la dirección.
3. Pegue ese enlace en la plantilla «Propuesta» de [plantillas.md](plantillas.md). El cliente abre la misma
   propuesta, la puede imprimir y agendar la llamada desde ahí.

El método está explicado en la novedad «Cómo estimamos un proyecto: los puntos de función». La calibración
vive en `src/domain/estimator.ts`; si cambia, cambia también para la web.

## Buscar clientes potenciales

1. Arme un archivo de texto con un negocio por línea: `Nombre, sitio`. Por ejemplo, los resultados de
   Google Maps de un rubro y una ciudad que tengan sitio web.
2. Corra:

   ```sh
   PAGESPEED_KEY=su-clave npm run prospect -- sitios.txt            # en español
   PAGESPEED_KEY=su-clave npm run prospect -- sitios.txt --lang en  # en inglés
   ```

3. Abra el CSV (`prospectos-AAAA-MM-DD.csv`) en Google Sheets. Viene ordenado por **Oportunidad**: cuánto
   mejoraría el negocio con un sitio nuevo, con el rendimiento y el SEO pesando el doble.
4. Cada fila trae el problema principal, el enlace al informe gratuito ya cargado con ese sitio y un
   **Mensaje sugerido** armado con esos datos. Léalo, ajústelo si hace falta y envíelo uno por uno por el
   canal público del negocio (correo de contacto o WhatsApp comercial). No haga envíos masivos: además de
   funcionar peor, la ley de protección de datos (18.331) y las reglas de las plataformas los penalizan.
5. Anote cada contacto en la pestaña **Pedidos** con `kind` `prospecto`, así el seguimiento queda junto
   al resto.

La clave de PageSpeed es gratuita: en Google Cloud Console active «PageSpeed Insights API» y cree una
clave de API ([integraciones.md](integraciones.md#pagespeed-insights)). Para la terminal no la restrinja
por dominio; cree una aparte para la web. Cada auditoría tarda entre 15 y 40 segundos.

## Publicar y deshacer

- **Publicar:** el merge a `master` publica. Para publicar sin cambios (por ejemplo, para que salga ya una
  opinión aprobada), *Actions → pages → Run workflow*.
- **Deshacer:** abra el PR que causó el problema y pulse *Revert*. Eso abre un PR que deja todo como antes;
  al hacer merge, se publica la versión anterior.
- **Ver qué está publicado:** *Actions → pages*, la última ejecución verde.

## Dependencias

Dependabot abre PR los lunes. Las actualizaciones menores y de parche se prueban y se mezclan solas. Las
mayores (por ejemplo, TypeScript 6 → 7) quedan abiertas:

1. Mire si los checks del PR están en verde.
2. En verde: lea las notas de la versión enlazadas en el PR y haga merge.
3. En rojo y sin tiempo para arreglarlo: cierre el PR con el comentario `@dependabot ignore this major version`.
   Vuelva a probar en unos meses.

## Si algo falla

### Un pull request queda en rojo

Abra *Checks*, elija el que falló y lea la primera línea marcada como error.

| Check | Mensaje típico | Qué hacer |
| --- | --- | --- |
| `ci` → `check:content` | `No English version`, `Missing "summary"`, `Icon "x" doesn't exist` | Corregir lo que dice, en el archivo que nombra |
| `ci` → `npm test` | `AssertionError` con `expected` y `actual` | Un cambio rompió una regla de negocio: comparar los dos valores |
| `ci` → `npm run build` | Línea y archivo con el error | Suele ser una comilla o coma de más en un archivo `.ts` |
| `e2e` | Nombre de la prueba y captura adjunta | Una página no se ve o no responde como antes |
| `lighthouse` | Puntaje por debajo del mínimo | Abrir el informe enlazado; suelen ser imágenes pesadas o textos sin contraste |

### Aparece un issue `salud`

- **Una página no responde 200:** mirar [githubstatus.com](https://www.githubstatus.com) y *Settings →
  Pages*. Si el dominio dejó de apuntar, revisar el DNS ([deploy.md](deploy.md)).
- **Enlaces rotos:** corregir o quitar el enlace en el archivo que corresponda. Si es un sitio externo caído
  por un rato, el issue se cierra solo el lunes siguiente.
- **Vulnerabilidades:** en una rama, `npm audit fix` y abrir un PR.

### Los formularios no llegan

En la planilla, *Extensiones → Apps Script → Ejecuciones* muestra cada pedido y sus errores. La cuenta
gratuita de Google envía 100 correos por día. Si el script falla, los formularios abren el correo del
visitante, así que ningún pedido se pierde.

## Configuración que se hace una sola vez

1. *Settings → Actions → General → Workflow permissions*: **Read and write permissions** y **Allow GitHub
   Actions to create and approve pull requests**. Sin eso, el formulario de novedades, las imágenes y las
   actualizaciones automáticas no pueden escribir en el repositorio.
2. Si quiere el chequeo con otro dominio, la variable de repositorio `SITE_URL` (*Settings → Secrets and
   variables → Actions → Variables*).
3. La clave de PageSpeed en `services.pagespeedKey` de `src/content/site.ts`, para que la auditoría
   gratuita de la web funcione siempre (hoy está vacía y Google suele negar la consulta).
