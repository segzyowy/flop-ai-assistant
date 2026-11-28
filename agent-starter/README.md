# FLOP AI Agent Starter

A Node.js local agent with three model options: free local Ollama, the FLOP Testnet inference gateway, or OpenAI. FLOP requests use the official OpenAI-compatible Testnet gateway at `https://gateway.testnet.flop.network/v1`. The app does not submit direct on-chain transactions.

## Use FLOP Testnet

The gateway key and model must both be issued/allowed for Testnet. DevNet keys and DevNet models do not authorize Testnet requests. Test FLOP has no monetary value; no rewards or airdrop eligibility are promised.

1. In PowerShell, create a Testnet credential with the latest CLI: `npx --yes --package @flop-labs/cli@latest flop --network testnet agent credential`. Follow its prompts, then note the exact model and credential location it reports. Do not use a DevNet credential.
2. In PowerShell, go to `agent-starter` and install the project dependencies:

   ```powershell
   npm install
   ```

3. Copy `.env.example` to `.env`, then set:

   ```env
   AI_PROVIDER=flop
   FLOP_API_KEY=your_private_testnet_credential
   FLOP_MODEL_ID=the_exact_model_authorized_for_your_key
   ```

   Do not paste the credential into chat, GitHub, or a public website. Keep it in the ignored local `.env` file.

4. Check configuration and start the agent:

   ```powershell
   npm run status
   npm start
   ```

5. Ask a short question. Type `quit` to exit.

The agent sends chat completions to `https://gateway.testnet.flop.network/v1/chat/completions` with a 128-token reply limit. It does not use your wallet seed or DID private key.

## Use free local Ollama

Local Ollama runs on your computer and does not use FLOP or OpenAI API credits. Model inference uses your computer’s memory, processor/GPU, and electricity.

1. Install [Ollama for Windows](https://ollama.com/download/windows), open the Ollama app, and download a model:

   ```powershell
   ollama pull llama3.2:1b
   ```

2. Set `AI_PROVIDER=ollama` in `.env`, then run `npm install`, `npm run status`, and `npm start`.

## Configuration and safety

- `.env` is ignored by Git. Keep `FLOP_API_KEY` and `OPENAI_API_KEY` there; never put them in source files or GitHub.
- `FLOP_MODEL_ID` must be an exact model authorized by the Testnet credential.
- Chat context stays in memory for the current run. Notes saved with `remember` stay in ignored `data/memory.jsonl`.
- The public DID in configuration is an identifier, not a signing key.
- Testnet availability and credentials can change. A Testnet request may consume the key’s allowance.

## OpenAI option

OpenAI API calls may incur charges. To use OpenAI, set `AI_PROVIDER=openai`, then configure `OPENAI_API_KEY` and `OPENAI_MODEL` in `.env`.

## Repository

This project is in `agent-starter/` in [segzyowy/flop-ai-assistant](https://github.com/segzyowy/flop-ai-assistant).
