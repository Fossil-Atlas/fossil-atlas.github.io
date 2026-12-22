// The /open/ page for links shared from Fossil Atlas, for people without the app.
// It only reads the link's own query; it sends nothing anywhere and stores nothing.

// The App Store ID of Fossil Atlas (trackId from itunes.apple.com/lookup?bundleId=com.makaveli.fossilatlas).
const APP_STORE_ID = 6849481872;

// Runs from <head>, before Safari reads the Smart App Banner: its Open button passes this page's own link to the
// app, which opens the shared site, fossil or place. Commas would end the value early, so they are escaped.
(function () {
  "use strict";
  const banner = document.querySelector('meta[name="apple-itunes-app"]');
  if (banner && window.location.protocol === "https:") {
    banner.setAttribute("content", "app-id=" + APP_STORE_ID + ", app-argument=" + window.location.href.replace(/,/g, "%2C"));
  }
})();

document.addEventListener("DOMContentLoaded", function () {
  "use strict";

  // The same limits as the app (DeepLink.swift).
  const MAX_NAME_LENGTH = 120;
  const params = new URLSearchParams(window.location.search);

  function id(value) {
    return value !== null && /^[0-9]{1,10}$/.test(value) && Number(value) > 0 ? value : null;
  }

  function coordinate(value, limit) {
    if (value === null || !/^-?[0-9]{1,3}(\.[0-9]{1,12})?$/.test(value)) return null;
    const number = Number(value);
    return Math.abs(number) <= limit ? number : null;
  }

  function cleanName(value) {
    if (value === null) return null;
    const trimmed = value.trim();
    // Counted in characters, not UTF-16 units, like the app.
    return trimmed.length > 0 && Array.from(trimmed).length <= MAX_NAME_LENGTH ? trimmed : null;
  }

  const name = cleanName(params.get("name"));
  const latitude = coordinate(params.get("lat"), 90);
  const longitude = coordinate(params.get("lng"), 180);
  const hasCoordinates = latitude !== null && longitude !== null;

  let kind = null;
  if (id(params.get("site"))) {
    kind = "Fossil site";
  } else if (id(params.get("taxon"))) {
    kind = "Fossil";
  } else if (hasCoordinates) {
    kind = "Place on the map";
  }

  // textContent only: the name comes from the link and is never read as HTML.
  if (kind) document.getElementById("kind").textContent = kind;
  if (name) {
    document.getElementById("name").textContent = name;
    document.title = name + " · Fossil Atlas";
  }

  if (hasCoordinates && kind !== "Fossil") {
    const maps = new URL("https://maps.apple.com/");
    maps.searchParams.set("ll", latitude + "," + longitude);
    if (name) maps.searchParams.set("q", name);
    document.getElementById("maps-link").href = maps.toString();
    document.getElementById("maps").hidden = false;
  }

  document.getElementById("app-store-link").href = "https://apps.apple.com/app/id" + APP_STORE_ID;
});
