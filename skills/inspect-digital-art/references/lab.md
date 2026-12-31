# Running Playback Lab

From an Artwork Viewer source checkout, use Node 22.12 or later and run the following.

```sh
npm ci
npx playwright install chromium
npm test
npm start
```

The lab binds to loopback. A direct source should open the artwork itself. Use a private JSON file containing an object such as the following. Substitute the verified original URL. The example uses a reserved host.

```json
{"items":[{"source":"https://artist.example/edition/index.html?seed=9#first","type":"generative","title":"Test"}]}
```

```sh
node lab/audit.mjs /private/items.json --mobile --origin https://artist.example --settle 6000 --interval 4000 --deadline 60000
```

Without origins the runner operates offline. Allow only the specific HTTPS origins the artwork needs. The allowlist is a diagnostic control. For hostile sources use a disposable environment without internal network access, with separate egress restrictions. Browser routing alone cannot guarantee isolation of every network mechanism. Avoid external services for confidential material.

Each zero-based index has a cold record and an in-order record. Compare sourceHash and transportHash locally. These hash URL strings or data URIs, so hosted bytes may change in place. A failed transport leaves later items untested. Save reports privately. An exit of 0 permits still and recorded works, 1 indicates problems or unmet --require-motion, and 2 indicates setup failure. A passing motion check merits further observation. It never certifies continuous generation.

For integration, install a built package, import OnChainArtworkViewer and @hedvigian/artwork-viewer/viewer.css, and give the parent a definite size. Use posterPolicy="never" on presentation surfaces. Leave authorization, inventory, origin restrictions, signing, notes and scheduling with the host. Limit IPFS retries to routes preserving the requested CID and full suffix. Reuse an existing bounded relay where required.
