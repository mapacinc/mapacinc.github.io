/* MAPAC site tracker — published Dec 26, 2026 at Elias direction (comprehensive schema).
   One shared file loaded by every page (homepage via mapac-header.js).
   Anonymous Actions only. Supporter identity/address details are sent by
   action-page code when a person enters them and completes a lookup/action,
   under the privacy disclosure at the bottom of every page (no checkbox);
   that code merges window.mapacBase() so Supporters rows carry the same
   shared columns as Actions.
   Collected: page/referrer/UTM, random session + visitor IDs, device/browser/
   screen/language/timezone/connection, clicks, scroll, time/engagement,
   form start/submit + count of completed fields (never values).
   NOT collected: IP address, exact GPS location, passwords, keystrokes,
   form values, anything from other sites/apps. Identity only if the person
   enters/submits it on a MAPAC form (Supporters) or Action Network (stays there).
   Visitor ID is a random first-party ID in localStorage; it lets MAPAC tell
   new vs returning browsers across visits. It is disclosed in the privacy
   disclosure in the site footer. Do Not Track is respected (below).
   Respects Do Not Track: no anonymous events at all when DNT = 1. */
(function () {
  var TRACK_URL = "https://script.google.com/macros/s/AKfycbwTAMxJMRU3GKe91nEEy1pwz1m5RXwzCNxKHVDgZRD4b-A-JLT3T8cQY2jOO0w0tQB0hA/exec";
  if (navigator.doNotTrack === "1" || window.doNotTrack === "1") return;

  function rid() {
    return (window.crypto && crypto.randomUUID) ? crypto.randomUUID()
      : Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 12);
  }
  function cleanUrl(u) { /* keep origin+path+UTM only; strip all other query params */
    try {
      var url = new URL(u, location.href), keep = new URLSearchParams();
      ["utm_source","utm_medium","utm_campaign","utm_content","utm_term"].forEach(function (k) {
        if (url.searchParams.get(k)) keep.set(k, url.searchParams.get(k));
      });
      var qs = keep.toString();
      return url.origin + url.pathname + (qs ? "?" + qs : "");
    } catch (e) { return ""; }
  }
  function domainOf(u) { try { return new URL(u, location.href).hostname; } catch (e) { return ""; } }

  var q = new URLSearchParams(location.search);
  /* session (per tab session) */
  var sid = sessionStorage.getItem("mapac_sid");
  if (!sid) { sid = rid(); sessionStorage.setItem("mapac_sid", sid); }
  var landing = sessionStorage.getItem("mapac_landing");
  if (!landing) { landing = cleanUrl(location.href); sessionStorage.setItem("mapac_landing", landing); }
  var pageCount = parseInt(sessionStorage.getItem("mapac_pages") || "0", 10) + 1;
  sessionStorage.setItem("mapac_pages", String(pageCount));
  var seq = parseInt(sessionStorage.getItem("mapac_seq") || "0", 10);
  /* visitor (persistent, random, first-party — see privacy flag above) */
  var vid = "", vtype = "";
  try {
    vid = localStorage.getItem("mapac_vid") || "";
    if (vid) { vtype = "returning"; }
    else { vid = rid(); localStorage.setItem("mapac_vid", vid); vtype = "new"; }
  } catch (e) { vid = ""; vtype = ""; }

  var ua = navigator.userAgent || "";
  function pick(pairs) { for (var i = 0; i < pairs.length; i++) if (pairs[i][0].test(ua)) return pairs[i][1]; return "Other"; }
  var deviceType = /iPad|Tablet/i.test(ua) ? "tablet" : (/Mobi|Android|iPhone/i.test(ua) ? "mobile" : "desktop");
  var os = pick([[/Windows/i,"Windows"],[/Android/i,"Android"],[/iPhone|iPad|iOS/i,"iOS"],
                 [/Mac OS|Macintosh/i,"macOS"],[/CrOS/i,"ChromeOS"],[/Linux/i,"Linux"]]);
  var browser = pick([[/Edg\//i,"Edge"],[/OPR\/|Opera/i,"Opera"],[/SamsungBrowser/i,"Samsung Internet"],
                      [/Firefox\//i,"Firefox"],[/Chrome\//i,"Chrome"],[/Safari\//i,"Safari"]]);
  var bver = (ua.match(/(?:Edg|OPR|SamsungBrowser|Firefox|Chrome|Version)\/([\d.]+)/) || [])[1] || "";

  var started = Date.now(), visibleSince = document.visibilityState === "visible" ? Date.now() : 0,
      engagedMs = 0, scrollMax = 0, exitSent = false;
  function engagementSec() {
    var ms = engagedMs + (visibleSince ? Date.now() - visibleSince : 0);
    return Math.round(ms / 1000);
  }
  document.addEventListener("visibilitychange", function () {
    if (document.visibilityState === "hidden") {
      if (visibleSince) { engagedMs += Date.now() - visibleSince; visibleSince = 0; }
    } else if (!visibleSince) visibleSince = Date.now();
  });
  window.addEventListener("scroll", function () {
    var h = document.documentElement, max = h.scrollHeight - h.clientHeight;
    if (max > 0) scrollMax = Math.max(scrollMax, Math.min(100, Math.round(100 * (window.scrollY || h.scrollTop) / max)));
  }, { passive: true });

  function base() {
    return {
      page_title: document.title || "", page: location.pathname,
      page_url: cleanUrl(location.href), landing_page: landing,
      referrer_domain: document.referrer ? domainOf(document.referrer) : "",
      referrer: document.referrer ? cleanUrl(document.referrer) : "",
      utm_source: q.get("utm_source") || "", utm_medium: q.get("utm_medium") || "",
      utm_campaign: q.get("utm_campaign") || "", utm_content: q.get("utm_content") || "",
      utm_term: q.get("utm_term") || "",
      session_id: sid, visitor_id: vid, visitor_type: vtype,
      session_page_count: pageCount,
      device: deviceType, os: os, browser: browser, browser_version: bver,
      screen_size: (screen.width || "") + "x" + (screen.height || ""),
      viewport_size: window.innerWidth + "x" + window.innerHeight,
      language: navigator.language || "",
      visitor_timezone: (Intl.DateTimeFormat().resolvedOptions().timeZone || ""),
      connection_type: (navigator.connection && navigator.connection.effectiveType) || "",
      touch_capable: ("ontouchstart" in window || navigator.maxTouchPoints > 0) ? "yes" : "no",
      color_scheme: window.matchMedia && matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light"
    };
  }
  window.mapacBase = base; /* action pages merge this into supporter payloads */

  function post(event, data) {
    seq += 1; sessionStorage.setItem("mapac_seq", String(seq));
    var body = JSON.stringify(Object.assign(
      { event: event, event_id: rid(), t: new Date().toISOString(), event_sequence: seq },
      base(), data || {}));
    try { if (!(navigator.sendBeacon && navigator.sendBeacon(TRACK_URL, body)))
      fetch(TRACK_URL, { method: "POST", mode: "no-cors", keepalive: true, body: body }); } catch (e) {}
  }
  window.mapacTrack = post;
  /* page code reports outcomes it knows: mapacTrack("form_result",{form_id:..,form_status:"success"|"failure"})
     and mapacTrack("lookup_completed",{lookup_completed:"yes",entered_city:..,entered_state:..,entered_zip:..})
     — entered city/state/ZIP only from what the person typed or the ZIP lookup returned. */

  post("page_view", {});
  window.addEventListener("pagehide", function () {
    if (exitSent) return; exitSent = true;
    post("page_exit", {
      time_on_page_sec: Math.round((Date.now() - started) / 1000),
      engagement_sec: engagementSec(), scroll_depth_max_pct: scrollMax
    });
  });

  var SOCIAL = /facebook\.com|instagram\.com|threads\.|x\.com|twitter\.com|youtube\.com|tiktok\.com|bsky\.app|upscrolled|t\.me|linkedin\.com|wa\.me|whatsapp\.com/;
  document.addEventListener("click", function (e) {
    var el = e.target.closest("a[href],button"); if (!el) return;
    var text = (el.innerText || el.getAttribute("aria-label") || "").trim().replace(/\s+/g, " ").slice(0, 120);
    var common = { click_text: text,
      official_name: el.getAttribute("data-official") || "",
      official_title: el.getAttribute("data-official-title") || "",
      platform: el.getAttribute("data-platform") || "" };
    if (el.tagName === "BUTTON") { post("button_click", common); return; }
    var href = el.href || "";
    var data = Object.assign({}, common, {
      link_url: href.indexOf("mailto:") === 0 || href.indexOf("tel:") === 0 ? href.split(":")[0] + ":" : cleanUrl(href),
      link_domain: domainOf(href) });
    if (href.indexOf("mailto:") === 0) { data.link_type = "mailto"; post("email_link_click", data); }
    else if (href.indexOf("tel:") === 0) { data.link_type = "tel"; post("call_link_click", data); }
    else if (/actionnetwork\.org/.test(href)) { data.link_type = "action_network"; post("action_network_click", data); }
    else if (SOCIAL.test(href)) { data.link_type = "social"; post("social_click", data); }
    else if (el.hostname && el.hostname !== location.hostname) { data.link_type = "outbound"; post("outbound_click", data); }
    else { data.link_type = "internal"; post("internal_click", data); }
  }, true);

  function formInfo(f) {
    var fields = f.querySelectorAll("input,select,textarea"), done = 0;
    fields.forEach(function (x) {
      if (x.type === "hidden" || x.type === "password" || x.type === "submit" || x.type === "button") return;
      if ((x.type === "checkbox" || x.type === "radio") ? x.checked : String(x.value || "").trim()) done += 1;
    });
    return { form_id: f.id || "", form_name: f.getAttribute("name") || f.getAttribute("aria-label") || "",
             fields_completed_count: done }; /* count only — values are never read into the payload */
  }
  var startedForms = new WeakSet();
  document.addEventListener("focusin", function (e) {
    var f = e.target.closest && e.target.closest("form");
    if (f && !startedForms.has(f)) { startedForms.add(f); post("form_start", formInfo(f)); }
  }, true);
  document.addEventListener("submit", function (e) {
    /* "submitted" only: success/failure is known only if page code calls form_result,
       because cross-origin form posts (Google Forms, Action Network) cannot be read back. */
    post("form_submit", Object.assign(formInfo(e.target), { form_status: "submitted" }));
  }, true);
})();
