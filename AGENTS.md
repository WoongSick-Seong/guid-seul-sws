# Project maintenance

- This is a static, mobile-first English Seoul living guide for GitHub Pages; preserve relative paths and no build requirement.
- Do not embed API secrets, demand a backend or collect identifiers. Use LocalStorage for visits, foods, settings, and user-controlled export/import.
- GPS must remain optional and user-initiated; do not infer private addresses. Keep data source and limitations visible.
- All routes and live transit information are delegated to external map services; never fabricate arrival information. Keep explicit NAVER app, NAVER web and Google web/app options.
- Curated locations and transport coordinates are reference points; validate new places and credits. Maintain Korean names and English guidance. Distinguish images and comics from actual photos.
- Follow external service terms. Never bulk download/cache map tiles.
- After editing runtime assets, update the service worker cache version and list. Run data validation and the browser smoke test; verify mobile and desktop behavior before publishing.
