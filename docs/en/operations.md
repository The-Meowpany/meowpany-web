# Running the site without help

This manual covers everything needed to keep the website up to date and handle requests without relying
on anyone outside the team or on an AI. Each task has a route from the GitHub website, with nothing to
install, and another from the terminal for whoever prefers their own computer.

## What runs on its own

| What | When | Where to see it |
| --- | --- | --- |
| Publish the site | On every merge to `master`, and every day at 03:00 Uruguay time | Actions → `pages` |
| Check every change: content, tests, build, end-to-end tests, Lighthouse | On every pull request | The PR's *Checks* tab |
| Build a news post's PR from the form | When the issue is created or edited | A comment on the issue linking the PR |
| Draw missing share images | On every PR that touches `src/content/` | A commit by `github-actions[bot]` on the PR |
| Apply minor dependency updates | Dependabot opens PRs on Mondays; they merge on their own if everything passes | PRs closed by `github-actions[bot]` |
| Check the live site: pages, links, vulnerabilities | Mondays at 09:00 Uruguay time | An issue labelled `salud`, only when something fails |
| Receive forms, confirm to the client, agenda and newsletter | Always | The company inbox and the "Meowpany web" spreadsheet ([integrations.md](integrations.md)) |
| Publish approved client opinions | In the daily publish | Home and Pricing |

## Publishing a news post

### From GitHub, with nothing to install

1. In the repository, *Issues → New issue → Nueva novedad / New post*.
2. Fill in both languages. The text can use `**bold**`, lists with `-`, subheadings with `##` and links such
   as `[book a call](/en/book/)`. Links to our own site go without the domain.
3. Save. Within about five minutes a comment links the pull request, which already holds both files, the
   share image and the result of the check.
4. Open the PR, look at *Files changed* and, if it reads well, *Merge pull request*. The post goes live in
   about three minutes.

If something is missing or fails the check, the issue gets a comment saying what to fix. Edit the issue
and the PR is rebuilt.

### From the terminal

```sh
npm run new:post          # asks for topic, titles and summaries; creates both files
# write the text in src/content/news/es/<name>.md and src/content/news/en/<name>.md
npm run check:content     # checks both languages, the format and the lengths
```

Then create a branch, commit and open a PR. The `og-images` workflow adds the share image to the PR; to see
it first, run `npm run dev` and, in another terminal, `npm run og:missing`.

### Fixing a published post

Open the file on GitHub (`src/content/news/en/...`), click the pencil, fix it and choose *Create a new branch
for this commit and start a pull request*. Fix the Spanish version in the same PR.

### Content rules

`npm run check:content` applies them on every PR:

