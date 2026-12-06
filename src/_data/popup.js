// Landing page event popup. See AGENTS.md ("Event popups") for how to add,
// replace or remove one. Set `popup` to null when there is no active popup.
//
// Fields:
//   id          Unique per campaign. Used as the "dismissed" key, so a new id
//               shows the popup again to visitors who closed the last one.
//   expires     Required. ISO 8601 date-time with Eastern offset. After this
//               moment the popup is left out of new builds and hidden in the
//               browser on pages that were built earlier.
//   image       Campaign graphic in src/assets/img/ (square works best).
//   alt         Alt text that includes the graphic's key words and dates.
//   url         Where the graphic and button link (native page, no embed).
//   zeffyForm   Optional Zeffy donation-form slug. Opens the form as an
//               in-page modal and links the "open in new tab" icon to `url`.
//   thermometer Optional. Show the Zeffy progress bar (needs zeffyForm).
//   buttonLabel Optional. Defaults to "Donate Now" for Zeffy, else "Learn More".
//
// Every popup link gets utm_source=website-popup-<id> added automatically, so
// donations made through the popup show that source in Zeffy's dashboard and
// exports. Don't add utm_source to `url` yourself.
const popup = {
  id: "giving-tuesday-2026",
  expires: "2027-01-01T00:00:00-05:00",
  image: "/assets/img/givingTuesday.jpg",
  alt: "Save a Seat for Our Youth. Friendsgiving Fundraiser for the Central Florida Youth Alliance. Donate now.",
  url: "https://www.zeffy.com/en-US/donation-form/giving-tuesday-support-central-florida-youth-alliance-inc-and-lgbtq-youth",
  zeffyForm: "giving-tuesday-support-central-florida-youth-alliance-inc-and-lgbtq-youth",
  thermometer: true,
};

// Adds utm_source, which Zeffy records with each donation.
function withSource(url, source) {
  const u = new URL(url);
  u.searchParams.set("utm_source", source);
  return u.toString();
}

function resolve(p) {
  if (!p) return null;
  for (const field of ["id", "expires", "image", "alt", "url"]) {
    if (!p[field]) throw new Error(`src/_data/popup.js: "${field}" is required`);
  }
  const expiresAt = Date.parse(p.expires);
  if (Number.isNaN(expiresAt)) {
    throw new Error(`src/_data/popup.js: "expires" is not a valid date: ${p.expires}`);
  }
  if (expiresAt <= Date.now()) return null;
  const source = `website-popup-${p.id}`;
  return {
    ...p,
    url: withSource(p.url, source),
    zeffyModal: p.zeffyForm
      ? withSource(`https://www.zeffy.com/embed/donation-form/${p.zeffyForm}?modal=true`, source)
      : null,
    buttonLabel: p.buttonLabel ?? (p.zeffyForm ? "Donate Now" : "Learn More"),
  };
}

export default resolve(popup);
