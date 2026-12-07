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

CI runs the first three on every pull request and before every deploy.

```bash
JEKYLL_ENV=production mise exec -- bundle exec jekyll build
mise exec -- bin/proof              # internal links, images, and scripts
npx markdownlint-cli2               # config in .markdownlint-cli2.yaml
mise exec -- bin/proof --external   # external links (slow; CI runs it weekly and doesn't block on it)
mise exec -- bin/contrast           # WCAG contrast of the theme's color tokens
```

## Deploying

Pushing to `main` builds the site and deploys it (`.github/workflows/pages.yml`). Pull requests build and run the checks but don't deploy.

## Notes

- Post URLs are `/blog/:year/:month/:day/:title/`, dated in `America/Los_Angeles`. Keep existing URLs stable; if a date has to change, set `permalink` in the post's front matter.
- Dead links in old posts point to Wayback Machine snapshots taken near the post's date, rather than being removed.
- Fonts (Roboto and a custom Iosevka build) are self-hosted in `assets/fonts/`. `bin/fonts` regenerates them; the output is committed.
- The vita has print styles; use the browser's print dialog for a PDF. Don't add a mailing address or phone number to anything here.
