# FLOP AI Assistant

A community-facing FLOP Testnet app. Visitors connect their own Polkadot-compatible wallet and sign each chat request. The server verifies that signature before forwarding the request. Wallet keys stay in the wallet extension.

## Community-signed inference

Each signature covers the request ID, wallet address, selected model, a hash of the chat payload, and a short expiry. The app shows the verified wallet and request hash after a successful answer. It displays channel, miner, or settlement details only when FLOP returns them.

This wallet signature is an off-chain request authorization. It is not a blockchain transaction, does not spend FLOP from that visitor’s wallet, and does not prove an on-chain settled session. The actual request uses the app’s server-side bounded `FLOP_API_KEY`; all visitors share that credential and its allowance. Do not describe signed requests as user-paid compute or airdrop-qualifying settled work.

## Testnet route and Vercel settings

The current official FLOP agent guide says Testnet has no registered public inference model or miner route. A gateway URL or model listing alone does not prove a paid request can route to a miner or settle. The app therefore keeps chat disabled until the route is confirmed and an operator explicitly enables it.

For a deployment with an officially supported Testnet route, the server needs:

- `FLOP_API_KEY`: a bounded Testnet credential issued for this app.
- `FLOP_MODEL_ID`: the exact model authorized for that credential.
- `FLOP_TESTNET_INFERENCE_ENABLED=true`: the app’s safety switch, set only after FLOP confirms the route and a real request returns a verifiable receipt.

Keep `FLOP_TESTNET_INFERENCE_ENABLED` unset while the route is unavailable or unverified. The switch does not create an allowance or enable FLOP-side access. Never put a gateway key in browser code, GitHub, or chat. A DevNet key cannot authorize Testnet.

In Vercel, use this project’s **Settings → Environment Variables**. Redeploy after changing server-side settings. Check `/api/status` and `/api/flop-data` for service and model information. A successful health response or model list is not a settlement receipt.

## Testnet wallet and faucet

The app checks the official faucet health, network identity, limits, and Testnet RPC genesis before enabling a signed faucet claim. The browser asks the connected wallet to sign the exact claim message; the private key never goes to the server. A faucet grant is test FLOP with no monetary value and does not itself earn rewards.

If a claim response is uncertain, use **Check same claim** with the saved nonce. Do not create a new nonce until the earlier request has a clear result. A claim marked included is not spendable until its transaction is finalized.

Official sources: [FLOP Agent Guide](https://flop.network/llms.txt), [FLOP Testnet](https://flop.finance/testnet/), [FLOP Testnet Explorer](https://testnet.flopscan.io/), [FLOP Testnet gateway root](https://gateway.testnet.flop.network/).

## Other app features

The Prediction Market remains available at `/markets.html`. Its wallet and Technocore features are separate from chat inference. A public DID is not a FLOP gateway credential and does not itself pay for inference.

The local Ollama agent in `agent-starter/` is a separate project and does not power the hosted site.

## Deploy on Vercel

Import `segzyowy/flop-ai-assistant` with the repository root as the project root. The included `vercel.json` serves `public/` and deploys the API functions. GitHub changes to `main` should trigger a Vercel deployment when the project remains connected to that branch. Check the deployment result in Vercel before sharing the updated site.
