# Integraciones

El sitio es estático (GitHub Pages): todo lo que necesita un servicio externo funciona desde el navegador
con claves públicas, que cada servicio ata al dominio. Los valores van en `src/content/site.ts`. Mientras un valor
está vacío, el sitio sigue funcionando: los formularios abren el correo del visitante y los bloques que
dependen de ese servicio no se muestran.

| Valor en `src/content/site.ts` | Servicio | Qué habilita |
| --- | --- | --- |
| `services.backend` | Google Apps Script | Formularios, agenda, boletín y planilla, gratis y en una sola cuenta |
| `services.analytics` | Cloudflare Web Analytics | Visitas, sin cookies |
| `services.googleVerification` | Google Search Console | Verificación del sitio |
| `services.web3formsKey` | [Web3Forms](https://web3forms.com) | Los formularios llegan a la bandeja sin abrir el correo del visitante |
| `services.bookingUrl` | [Cal.com](https://cal.com) | La página Agendar muestra el calendario real en lugar de la agenda propia |
| `services.pagespeedKey` | Google PageSpeed Insights | La auditoría gratis mide el sitio del visitante sin errores de cuota |
| `services.newsletter` | [Buttondown](https://buttondown.com) | Suscripciones a novedades y correos de bienvenida automáticos |
| `services.leadLog` | Google Apps Script | Cada pedido se copia a una planilla de seguimiento |
| `site.googleReviews` | Perfil de Google Business | Bloque de reseñas en Casos, con enlace al perfil |

## Google Apps Script (recomendado: todo gratis y en una sola cuenta)

Un script en la cuenta de Google de la empresa recibe los formularios, avisa por correo, llena la planilla,
reserva las llamadas en el calendario (con enlace de Meet) y lleva el boletín con doble confirmación. El código
está en `integrations/google/Code.js` y sus pruebas en `src/services/backend.test.ts`.

1. Con la cuenta `themeowpany@gmail.com`, cree una planilla de Google llamada «Meowpany web».
2. *Extensiones → Apps Script*: borre lo que haya y pegue el contenido de `integrations/google/Code.js`.
3. En *Configuración del proyecto*, muestre el manifiesto y pegue `integrations/google/appsscript.json`: agrega el
   calendario y pide solo los permisos necesarios (esa planilla, enviar correos y el calendario).
4. *Implementar → Nueva implementación → Aplicación web*: ejecutar como «Yo», acceso «Cualquier usuario».
   Autorice los permisos que pide.
5. Pegue la URL que termina en `/exec` en `services.backend`.

Para enviar un boletín, complete la pestaña «Envío» de la planilla (asunto en B1, texto en B2) y use su menú
*The Meowpany*. La cuenta gratuita permite 100 correos por día. Al cambiar el script, use
*Administrar implementaciones → Editar → Nueva versión*, para conservar la URL. Si cambia `availability` en
`src/content/site.ts`, cambie también `HOURS` en el script.

Las opiniones que los clientes dejan en `/seguimiento/` quedan en la pestaña «Opiniones». El sitio publica en
Inicio y Presupuestos las que tienen 4 o 5 estrellas, un texto escrito y «sí» en *may publish*; las demás no
salen nunca de la planilla. La lista se lee del mismo script al construir el sitio, así que una opinión nueva
aparece en la próxima publicación (o al correr el flujo «pages» a mano en GitHub).

## Medición sin cookies

En Cloudflare, *Analytics & Logs → Web Analytics → Add a site* con el dominio. Copie el token del fragmento en
`services.analytics`. No usa cookies ni identifica visitantes, y no se carga en las páginas de participantes.

## Google Search Console

1. En search.google.com/search-console, agregue una propiedad de tipo *Prefijo de URL*.
2. Elija *Etiqueta HTML* y copie solo el valor de `content` en `services.googleVerification`.
3. Después de publicar, pulse *Verificar* y envíe `sitemap-index.xml` en *Sitemaps*.

Bing Webmaster Tools funciona igual con `services.bingVerification`, o importa la propiedad desde Google.

## Web3Forms

1. Cree una clave gratuita en web3forms.com con `themeowpany+web@gmail.com` (ver [email.md](email.md)).
2. Péguela en `services.web3formsKey`.

## Cal.com

1. Cree un evento de 30 minutos en cal.com (plan gratuito) con el horario de `availability`.
2. Copie el enlace público, por ejemplo `https://cal.com/meowpany/30min`, en `services.bookingUrl`.

La política de seguridad de contenido ya permite `cal.com` y `app.cal.com` como marco.

## PageSpeed Insights

1. En Google Cloud Console, active «PageSpeed Insights API» y cree una clave de API.
2. Restrínjala a «Sitios web» con el dominio del sitio y a esa única API.
3. Péguela en `services.pagespeedKey`.

## Buttondown y correos de bienvenida

1. Cree una cuenta gratuita en buttondown.com y póngale el nombre de usuario en `services.newsletter`.
2. En *Settings → Subscribing*, desactive la doble confirmación si quiere que la bienvenida salga al instante
   (con ella activada, sale al confirmar).
3. En *Automations*, cree una automatización «When a subscriber joins»:
   - Correo 1, inmediato: bienvenida y qué va a recibir.
   - Correo 2, a los 3 días: la guía para vender en línea, con enlace al PDF.
   - Correo 3, a los 7 días: un caso o una demostración por rubro y el enlace para agendar.
4. El sitio etiqueta a cada suscriptor según de dónde vino: `pie` (novedades) o `guia` (descarga de la guía
   con la casilla marcada). Puede filtrar las automatizaciones por etiqueta.

Cada suscripción también llega a `themeowpany+novedades@gmail.com` como respaldo.

## Planilla de seguimiento (Google Apps Script)

1. Cree una planilla de Google con una hoja llamada `Pedidos`.
2. En *Extensiones → Apps Script*, pegue:

   ```js
   const COLUMNS = ["at", "kind", "delivery", "subject", "name", "email", "company", "Page", "Referral", "details"];

   function doPost(e) {
     const sheet = SpreadsheetApp.getActive().getSheetByName("Pedidos");
     if (sheet.getLastRow() === 0) sheet.appendRow(COLUMNS.concat(["status", "next step"]));
     const lead = JSON.parse(e.postData.contents);
     const details = lead.details || {};
     sheet.appendRow([
       lead.at, lead.kind, lead.delivery, lead.subject, lead.name, lead.email, lead.company || "",
       details.Page || "", details.Referral || "", JSON.stringify(details), "new", "",
     ]);
     return ContentService.createTextOutput("ok");
   }
   ```

3. *Implementar → Nueva implementación → Aplicación web*, ejecutar como usted y acceso «Cualquier usuario».
4. Copie la URL que termina en `/exec` en `services.leadLog`.

Las columnas `status` y `next step` son para el seguimiento a mano (nuevo, contactado, propuesta, ganado,
perdido). La copia a la planilla nunca demora ni bloquea al visitante: si falla, el pedido igual llega a la
bandeja.

## Reseñas de Google

Cuando el perfil de Google Business tenga reseñas reales, pegue el enlace público de reseñas en
`site.googleReviews`. Hasta entonces el bloque no aparece.

## Imágenes para compartir y PDF de la guía

Ambos se generan desde las páginas del propio sitio, con Edge o Chrome sin interfaz, mientras `npm run dev`
está corriendo:

```sh
node scripts/og-images.mjs   # public/og/*.jpg, una por página
node scripts/guide-pdf.mjs   # public/guia/como-vender-en-linea-uruguay.pdf
```

Vuelva a correrlos después de cambiar un título, una novedad, un rubro o la guía. Si no encuentra el
navegador, indique su ruta en la variable `BROWSER`.
