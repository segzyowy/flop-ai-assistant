# FLOP AI Assistant

A community-facing FLOP Testnet app. Visitors connect their own Polkadot-compatible wallet and sign each chat request. The server verifies that signature before forwarding the request. Wallet keys stay in the wallet extension.

## Community-signed inference

Each signature covers the request ID, wallet address, selected model, a hash of the chat payload, and a short expiry. The app shows the verified wallet and request hash after a successful answer. It displays channel, miner, or settlement details only when FLOP returns them.

This wallet signature is an off-chain request authorization. It is not a blockchain transaction, does not spend FLOP from that visitor’s wallet, and does not prove an on-chain settled session. The actual request uses the app’s server-side bounded `FLOP_API_KEY`; all visitors share that credential and its allowance. Do not describe signed requests as user-paid compute or airdrop-qualifying settled work.

## Testnet route and Vercel settings

FLOP has announced a public Testnet inference gateway at `https://gateway.testnet.flop.network`. It accepts OpenAI-compatible requests and provides a live model catalog. This app sends requests through the configured site credential. A listed model or successful HTTP response alone is not proof of settled inference; check FLOP's request receipts and describe settlement accurately.

For a deployment with an officially supported Testnet route, the server needs:

- `FLOP_API_KEY`: a bounded Testnet credential issued for this app.
- `FLOP_MODEL_ID`: the exact model authorized for that credential.

Never put a gateway key in browser code, GitHub, or chat. A DevNet key cannot authorize Testnet. Use the latest FLOP CLI credential flow and set the model to one allowed by that key.

In Vercel, use this project’s **Settings → Environment Variables**. Redeploy after changing server-side settings. Check `/api/status` and `/api/flop-data` for service and model information. A successful health response or model list is not a settlement receipt.

## Testnet wallet and faucet

The app checks the official faucet health, network identity, limits, and Testnet RPC genesis before enabling a signed faucet claim. The browser asks the connected wallet to sign the exact claim message; the private key never goes to the server. A faucet grant is test FLOP with no monetary value and does not itself earn rewards.

If a claim response is uncertain, use **Check same claim** with the saved nonce. Do not create a new nonce until the earlier request has a clear result. A claim marked included is not spendable until its transaction is finalized.

To create a Testnet gateway credential, use `npx --yes --package @flop-labs/cli@latest flop --network testnet agent credential`. Verify the wallet address locally and never share the credential. Official sources: [FLOP Testnet](https://flop.finance/testnet/), [FLOP CLI package](https://www.npmjs.com/package/@flop-labs/cli), [FLOP Testnet gateway](https://gateway.testnet.flop.network/).

## Other app features

The Prediction Market remains available at `/markets.html`. Its wallet and Technocore features are separate from chat inference. A public DID is not a FLOP gateway credential and does not itself pay for inference.

The local Ollama agent in `agent-starter/` is a separate project and does not power the hosted site.

## Deploy on Vercel

Import `segzyowy/flop-ai-assistant` with the repository root as the project root. The included `vercel.json` serves `public/` and deploys the API functions. GitHub changes to `main` should trigger a Vercel deployment when the project remains connected to that branch. Check the deployment result in Vercel before sharing the updated site.
