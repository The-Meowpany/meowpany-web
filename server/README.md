# Workshops server

Certificates and gifts for talks and workshops. The pages live in the site and stay on GitHub Pages;
this Cloudflare Worker keeps the registrations in a D1 database. There are no accounts: people claim
their certificate with the event's code, and the team checks the attendance list afterwards.

It is made for the **Workers Free** plan. On that plan, going over a daily limit makes requests fail
until 00:00 UTC; nothing is charged. Never subscribe the account to Workers Paid for this, and do not
enable R2: the gifts' files are static assets of the Worker.

## The manager

Double-click `manager.cmd` (or run `npm run admin`). It opens a page that only this computer can reach, to
create and edit events, show their QR code, compare the attendance list, confirm or void certificates and
add gifts. Saving publishes at once. It uses the Cloudflare session of whoever runs it and asks to sign in
when there is none. `npm run admin -- --local` works on the local data instead.

Each event gives its own badge, drawn from its color and emblem (`src/lib/art` in the site). The files of
other gifts only live on the computer that added them and on the server; add them from the same one.

The rest of this page is what the manager does underneath.

## Local

```sh
npm install
echo "RATE_LIMIT_KEY=local" > .dev.vars
echo "ALLOWED_ORIGINS=http://localhost:4321" >> .dev.vars
npm run migrate -- --local
npm run load -- data/example.json
npm run dev
```

With the site's `npm run dev` running, open `/charlas/registro/#CODE`.

## Publish, once

```sh
npx wrangler login
npx wrangler d1 create workshops          # put the printed id in wrangler.toml
npm run migrate -- --remote
npx wrangler deploy
npx wrangler secret put RATE_LIMIT_KEY    # any long random text
```

Then set `workshopsApi` in `src/site.ts` to the address that `deploy` prints, and publish the site.

## An organizer, its events and gifts

Copy `data/example.json`, fill it in and load it. Files in `data/` stay out of the repository. Logos are
PNG or JPEG up to 60 KB; gift files go next to the JSON (PNG, WebP, SVG, PDF or STL).

```sh
npm run load -- data/organizer.json --remote
npx wrangler deploy                       # only when there are new gift files
```

It prints each event's code; the QR code to show is `https://meowpany.us.ci/charlas/registro/#CODE`.
Registration opens when the event ends and lasts `windowMinutes` (180 unless it says otherwise).

A gift has `slug`, `kind` (badge, sticker, wallpaper, stl, guide, challenge, github), `title` in both
languages, `author`, `license`, a `file` or an `url`, and `at`: `claim`, `verified`, or `events` with
`needed` verified events. `event` limits it to one event and `collectible` makes it part of the set.

## After an event

```sh
node scripts/people.mjs check CODE attendance.txt --remote    # one name per line; changes nothing
node scripts/people.mjs void CODE 3,7 "Not on the attendance list" --remote
node scripts/people.mjs confirm CODE all --remote             # everyone else becomes verified
```

`list`, `rename`, `export` and `delete` work the same way (see the top of the script). Registrations
past their event's `retentionDays` are deleted every night; Cloudflare can restore the database for up
to 7 days more.
