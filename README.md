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
| `content/about-me/images/about-me.jpg` | Portrait, automatically resized by Hugo |
| `content/servicos/_index.md` | Practice-area titles, summaries, and expanded descriptions |
| `content/mensagem-enviada.md` | Contact submission confirmation |
| `data/instagram.yaml` | Real Instagram publication entries |
| `data/instagram_preview.yaml` | Development-only publication samples |
| `assets/css/site.css` | Design tokens, typography, layouts, and responsive styles |
| `assets/js/site.js` | Mobile navigation enhancement |
| `assets/images/brand/logo.png` | Source logo, processed for the header, footer, and portrait signature |

The biography and practice areas are **draft editorial content**. Confirm the actual practice areas, biography, and professional registration details before publishing final copy. Set `content_pending: false` in the two section files once approved to remove their visible draft labels; also replace the explanatory draft text.

The mobile navigation remains visible when JavaScript is unavailable. Practice-area expanders use native HTML `details` elements, and the form submits directly to Netlify without JavaScript.

Source Sans 3 and Source Serif 4 are self-hosted Latin variable fonts. Their SIL Open Font Licenses are included in `static/fonts/`.

The source license notice accompanying the migrated logo is preserved in `assets/images/brand/LICENSE.txt`.

## Publicações

The homepage shows the three newest valid Instagram entries between “Como trabalhamos” and contact. Both the section and its navigation link are hidden in production when there are no valid entries. `hugo server` shows clearly labeled design samples when the real feed is empty; these examples are never included in a normal production build. To build the sample preview as static files, use `hugo --environment development`.

The future GitHub Actions workflow should download images into `assets/images/instagram/` and write `data/instagram.yaml` in this format:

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

- **Required:** `id`, `published_at` (a valid ISO 8601 date or datetime), `permalink`, `image`, and `image_alt`.
- **Optional:** `title`, `excerpt`, and `media_type` (`image`, `carousel`, or `video`; defaults to `image`). Omit titles or summaries that have not been prepared; the layout supports artwork and date alone.
- Permalinks must be HTTPS Instagram post, reel, or legacy video URLs (`/p/`, `/reel/`, `/tv/`). Missing required fields, unsupported URLs or image formats, and missing local images are skipped before sorting and selecting the latest three entries.
- Use JPEG, PNG, or WebP artwork. Hugo generates responsive WebP variants with preserved aspect ratios; the website fits the entire artwork into a 4:5 frame without cropping text. For carousels, download the cover; for videos, download a static cover. No embeds, video players, or browser-side API calls are used.
- Keep image paths relative to `assets/`. Only images referenced by rendered entries are published. The SVG files in `assets/images/instagram-preview/` are reserved for the development samples, which do not link to invented posts.
- The publishing workflow is intentionally not included yet. The data file and local image convention are its integration contract.