- Every post exists in Spanish and English, under the same file name.
- The date is `YYYY-MM-DD`. A future date still publishes the post, but lists it first.
- The topic is `launch`, `method`, `company`, `guide` or `opinion`. The icon is a name from
  [lucide.dev/icons](https://lucide.dev/icons).
- Subheadings use `##`: the page title is already the main heading.
- Past 60 characters for the title or 160 for the summary, Google cuts them: add a shorter `seoTitle` or
  `seoDescription` (a warning; it doesn't block publishing).

## Changing text, details and prices

| What to change | File |
| --- | --- |
| Email, WhatsApp, LinkedIn, founding year | `src/content/site.ts` → `site` |
| Call hours, holidays and time off | `src/content/site.ts` → `availability` (and `HOURS` in `integrations/google/Code.js`) |
| Services, process, guarantees, FAQ, figures | `src/content/pages.ts` |
| Launch terms and support plans | `src/content/pricing.ts` |
| Industries | `src/content/industries.ts` |
| Case studies | `src/content/cases/` (one file per case; screenshots in `public/cases/`) |
| Talks and workshops | `src/content/events.ts` |
| Menu and button labels | `src/shared/i18n.ts` |
| Search titles and descriptions | `src/shared/seo.ts` |

To edit on GitHub: open the file, click the pencil, change only the text between quotes and open a PR as in
"Fixing a published post". Each text appears twice, `es:` and `en:`: change both. If the PR turns red,
[When something fails](#when-something-fails) explains how to read the error.

## Handling requests

When someone fills in a form:

1. An email reaches the alias for that kind of request (`themeowpany+cotizaciones@gmail.com`,
   `+primeraversion`, `+estimaciones`, `+auditorias`, `+llamadas`, `+socios`...) and a new row appears in the
   **Pedidos** tab of the spreadsheet, with `status` set to `new`.
2. For a quote, a first version, an estimate or a call, the client has already received an email with their
   private tracking page (`/en/track/`) and has a row in the **Proyectos** tab.
3. Reply within one business day with the matching template from [templates.md](templates.md), and set
   `status` (`contacted`, `proposal`, `won`, `lost`) and `next step` in **Pedidos**.
4. As the work moves on, change the `step` column in **Proyectos**: the client sees it on their page. `note`
   holds a short message for them and `preview` the link to the first version.

### Preparing a proposal

1. Open `/en/estimate/` on the site, enter the system's functions and general characteristics.
2. Check hours, timeline and price. *Copy link* stores the whole estimate in the address.
3. Paste that link into the "Proposal" template in [templates.md](templates.md). The client opens the same
   proposal, can print it and book the call from there.

The method is explained in the post "How we estimate a project: function points, explained". The
calibration lives in `src/domain/estimator.ts`; changing it changes the site too.

## Finding prospects

1. Make a text file with one business per line: `Name, website`. For example, the Google Maps results for
   an industry and a city that list a website.
2. Run:

   ```sh
   PAGESPEED_KEY=your-key npm run prospect -- sites.txt --lang en   # in English
   PAGESPEED_KEY=your-key npm run prospect -- sites.txt             # in Spanish
   ```

3. Open the CSV (`prospectos-YYYY-MM-DD.csv`) in Google Sheets. It is sorted by **Opportunity**: how much
   the business would gain from a new site, with performance and SEO counting double.
4. Each row has the main issue, a link to the free report already loaded with that site and a **Suggested
   message** built from that data. Read it, adjust it if needed and send it one at a time through the
   business's public channel (contact email or business WhatsApp). Don't send in bulk: besides working
   worse, data protection law and the platforms' rules penalise it.
5. Log each contact in the **Pedidos** tab with `kind` set to `prospect`, so follow-up sits with the rest.

The PageSpeed key is free: in Google Cloud Console enable "PageSpeed Insights API" and create an API key
(steps in [docs/es/integraciones.md](../es/integraciones.md#pagespeed-insights)). For the terminal, don't
restrict it by domain; create a separate one for the site. Each audit takes 15 to 40 seconds.

## Publishing and undoing

- **Publish:** merging to `master` publishes. To publish with no changes (for instance so an approved
  opinion goes out now), *Actions → pages → Run workflow*.
- **Undo:** open the PR that caused the problem and click *Revert*. That opens a PR putting everything back;
  merging it publishes the previous version.
- **See what's live:** *Actions → pages*, the latest green run.

## Dependencies

Dependabot opens PRs on Mondays. Minor and patch updates are tested and merged on their own. Major ones (for
example TypeScript 6 → 7) stay open:

1. Check whether the PR's checks are green.
2. Green: read the release notes linked in the PR and merge.
3. Red, with no time to fix it: close the PR with the comment `@dependabot ignore this major version`. Try
   again in a few months.

## When something fails

### A pull request turns red

Open *Checks*, pick the failed one and read the first line marked as an error.

| Check | Typical message | What to do |
| --- | --- | --- |
| `ci` → `check:content` | `No English version`, `Missing "summary"`, `Icon "x" doesn't exist` | Fix what it says, in the file it names |
| `ci` → `npm test` | `AssertionError` with `expected` and `actual` | A change broke a business rule: compare the two values |
| `ci` → `npm run build` | File and line of the error | Usually a stray quote or comma in a `.ts` file |
| `e2e` | Test name and an attached screenshot | A page no longer looks or responds as before |
| `lighthouse` | A score below the minimum | Open the linked report; usually heavy images or low-contrast text |

### A `salud` issue appears

- **A page doesn't answer 200:** check [githubstatus.com](https://www.githubstatus.com) and *Settings →
  Pages*. If the domain stopped pointing at the site, check DNS ([deploy.md](deploy.md)).
- **Broken links:** fix or remove the link in its file. If an outside site is down for a while, the issue
  closes itself the following Monday.
- **Vulnerabilities:** on a branch, run `npm audit fix` and open a PR.

### Forms don't arrive

In the spreadsheet, *Extensions → Apps Script → Executions* shows every request and its errors. Google's
free account sends 100 emails a day. If the script fails, the forms open the visitor's email app, so no
request is lost.

## One-time setup

1. *Settings → Actions → General → Workflow permissions*: **Read and write permissions** and **Allow GitHub
   Actions to create and approve pull requests**. Without them the news form, the share images and the
   automatic updates can't write to the repository.
2. To check a different domain, the `SITE_URL` repository variable (*Settings → Secrets and variables →
   Actions → Variables*).
3. The PageSpeed key in `services.pagespeedKey` in `src/content/site.ts`, so the site's free audit always
   works (it is empty today and Google usually refuses the request).
