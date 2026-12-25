# Maintenance rules
- Preserve the static GitHub Pages workflow and relative paths. No secrets, no backend, no analytics or identifiers.
- Keep shared content and edition/theme step mapping separate. Never write completion into content. Use edition + theme + stable step ID for each completed quest and stamp.
- Theme all-required completion is derived; optional/expired events cannot block it. Do not require sequential completion. No LocalStorage TTL.
- Comic and weather assets remain tied to edition profile paths; new characters require new art. Keep actual photos distinct from fictional scenes.
- Delegate directions and live transit to external map services. Weather only via Open-Meteo, GPS explicit. Use official source links/date checks; never invent ratings or arrival times.
- On edits refresh service worker cache version and CORE, validate data and run browser smoke tests. Verify mobile and desktop layouts. Keep backup compatible with stable IDs.
