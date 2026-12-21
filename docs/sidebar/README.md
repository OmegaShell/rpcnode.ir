# Phase 03 · Product preferences

The settings drawer has eleven rows. Only Ω.L links to Omega Lab. Documentation lives under Ω.Δ. Dashboard cards open product pages. The former transaction forms now belong to theta/, xi/ and psi/. The hosted explorer remains linked from xi/.

| Product | Applies in this build |
| --- | --- |
| AI | Enter or Ctrl/Command + Enter. Authorized model choices require the integrated chat client. |
| Pi | Default network and its eRPC endpoint. |
| Xi | Network and block output format in the local explorer. |
| Psi | Transfer limit, zero-value filter and full or brief risk report. |
| Theta | Native amount units and balance masking. Connections, network changes and security belong to the CID extension. |
| Iota | Local language and theme. Profile and session management require authentication. |
| Phi | Account link. No live payments or invoicing on Pages. |
| Tau, Mu, Delta | Unsupported settings are labelled unavailable. |

Product preferences use localStorage in the current origin. Advanced settings use settings.html?product=pi, xi, psi, theta or iota. Restoring defaults only removes keys for that product. The included Comfortaa variable font is distributed under the SIL Open Font License in assets/Comfortaa-OFL.txt.

## Browser verification

Run `node docs/sidebar/sidebar.mjs` with Playwright and Chromium installed. The script restricts browser requests to the public preview. Local Chromium passed FA and EN at 320, 375, 390, 430 and 1280 CSS pixels, 11 panels, logo loading, drawer side, row spacing, font loading and overflow checks. A reload retained five product preferences. Pi applied Polygon, Psi reset to defaults and the operational inputs were present on their dedicated pages. No wallet signing, external RPC calls, authenticated service calls or lab tests were performed. PNGs in this directory are historical captures of the previous version.
