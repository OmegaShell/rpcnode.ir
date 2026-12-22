# Canonical gateway: client and server

Source: rpcnode.ir/main. Review: GitHub Pages. Commercial runtime: Hamed-managed deployment, only after approval. Omega Lab is a login-protected tool collection.

## Client side
Root HTML, product directories, assets and shared scripts are the current design. Preserve these rather than replacing them with older OmegaShell pages. The GitHub Pages chat uses POST https://rpcnode.omegadn.ir/omega/chat (message and history). The hosted customer chat uses same-origin /api/me and /api/chats (identity, balance, models, history and streaming). These are different contracts.

## Server side
backend/omega-agent contains the nine recovered files from OmegaShell main e325c16, including the Hermes adapter, blockchain and native RPC tools, intent routing, web tools, token registry and tests. This is the legacy public chat adapter source, not the authenticated customer gateway implementation. The latter must be recovered and verified separately; do not pretend the legacy adapter implements /api/me or /api/chats. No live service has been modified. Do not deploy Python files as executable services via GitHub Pages.

## Migration
Retain current UI, locale and shared chat code. Historical service inventory and locale notes are under docs/legacy; they are dated reference data, not current claims. Older browser tests in scripts are retained for adaptation; test_chat.py covers the newer customer API with a fixture. Do not enable the old WeSee import workflow, which overwrites Tau. Do not transfer the old CNAME without approval. Old Operations and Commander pages remain in OmegaShell history. Runtime parity, API reachability, CORS and legacy feature parity require verification before production deployment.
