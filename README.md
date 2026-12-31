# astro-site-starter

Astro public-site starter for the `go-lang-starter` suite.


## Statistics and feature flags

Both need the matching optional module of the API (`MODULES_ENABLED=analytics,feature_flags`) and stay invisible without it.

- **Statistics** (`src/consent/`): the banner asks on indexed pages. Only after "Allow" does the browser report the page
  to `/stats/view`, which passes it on to the API. The answer is kept in the browser (`localStorage`), can be changed with
  the button in the footer, and Global Privacy Control counts as no.
- **Feature flags** (`src/flags/flag-source.ts`): in a page, `await getSiteRuntime().flags.isOn("new-home")`. Only flags
  marked public are visible. Changes arrive within about two minutes. Pages are cached for everybody, so a flag in
  partial rollout is off unless you pass a subject; do that only on responses with `cache-control: private`.
