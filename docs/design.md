# Browser playback, evidence and roadmap

## What we reused

The player grew out of a production gallery. Its most useful unit of reuse was the component that already mounted the work, retried failures and cleaned up on navigation. A separate lab that tested a new iframe implementation could pass while the gallery failed.

We reviewed several upstream projects. [Feral Display](https://github.com/feral-file/ffos-user/tree/develop/components/feral-display) targets a managed device with native playback. The archived [FF Player](https://github.com/feral-file/ff-player) points to the newer stack. [Whitehash](https://github.com/maerzhase/whitehash) focuses on fxhash resolution and preservation. [Art Blocks’ on-chain generator viewer](https://github.com/ArtBlocks/on-chain-generator-viewer) covers contract-backed generators. [ff-source-resolver](https://github.com/feral-file/ff-source-resolver) and [dp1-js](https://github.com/feral-file/dp1-js) address source identification and playlist handling respectively. The missing combination for our workflow was an embeddable browser player and reproducible evidence for mixed collections with the same playback code. These projects remain useful upstream integrations.

## Four boundaries

1. **Identity.** Maintain a durable tuple of chain, contract and string token ID outside the player. Keep the edition, canonical page, raw source, resolved source and preview distinct. Preserve repeated query keys, encoded seed material, case, directory and fragment. Keep a digest of inline documents. A gateway migration requires a verified content mapping. The resolver handles native IPFS, Arweave, and 64-hex OnchFS references including the legacy fxhash2 host. It cannot verify the bytes returned by a gateway.
2. **Presentation.** A host selects the medium using authoritative sources and byte evidence. The player runs HTML and interactive SVG in sandboxed iframes, images in img and videos in video. Contain by default. Change the mounted identity on a transition. Keep playback failures visible and apply bounded deadlines for unattended displays. Retain the original for retry. A thumbnail may describe a catalog entry. Under the default presentation policy a poster is never requested.
3. **Observation.** A load event only proves a lifecycle transition. A host relay can exchange a readiness message with the current opaque frame. Even that message is untrusted. The Playwright runner captures navigation and resource failures, selected browser diagnostics, media hints and visual changes. It never writes to the collection.
4. **Judgment.** Preserve separate evidence for still, finite drawing, recorded loop, interaction, ongoing generation, networked or hardware-dependent behavior. Unknown is valid. Validate geometric fidelity, delayed gestures, sound and changing state over a meaningful interval. Keep the curatorial decision independent.

## How to read an audit

Each cold pass uses a fresh browser context. The sequence pass uses one page, invokes the actual Next control after every item including wraparound, and checks that the player advanced. Mobile Chromium uses a touch viewport of 384 × 800 at 2.625 device pixel ratio. Chromium allows software WebGL. WebKit emulation does not cover every iOS behavior.

After settling, three artwork-only screenshots are reduced to 144 × 144 RGB. Both consecutive comparisons must exceed 150 changed channels with an absolute difference greater than five. This is a conservative screening heuristic for visible change. The runner also requires a canvas or SVG and excludes video and obvious animated image hints. A single-frame GIF, a tiny texture, CSS-only work, nested document, a silent browser error, time-driven piece, loading indicator or canvas playing captured frames can defeat these heuristics. Use a longer dwell and inspect the source and dependencies. A SHA-256 fingerprint of a URL cannot detect new bytes at the same address.

An interactive work may need the viewer to act. A once-a-day work needs observations at the relevant time boundary. Video requires checking decoded playback and codec support. A GPU work needs a physical-device test with the intended browser and display. A clean run is evidence for the sampled conditions only.

## Trust boundaries

Treat artwork, playlist and all messages as untrusted input. The frame allows scripts and pointer lock with an opaque origin. The host can explicitly enable sandboxed popups. Keep application credentials and unpublished playlists out of render URLs. Use separate media origins and restrict local routes. Never add allow-same-origin for proxied code. Respect response embedding policies. A relay must independently enforce allowed hosts, content identifiers, redirects, byte and time limits and isolation of active content. This project ships no public proxy.

The CLI requests offline mode by default and routes browser requests through a list of selected HTTPS origins when online. Browser routing has limits including redirects and non-HTTP protocols. It is not a network security boundary. Use an isolated, unprivileged environment with independent network controls for unfamiliar work. The interactive page has ordinary browser network access. No remote collection, credentials or public artwork fixtures are required for tests.

## Roadmap

- **0.1** ships the shared player, source helpers, local lab, two-pass runner and agent skill. Keep the host adapter small and add synthetic regressions for each real failure.
- **Next** add deliberate touch and audio scenarios, longer multi-cycle rotation, asset byte manifests, nested document diagnostics, WebGL context and WebGPU capability reporting, and a real-device comparison matrix. Require a reproducible failing fixture for each new diagnostic.
- **Interoperability** should use optional adapters for archival retrieval, issuer generators and validated DP-1 playlists. Check token equality and render behavior on each adapter before using it. Keep wallet indexing, publication, auth and exhibition decisions in the caller.
- **Distribution** should test a packed release in a clean consumer and run the same fixtures through both the gallery and the standalone build before updating the dependency. Keep the skill versioned with the source.
