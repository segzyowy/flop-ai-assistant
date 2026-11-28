const TESTNET_GATEWAY = "https://gateway.testnet.flop.network/v1";

const INSTRUCTIONS = "You are the user’s AI agent using the FLOP Testnet inference gateway. Be helpful, clear, and honest. FLOP Testnet is a test network; do not promise rewards or airdrop eligibility.";

export function createFlopGatewayAdapter(config) {
  const apiKey = config.flopApiKey;
  const model = config.flopModel;
  const configured = Boolean(apiKey && model);
  const history = [];

  return {
    configured,
    displayName: configured ? `FLOP Testnet gateway (${model})` : "FLOP Testnet gateway (key and model required)",

    async respond(text) {
      if (!apiKey) return "FLOP Testnet is not configured. Add a Testnet FLOP_API_KEY to the local .env file and restart.";
      if (!model) return "Set FLOP_MODEL_ID to the exact live Testnet model authorized for this key.";

      let response;
      try {
        response = await fetch(`${TESTNET_GATEWAY}/chat/completions`, {
          method: "POST",
          headers: {
            authorization: `Bearer ${apiKey}`,
            "content-type": "application/json",
            accept: "application/json"
          },
          body: JSON.stringify({
            model,
            messages: [
              { role: "system", content: INSTRUCTIONS },
              ...history,
              { role: "user", content: text }
            ],
            max_tokens: 128
          }),
          signal: AbortSignal.timeout(60000)
        });
      } catch {
        return "Could not reach the FLOP Testnet gateway. Check your internet connection and try again later.";
      }

      let result;
      try {
        result = await response.json();
      } catch {
        result = {};
      }

      if (!response.ok) {
        const error = result?.error;
        const code = String(typeof error === "string" ? error : error?.code ?? result?.code ?? "").toLowerCase();
        if (response.status === 401) return "FLOP Testnet rejected the key. Check that it is a current Testnet credential.";
        if (response.status === 402) return "The FLOP Testnet key has no available spend allowance.";
        if (response.status === 403 || code.includes("scope")) return "This FLOP Testnet key is not authorized for the selected model.";
        if (response.status === 404 || code.includes("unsupported_model")) return "The selected model is not available on FLOP Testnet. Check the live model catalog.";
        if (response.status === 429) return "The FLOP Testnet gateway or model is busy. Wait before trying again.";
        if (response.status === 503) return "The FLOP Testnet gateway is temporarily unavailable. Try again later.";
        const message = typeof result?.message === "string" ? result.message : "";
        return message ? `FLOP Testnet request failed: ${message.slice(0, 200)}` : `FLOP Testnet request failed (HTTP ${response.status}).`;
      }

      const answer = result?.choices?.[0]?.message?.content?.trim();
      if (!answer) return "FLOP Testnet returned an empty reply. Please try again later.";

      history.push({ role: "user", content: text }, { role: "assistant", content: answer });
      if (history.length > 20) history.splice(0, history.length - 20);
      return answer;
    }
  };
}
