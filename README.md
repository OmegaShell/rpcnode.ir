<p align="center"><img src="https://raw.githubusercontent.com/OmegaShell/.github/main/profile/assets/omega.svg" width="96" alt="OmegaShell"/></p>

# rpcnode.ir

### Canonical Omega gateway source

This repository is the canonical source for the Omega gateway. The client-side application is the static site at the repository root; the server-side reference adapter is in `backend/omega-agent/`. Omega Lab is a login-protected collection of tools, not a separate development source.

GitHub Pages is the review surface. The commercial deployment managed by Hamed is a separate runtime and is updated only after approval of an exact revision. No runtime deployment is implied by a commit.

[Client/server architecture and migration notes](docs/architecture.md) · [Review site](https://omegashell.github.io/rpcnode.ir/)

## Development Scope

- Infrastructure and product discovery.
- Blockchain network information.
- RPC and MCP documentation.
- Service availability and access.
- Developer onboarding.
- Account and subscription management.

## Current Status

Ω.Π, Ω.Ψ and Ω.Ξ reached **MCP · 6/6** (purple) on 2026-12-29: authenticated Chain Master 1.4.0 exposes 34 verified-discoverable tools, including native RPC, Psi graph/attribution/screening and Xi transaction views. This denotes verified delivery mode, not fully synchronized networks, full historical coverage, or commercial readiness. [Current interface status](release.json).

Experimental R&D publication; commercial deployment is a separate product-owner decision.

[rpcnode.ir](https://rpcnode.ir) · [OmegaShell ecosystem](https://github.com/OmegaShell)

## OmegaShell v0.2

GitHub is the source of truth. Publish a commit first; deploy only a fresh checkout of that exact commit to the R&D environment. The product owner independently reviews, tests and optionally applies a version to Production after notification by the Watcher. No automatic production promotion.

This static release requires no build or installation. See [release metadata](release.json). Existing Pi, Psi, Tau and Phi implementations and API endpoints are preserved; five additional pages present honest development status. GitHub Pages previews may not have API CORS permission.

OmegaXi opens the hosted Explorer. OmegaPsi links to psi/ for analytics and API verification. See docs/phase03-handoff.md.

## Shared account demo

The dashboard links to [Iota](iota/) and [Phi](finance/). The existing [accounting application](phi/) keeps its route and local data. Static Pages links to HTTPS login. Only the integrated lab accesses profile and usage data. [Mobile identity](docs/mobile/iota.png) and [mobile finance](docs/mobile/finance.png) were captured from the authenticated demo with personal fields obscured.
