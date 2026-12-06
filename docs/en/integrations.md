# Integrations

The site is static (GitHub Pages). Everything that needs an outside service runs from the browser with
public keys, and each service ties its key to the domain. The values live in `src/content/site.ts`. While a value
is empty the site keeps working: forms open the visitor's email app, and blocks that depend on that service
stay hidden.

| Value in `src/content/site.ts` | Service | What it enables |
| --- | --- | --- |
| `services.backend` | Google Apps Script | Forms, agenda, newsletter and sheet, free on one account |
| `services.analytics` | Cloudflare Web Analytics | Visits, without cookies |
| `services.googleVerification` | Google Search Console | Site verification |
| `services.web3formsKey` | [Web3Forms](https://web3forms.com) | Forms reach the inbox without opening the visitor's email app |
| `services.bookingUrl` | [Cal.com](https://cal.com) | The booking page embeds the real calendar instead of the built-in agenda |
| `services.pagespeedKey` | Google PageSpeed Insights | The free audit measures the visitor's site without quota errors |
| `services.newsletter` | [Buttondown](https://buttondown.com) | Newsletter sign-ups and automatic welcome emails |
| `services.leadLog` | Google Apps Script | Every request is copied to a follow-up spreadsheet |
| `site.googleReviews` | Google Business Profile | A reviews block on the Work page, linking to the profile |

The step-by-step setup for each one, including the Apps Script code for the spreadsheet and the suggested
welcome sequence, is in [docs/es/integraciones.md](../es/integraciones.md).

Opinions clients leave on `/en/track/` are kept in the "Opiniones" tab of the same spreadsheet. The site
publishes on the home and pricing pages the ones with 4 or 5 stars, a written text and "sí" under *may
publish*; the rest never leave the sheet. The list is read from the script while the site is built, so a new
opinion shows up on the next deploy (or when the "pages" workflow is run by hand on GitHub).

## Share images and the guide PDF

Both are generated from the site's own pages with headless Edge or Chrome while `npm run dev` is running:

```sh
node scripts/og-images.mjs   # public/og/*.jpg, one per page
node scripts/guide-pdf.mjs   # public/guia/como-vender-en-linea-uruguay.pdf
```

Run them again after changing a title, a news post, an industry page or the guide. Set `BROWSER` to the
browser's path if it isn't found.
