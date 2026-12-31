# Changelog

All notable changes to Roadmap Prioritiser are documented here.

## [1.1.0] - 2026-12-31
- External pre-paint theme.js, inline CSS and JS extracted to src/styles.css and src/app.js, WCAG AA text in both themes, 48px controls, overlap-free 320 to 2560px.
- CSP _headers, external scripts only, script-src 'self' plus the auth host, no unsafe-inline. The CDN Three.js terrain scene is removed, a scoring planner is clearer as flat Now, Next and Later lanes.
- Reach clamped 0 to 10,00,000 people a quarter with the limit explained in the form, effort and scores never NaN or Infinity.


## [Unreleased]
- Repository standardisation: documentation, community files, CI and smoke tests.
