/* MAPAC social footer — verified handles Dec 17, 2026; LinkedIn verified public Dec 22, 2026. */
(function () {
  if (document.getElementById('mapacSocialFooter')) return;
  var links = [
    ['Facebook', 'https://www.facebook.com/profile.php?id=61597876462322'],
    ['Instagram', 'https://www.instagram.com/mapacorg/'],
    ['Threads', 'https://www.threads.com/@mapacorg'],
    ['X', 'https://x.com/MAPACorg'],
    ['YouTube', 'https://www.youtube.com/@MAPACorg'],
    ['TikTok', 'https://www.tiktok.com/@mapacorg'],
    ['Bluesky', 'https://bsky.app/profile/mapacorg.bsky.social'],
    ['UpScrolled', 'https://upscrolled.com/@MAPACorg'],
    ['Telegram', 'https://t.me/MAPACorg'],
    ['LinkedIn', 'https://www.linkedin.com/company/mapacorg/'],
    ['WhatsApp', 'https://wa.me/12024951663']
  ];
  var bar = document.createElement('div');
  bar.id = 'mapacSocialFooter';
  bar.setAttribute('aria-label', 'MAPAC contact and social media');
  bar.style.cssText = 'background:#1b2a4a;color:#fff;border-top:3px solid #c9a227;padding:16px 12px;text-align:center;font-family:inherit;font-size:15px;line-height:1.7';
  var html = '<div style="font-weight:700;letter-spacing:.02em">Follow MAPAC <span style="color:#c9a227">@MAPACorg</span></div><div>';
  links.forEach(function (l, i) {
    if (i) html += ' <span aria-hidden="true" style="color:#c9a227">·</span> ';
    html += '<a href="' + l[1] + '" target="_blank" rel="noopener" style="color:#fff;text-decoration:underline;text-underline-offset:3px">' + l[0] + '</a>';
  });
  html += '</div><div><a href="https://mapac.org" style="color:#fff">mapac.org</a> · <a href="mailto:info@mapac.org" style="color:#fff">info@mapac.org</a> · <a href="tel:+12024951663" style="color:#fff">(202) 495-1663</a></div>';
  bar.innerHTML = html;
  var footer = document.querySelector('footer');
  if (footer && footer.parentNode) footer.parentNode.insertBefore(bar, footer.nextSibling);
  else document.body.appendChild(bar);
})();
