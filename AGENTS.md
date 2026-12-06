# AGENTS.md

Guidance for AI coding agents working on this site. See `README.md` for the
full project overview.

## Project basics

- Static site built with Eleventy 3 (Nunjucks templates) and Tailwind CSS 4.
- `npm install`, then `npm run serve` for a local server at
  <http://localhost:8080>. `npm run build` does a one-off build into `_site/`.
- One codebase builds the Orlando site plus the Seminole, Lakeland and
  Osceola chapter sites (`CHAPTER` env var). Shared layouts and content apply
  to all of them.
- `main` deploys to GitHub Pages. Every PR gets a Vercel preview link; share
  it with the requester so they can review the change.
- Site data lives in `src/_data/`, layouts and partials in `src/_includes/`,
  pages in `src/content/`, images in `src/assets/img/`.

## Event popups

The landing page can show one popup to promote a campaign or event (for
example a fundraiser). Everything about it is set in `src/_data/popup.js`;
`src/_includes/partials/eventPopup.njk` renders it and `src/assets/js/theme.js`
handles closing it.

### Every popup must expire

`expires` is required. The build fails without it, so a forgotten popup
can't stay up indefinitely. After that date the popup is left out of new
builds and is also hidden in the browser on pages built earlier.

- Use the campaign's end date if the requester gives one.
- If they don't, choose a sensible date (for example, the day after the event
  or the end of the giving campaign) and ask them to confirm it in the PR
  description. Never leave the date open-ended.
- Use an Eastern time offset, for example `2027-01-01T00:00:00-05:00` (EST)
  or `-04:00` during daylight saving time.

### What to gather from the request

1. **Graphic**: the campaign image. Save it to `src/assets/img/` with a
   camelCase name (for example `givingTuesday.jpg`). Square images about
   800×800 work best; keep files under about 500 KB.
2. **Link**: where clicks should go. For Zeffy campaigns, get the donation
   form URL (`https://www.zeffy.com/en-US/donation-form/<slug>`). The `<slug>`
   is all `zeffyForm` needs; Zeffy embed snippets don't have to be pasted in.
3. **Expiration date** (see above).
4. **Alt text**: write it from the graphic, including its key words, date and
   location.

### Adding or replacing a popup

Edit the `popup` object in `src/_data/popup.js`:

```js
const popup = {
  id: "friendsgiving-2026",            // new id for every campaign
  expires: "2027-01-01T00:00:00-05:00",
  image: "/assets/img/friendsgiving.jpg",
  alt: "Save a Seat for Our Youth. Friendsgiving Fundraiser...",
  url: "https://www.zeffy.com/en-US/donation-form/<slug>",
  zeffyForm: "<slug>",                 // optional, Zeffy campaigns only
  thermometer: true,                   // optional, Zeffy progress bar
  buttonLabel: "Donate Now",           // optional
};
```

- **Always use a new `id`.** The popup's "closed" state is stored per `id`, so
  reusing an old one would keep it hidden from people who closed the
  previous popup.
- **Zeffy campaigns:** with `zeffyForm` set, the graphic and button open the
  Zeffy form in a modal on the site, and an icon next to the button opens
  the Zeffy page in a new tab.
- **Other links:** for an event page or ticket site, leave out `zeffyForm`
  and `thermometer`; the graphic and button link to `url`.
- **Short link (optional):** to give the campaign a shareable address like
  `/giving-tuesday/`, add a page in `src/content/` that uses the redirect
  layout:

  ```md
  ---
  permalink: /giving-tuesday/
  redirect: https://www.zeffy.com/en-US/donation-form/<slug>?utm_source=shortlink-giving-tuesday
  layout: layouts/redirect.njk
  eleventyExcludeFromCollections: true
  ---
  ```

### Donation source tracking

Zeffy records the `utm_source` on a donation form link with each completed
donation, in the dashboard and in exports. That shows which links bring in
money. Zeffy only keeps `utm_source` (not `utm_medium` or `utm_campaign`), so
the source value itself says where the link was. It only works on Zeffy
**donation** forms, not event or ticket forms.

- **Popups:** added automatically as `website-popup-<id>`. Don't add one to
  `url` yourself.
- **Every other Zeffy donation link on the site** (buttons, embeds, short
  links): add `utm_source` with a lowercase, hyphenated value that names the
  placement, for example `website-donate-page` or `shortlink-giving-tuesday`.
  For embed links, append it after `?modal=true` with `&`.
- When the requester will share links elsewhere, suggest one per channel,
  such as `?utm_source=email-december-newsletter` or `?utm_source=instagram`.

### Removing a popup

Setting `expires` is enough, since the popup disappears on its own. To
remove it immediately, set `const popup = null;`. Leave the image in place
unless the requester asks for it to be deleted.

### Checking the result

- Run `npm run build` to confirm the build passes (it fails on a missing or
  invalid `expires`).
- Check the landing page on desktop and on a phone-sized screen, in light and
  dark mode. Confirm the × button isn't hidden behind the header and the
  popup fits on a phone without scrolling.
- Closing the popup hides it for the rest of the browser session. Open a new
  tab or clear `sessionStorage` to see it again.
- Zeffy's bot protection sometimes blocks its embeds (progress bar, form
  modal) in automated or headless browsers, so they can look broken there.
  If they do, confirm them in a regular browser window.
- Add the screenshots and the Vercel preview link to the PR description.
