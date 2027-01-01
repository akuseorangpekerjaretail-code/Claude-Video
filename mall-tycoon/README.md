# Mall tycoon

A browser game: run a shopping mall and lease its lots to businesses. Open `index.html`; no build step.

- `sim.js`: rules and balance numbers (tenants, leases, staff, events, goals)
- `view3d.js`: the 3D bird's-eye view (three.js, loaded from a CDN)
- `art.js`: layout, shopper movement, and a flat drawing used when WebGL is missing
- `ui.js`, `style.css`: panels, dialogs, saving, sound

Check the rules and balance with `npm test` in this folder.
