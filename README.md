# Sofia Ximenes Advocacia

A standalone Portuguese-language Hugo website. All templates, styles, scripts, and brand assets live in this project; no theme is required.

## Preview and build

Use **Hugo Extended 0.140.2 or newer**. Extended is required for WebP image generation on the pinned release.

```sh
hugo server
hugo --gc --minify
```

Netlify publishes `public/` and detects the native contact form at build time. Verify form detection, notification settings, and a real submission after deployment. Local Hugo previews do not process submissions.

## Project structure

| Directory | Purpose |
| --- | --- |
| `layouts/` | The site's HTML templates and reusable partials; `_default/baseof.html` provides the shared page shell |
| `assets/` | CSS, JavaScript, and images processed by Hugo |
| `content/` | Page content, front matter, and the portrait page resource |
| `data/` | Structured publication data |
| `static/` | Files copied directly to the website, including fonts and the favicon |
| `archetypes/` | Default front matter for new content created with `hugo new` |
| `public/` | Generated website output, ignored by version control; do not edit directly |
| `resources/_gen/` | Generated asset cache, ignored by version control |

## Editing

| File | Content |
| --- | --- |
| `hugo.yaml` | Site title, description, email, location, Instagram |
| `content/_index.md` | Homepage headline, introduction, and atendimento steps |
| `content/about-me/_index.md` | Biography and office introduction |
| `content/about-me/images/about-me.jpeg` | Portrait, automatically resized by Hugo |
| `content/servicos/_index.md` | Practice-area section title and introduction |
| `content/servicos/*.md` | Individual practice-area page, summary, and editorial content |
| `content/mensagem-enviada.md` | Contact submission confirmation |
| `content/contato/_index.md` | Dedicated contact page, which reuses the homepage form |
| `data/instagram.yaml` | Real Instagram publication entries |
| `data/instagram_preview.yaml` | Development-only publication samples |
| `assets/css/site.css` | Design tokens, typography, layouts, and responsive styles |
| `assets/js/site.js` | Mobile navigation enhancement |
| `assets/images/brand/logo.png` | Source logo, processed for the header, footer, and portrait signature |

The biography and practice areas are **draft editorial content**. Confirm the actual practice areas, biography, and professional registration details before publishing final copy. Set `content_pending: false` in `content/about-me/_index.md` and each relevant `content/servicos/*.md` after review, and revise or remove any explanatory draft copy before publishing.

The mobile navigation remains visible when JavaScript is unavailable. Practice areas link directly to their detail pages. The contact form is available both on the homepage and `/contato/`; service-page links preselect the matching subject using a small JavaScript enhancement. Both forms submit natively to Netlify without JavaScript, and include the same subject choices. Netlify sees both as the same form because they share the `contact` form name.

Manrope and Source Sans 3 are self-hosted variable fonts. Their SIL Open Font Licenses are included in `static/fonts/`. Manrope is split into Latin and Latin Extended subsets to support Portuguese accents efficiently.

The source license notice accompanying the migrated logo is preserved in `assets/images/brand/LICENSE.txt`.

## Publicações

The homepage shows the three newest valid Instagram entries between “Como
trabalhamos” and contact. Both the section and its navigation link are hidden
in production when there are no valid entries. `hugo server` shows clearly
labeled design samples when the real feed is empty; these examples are never
included in a normal production build. To build the sample preview as static
files, use `hugo --environment development`.

The GitHub Actions workflow in `.github/workflows/sync-instagram-posts.yml`
downloads recent post artwork into `assets/images/instagram/` and writes
`data/instagram.yaml`. It runs daily and can also be started manually from the
Actions tab. A changed feed is committed to the branch on which the workflow
runs; pushes to the default branch trigger the connected Netlify build.

```yaml
posts:
  - id: "instagram-media-id"
    published_at: "2026-10-12T12:00:00-03:00"
    permalink: "https://www.instagram.com/p/REAL_POST_CODE/"
    image: "images/instagram/instagram-media-id.jpg"
    image_alt: "A description of the artwork, including meaningful text."
    title: "Optional editorial title"
    excerpt: "Optional short summary, rendered as plain text."
    media_type: "carousel"
```

- **Required:** `id`, `published_at` (a valid ISO 8601 date or datetime),
`permalink`, `image`, and `image_alt`.
- **Optional:** `title`, `excerpt`, and `media_type` (`image`, `carousel`, or
`video`; defaults to `image`). Omit titles or summaries that have not been
prepared; the layout supports artwork and date alone.
- Permalinks must be HTTPS Instagram post, reel, or legacy video URLs (`/p/`,
`/reel/`, `/tv/`). Missing required fields, unsupported URLs or image formats,
and missing local images are skipped before sorting and selecting the latest
three entries.
- Use JPEG, PNG, or WebP artwork. Hugo generates responsive WebP variants with
preserved aspect ratios; the website fits the entire artwork into a 4:5 frame
without cropping text. For carousels, download the cover; for videos, download
a static cover. No embeds, video players, or browser-side API calls are used.
- Keep image paths relative to `assets/`. Only images referenced by rendered
entries are published. The SVG files in `assets/images/instagram-preview/` are
reserved for the development samples, which do not link to invented posts.
- Configure the repository Actions variable `INSTAGRAM_USER_ID` and secret
  `INSTAGRAM_ACCESS_TOKEN`. Optionally set `INSTAGRAM_API_VERSION` (defaults to
  `v22.0`). The app ID and app secret are not needed for media reads with an
  already-issued Instagram user access token; they must not be placed in the
  workflow or logs.
- The daily schedule runs from the default branch after this workflow is merged.
  Manual runs can be started from another branch for testing.

## Áreas de atuação

Each area is a regular Markdown page inside `content/servicos/`. Hugo generates its own page under `/servicos/` (for example `/servicos/contratos/`), using `layouts/_default/single.html`. The homepage list reads each page's `title`, `summary`, and `description` from its front matter; the page's Markdown body provides its detailed content. Change the `weight` field to adjust the order in the homepage list. This keeps each area in one source file rather than duplicating list and detail copy. “Direito das Famílias” has its own page with six service topics; “Direito das Sucessões”, “Direito Contratual”, and “Direito Imobiliário” are separate areas. The old `/servicos/familia-e-sucessoes/` path redirects to the family-law page.
