# LUXE AUTO — website

Bilingual (Arabic / English) static site for a luxury car care studio in Riyadh.
Arabic is the default at `/`, English at `/en/`. No build step, no framework, no tracking.

## Structure
- `index.html`, `services.html`, `work.html`, `book.html`, `studio.html`, `contact.html`,
  `brand.html`, `privacy.html`, `404.html` — Arabic pages
- `en/` — the English mirror of every page
- `services/<slug>.html` and `en/services/<slug>.html` — one page per service
- `assets/css/main.css` — the whole design system (logical properties, so RTL and LTR share it)
- `assets/js/main.js` — header, reveals, before/after sliders, gallery filters, booking form
- `assets/img/` — WebP + JPEG pairs, cropped to fixed ratios

## The five things to change before launch
1. **WhatsApp number.** `assets/js/main.js` → `CONFIG.whatsapp` (digits only, country code first).
   It is the same number in every `wa.me` link in the HTML; search and replace `201108932566`.
2. **Phone, email and address.** In the page files (contact and footer). The Google Maps embed on
   `contact.html` uses `?q=` in the iframe src — put the exact pin there.
3. **Opening hours.** `CONFIG.openHour`, `CONFIG.closeHour`, `CONFIG.closedDays` in `main.js`, and the
   hours text in the footer of each page.
4. **Photographs.** Every image in `assets/img/` is licensed stock (see `IMAGE-LICENCES.md`) and is
   there so the site can be reviewed. Replace with photographs of the workshop's own cars, keeping the
   same file names and the same aspect ratios.
5. **Prices and warranty wording.** The site deliberately states no prices and no warranty periods,
   because those are the owner's commercial decisions. Add them where marked in each service page.

## How the booking form works
There is no server and no database. On submit the form validates every field, builds a formatted
request with a reference number (`LX-XXXX`), and opens WhatsApp with the message prefilled. If
WhatsApp does not open, the customer can copy the request and send it themselves. Nothing is stored
in the browser.

To switch to a real booking system later, replace the `window.open('https://wa.me/...')` call in
`main.js` with a POST to an endpoint (a serverless function plus a database, or a tool such as
Cal.com). Everything above that line — validation, slots, reference number — stays.

## Deploy
This repository is published with GitHub Pages from the `main` branch root. Any commit to `main`
redeploys. Test locally with `python3 -m http.server` inside the folder.

## Notes
- Fonts load from Google Fonts (Alexandria + IBM Plex Sans Arabic) with `display=swap`.
- All interactive parts work without a library: sliders are native range inputs, filters are plain
  buttons, reveals are `IntersectionObserver`.
- Accessibility: skip link, visible focus rings, labelled inputs, keyboard-operable sliders,
  `prefers-reduced-motion` respected.

Design and build: Amir Studio.
