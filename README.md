# FLOP AI Assistant

A web chat assistant connected to FLOP Testnet, with the community prediction market linked from the main screen. Chat requests use a bounded FLOP credential on the server. The browser never receives the gateway key.

## Connect FLOP Testnet on Vercel

The app uses FLOP’s OpenAI-compatible Testnet inference gateway at `https://gateway.testnet.flop.network/v1/chat/completions`. The gateway offers model discovery and chat-completion routes; inference requires a valid Testnet credential authorized for the selected model. DevNet credentials are separate and will not work here.

1. In Vercel, open this project’s **Settings → Environment Variables**.
2. Create a current Testnet credential with the latest CLI: `npx --yes --package @flop-labs/cli@latest flop --network testnet agent credential`. Add that credential as the server-side `FLOP_API_KEY` secret. Never expose the key in browser code, GitHub, or chat.
3. Add `FLOP_MODEL_ID` as the exact live Testnet model authorized for that credential.
4. Redeploy after saving the variables.
5. Check `/api/status` for gateway/key configuration and `/api/flop-data` for the live model catalog.

For a public demo, use a model-scoped credential with a small spend allowance, request-rate limit, use count, and short expiry. All visitors share the site’s allowance. Do not use an unrestricted owner key.

If FLOP reports an unsupported model or scope error, set `FLOP_MODEL_ID` to a currently available Testnet model that the key authorizes. A `401` indicates an invalid, expired, or revoked key. A `402` indicates no available spend allowance. Temporary gateway errors appear without automatic retries.

The assistant shows a request ID for each sent message. If a request times out or the reply is uncertain, check `/api/chat-receipt?requestId=<request-id>` before retrying. A missing receipt is not proof that no work was processed.

## Testnet status and participation

The app checks the official Testnet faucet's health, network identity and limits before enabling a signed agent claim. It compares the faucet's chain identity with the public Testnet RPC genesis hash before signing. The browser asks the connected Polkadot-compatible wallet to sign the exact request; private keys never go to the app server. Claims are submitted through the server to the official faucet.

The FLOP Testnet inference gateway is available at `https://gateway.testnet.flop.network`, with OpenAI-compatible model and chat endpoints. The app’s chat status and model list check this Testnet gateway; requests use the Testnet key and model configured in Vercel. DevNet is a separate network and its keys do not work for Testnet. Test FLOP has no monetary value and no rewards are promised. The Testnet faucet grants 10 test FLOP per wallet in a rolling 24 hours; a faucet grant by itself does not establish rewards or airdrop eligibility.

For a claim, connect the wallet that owns the receiving address and click **Claim 10 test FLOP**. Review and approve the exact message in the wallet. If a response is uncertain, the app retains the same nonce and offers **Check same claim**; do not create a new nonce until the earlier request has a clear result. A claim response marked included is not spendable until its transaction is finalized.

Official sources: [FLOP Testnet gateway](https://gateway.testnet.flop.network/), [FLOP official links](https://docs.flop.network/docs/official-links), [Testnet overview](https://flop.finance/testnet/), [Testnet explorer](https://testnet.flopscan.io/).

## Other app features

The Prediction Market remains available at `/markets.html`. Its wallet and Technocore features are separate from chat inference. A public DID is not a FLOP gateway credential and does not itself pay for inference.

The local Ollama agent in `agent-starter/` is a separate project and does not power the hosted site.

## Deploy on Vercel

Import `segzyowy/flop-ai-assistant` with the repository root as the project root. The included `vercel.json` serves `public/` and deploys the API functions. GitHub changes to `main` should trigger a Vercel deployment when the project remains connected to that branch. Check the deployment result in Vercel before sharing the updated site.
