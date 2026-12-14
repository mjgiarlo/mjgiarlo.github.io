# mike.giarlo.name

Source for [mike.giarlo.name](https://mike.giarlo.name/): my blog (mostly 2005–2012), vita, talks, publications, and projects. It's a Jekyll 4 site with a custom theme, Daybreak, built and deployed to GitHub Pages by GitHub Actions.

## Local development

Ruby is pinned in `mise.toml`, and gems in `Gemfile.lock`.

```bash
mise install
mise exec -- bundle install
mise exec -- bundle exec jekyll serve            # http://localhost:4000
mise exec -- bundle exec jekyll serve --drafts   # include _drafts/
```

## Checks

CI runs the first six on every pull request and before every deploy.

```bash
mise exec -- bundle exec rspec      # specs for lib/ and bin/github-activity
node --test spec/js/*.test.mjs      # the activity tile's stale check in daybreak.js
JEKYLL_ENV=production mise exec -- bundle exec jekyll build
mise exec -- bin/proof              # internal links, images, and scripts
bin/a11y.mjs                        # axe accessibility check, WCAG 2.2 AA (first: npm ci && npx playwright install firefox)
npx markdownlint-cli2               # config in .markdownlint-cli2.yaml
mise exec -- bin/proof --external   # external links (slow; CI runs it weekly and doesn't block on it)
mise exec -- bin/contrast           # WCAG contrast of the theme's color tokens
mise exec -- actionlint             # the GitHub Actions workflows
```

## Deploying

Pushing to `main` builds the site and deploys it (`.github/workflows/pages.yml`). Pull requests build and run the checks but don't deploy.

## GitHub activity

The home page's "Recent work" tile, a week of GitHub activity, is built from `_data/github_activity.json`, which `bin/github-activity` writes at build time from GitHub's GraphQL API. The file is gitignored, and visitors' browsers never call the API.

- **Locally:** `GITHUB_TOKEN=$(gh auth token) mise exec -- bin/github-activity`, then build. Without the file, the tile is omitted and "Hello, World" takes the whole row. Your own token can see contributions the workflow's can't, so local numbers may run higher than the live site's.
- **In CI:** the workflow fetches with its own `GITHUB_TOKEN` (read-only, public contributions only). A failed fetch builds the site without the tile.
- **Daily refresh:** a scheduled run (23:37 UTC) rebuilds the site and deploys only if the week's data differs from the live `/assets/github-activity.json`. If the fetch fails, it leaves the live site alone.
- **Staleness:** if the deployed data is more than three days old by the visitor's clock, `assets/js/daybreak.js` shows a note in the tile saying so (and renames its screen-reader heading "Recently on GitHub").
- **The 60-day rule:** GitHub turns off scheduled workflows in public repositories after 60 days without a commit. Once `main`'s last commit is 45 days old, the workflow's `keepalive` job re-enables it through the API, which commits nothing. GitHub doesn't document that this restarts the count, so if the schedule is ever turned off anyway, turn it back on under Actions → "Build and deploy".

## Notes

- Post URLs are `/blog/:year/:month/:day/:title/`, dated in `America/Los_Angeles`. Keep existing URLs stable; if a date has to change, set `permalink` in the post's front matter.
- Dead links in old posts point to Wayback Machine snapshots taken near the post's date, rather than being removed.
- Fonts (Roboto and a custom Iosevka build) are self-hosted in `assets/fonts/`. `bin/fonts` regenerates them; the output is committed.
- The vita has print styles; use the browser's print dialog for a PDF. Don't add a mailing address or phone number to anything here.
