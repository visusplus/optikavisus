# Visus Plus

Static website migration from the published ChatGPT Sites v22 snapshot (2026-12-20). The export contains the complete deployed HTML, JavaScript/CSS bundles and local images. Original unbundled React sources and build configuration were not part of this snapshot.

## Development

Serve `dist/` as its own web root, for example:

```sh
python3 -m http.server 8080 --directory dist
```

## Cloudflare Pages

- Production branch: main
- Framework preset: None
- Build command: none
- Build output directory: dist
- No environment variables are required for the static site.

Online contact and lens order delivery are not configured. The site must not represent the forms as successful submissions. Opening hours need confirmation; the conflicting Ukrainian and English times from the original snapshot have been replaced by a call-to-confirm message.
