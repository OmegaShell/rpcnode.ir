# Phase 03 · Product sidebar

Reviewed runtime 341b01d on [Pages](https://omegashell.github.io/omega-phase03-preview/) and [integrated lab](https://omegashell.omegadn.ir/lab/phase03/). The sidebar uses the existing shared chat, locale, theme and account APIs. Dashboard links still open product pages. No changes to service contracts or production.

## Chromium evidence

| View | فارسی | English |
|---|---|---|
| Product list | [FA](fa-menu.png) | [EN](en-menu.png) |
| Assistant | [FA](lab-fa-ai.png) | [EN](lab-en-ai.png) |
| Wallet without extension | [FA](fa-theta.png) | [EN](en-theta.png) |
| Finance | [FA](lab-fa-phi.png) | [EN](lab-en-phi.png) |
| Identity | [FA](lab-fa-iota.png) | [EN](lab-en-iota.png) |

Lab screenshots mask chat titles, profile, device and event details. Pages screenshots use a 390 × 844 viewport. Lab captures use desktop Chromium. The public version links to the authenticated lab for private data.

| Width in CSS pixels | Pages FA / EN | Lab FA / EN |
|---|---|---|
| 320 | pass / pass | pass / pass |
| 375 | pass / pass | pass / pass |
| 390 | pass / pass | pass / pass |
| 430 | pass / pass | pass / pass |
| 1280 | pass / pass | pass / pass |

Each case opened ten panels on theta/, switched locale and theme, checked drawer edge, document direction, row ordering, 12px label gap, horizontal overflow and unchanged URL. The lab additionally checked model options, account and finance rendering. Separate checks kept the chat draft, active storage entries, authenticated account response and expanded identity panel. The dashboard, ai.html, iota, finance, pi, psi, theta, tau, mu, delta, xi and phi retained their route through EN → FA. These checks cover browser viewports, not physical devices or complete translations of legacy pages.

Run sidebar.mjs with Node, puppeteer-core and @sparticuz/chromium installed. It defaults to Pages. For the lab pass lab as argument and supply OMEGA_TEST_USER and OMEGA_TEST_PASSWORD through a private environment. Do not publish authenticated screenshots without redaction.

## Scope and verification limits

- Gateway chat uses existing authorized models, history and OpenCode routing. Only one model was available. Model and conversation remain user-scoped within the tab. Theme and language use local storage per origin. Cross-origin sync, memory and tool preferences are unavailable.
- Iota and Phi read the lab account backed by existing Keycloak, OpenFGA and OpenMeter integration. Profile writes, revocation, trial claim and logout were not exercised in this pass. Subscription and invoicing remain pending.
- Theta uses OmegaTheta’s EIP-6963 provider ir.omega.theta and isCidWallet flag. Connection, native balance, address copy and transaction review require an installed provider. No live signing, transfers or extension validation. Token portfolio and history are pending.
- Pi and Xi use the existing EVM RPC routes. Psi uses the existing TRON transfers and KYT endpoints. External query results and browser CORS support remain unverified. Nodes, API keys, alerts and Tau, Mu and Delta quick operations are marked unavailable.

