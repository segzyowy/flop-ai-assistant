const TESTNET_GENESIS = "0x918abd58fb16306b30ef3886514cfaebffecb4de43e82b6f8ec4795c43cfd800";
const FAUCET = "https://faucet.flop.network";
const RPC = "https://testnet.flop.network";
const GATEWAY = "https://gateway.testnet.flop.network";

async function readJson(response) {
  try { return await response.json(); } catch { return {}; }
}

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store", "x-content-type-options": "nosniff" }
  });
}

export async function getTestnetStatus(request) {
  if (request.method !== "GET") return json({ error: "Use GET to check FLOP Testnet status." }, 405);
  const requests = [
    fetch(FAUCET + "/health", { headers: { accept: "application/json" }, signal: AbortSignal.timeout(8000) }),
    fetch(FAUCET + "/chain", { headers: { accept: "application/json" }, signal: AbortSignal.timeout(8000) }),
    fetch(FAUCET + "/limits", { headers: { accept: "application/json" }, signal: AbortSignal.timeout(8000) }),
    fetch(RPC, { method: "POST", headers: { "content-type": "application/json", accept: "application/json" }, body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "chain_getBlockHash", params: [0] }), signal: AbortSignal.timeout(8000) }),
    fetch(GATEWAY + "/health", { headers: { accept: "application/json" }, signal: AbortSignal.timeout(8000) }),
    fetch(GATEWAY + "/v1/models", { headers: { accept: "application/json" }, signal: AbortSignal.timeout(8000) })
  ];
  const results = await Promise.allSettled(requests);
  async function body(index) {
    const item = results[index];
    return item.status === "fulfilled" ? readJson(item.value) : {};
  }
  const [health, chain, limits, rpc, gatewayHealth, modelCatalog] = await Promise.all([0,1,2,3,4,5].map(body));
  const responseAt = index => results[index].status === "fulfilled" ? results[index].value : null;
  const genesisHash = typeof chain.genesisHash === "string" ? chain.genesisHash : "";
  const chainMatches = Boolean(responseAt(1)?.ok) && chain.network === "testnet" && genesisHash.toLowerCase() === TESTNET_GENESIS;
  const rpcGenesis = typeof rpc.result === "string" ? rpc.result : "";
  const rpcMatches = Boolean(responseAt(3)?.ok) && rpcGenesis.toLowerCase() === TESTNET_GENESIS;
  const healthReady = Boolean(responseAt(0)?.ok) && (health.status === "ok" || health.ready === true) && health.ready !== false;
  const limitsCurrent = Boolean(responseAt(2)?.ok) && limits.network === "testnet" && limits.stale !== true && limits.faucet?.agent?.claimPath === "/v1/testnet/agent-claims";
  const baseReady = healthReady && chainMatches && rpcMatches && limitsCurrent;
  const claimReady = baseReady && limits.faucet?.status === "open";
  const gatewayReady = Boolean(responseAt(4)?.ok) && (typeof gatewayHealth.status !== "string" || gatewayHealth.status === "ok");
  const models = Array.isArray(modelCatalog.data) ? modelCatalog.data.map(m => ({
    id: typeof m?.id === "string" ? m.id : null,
    name: typeof m?.name === "string" ? m.name : null
  })).filter(m => m.id) : [];
  const modelCatalogAvailable = gatewayReady && Boolean(responseAt(5)?.ok) && models.length > 0;
  const inferenceRouteConfirmed = process.env.FLOP_TESTNET_INFERENCE_ENABLED === "true";
  const inferenceAvailable = inferenceRouteConfirmed && modelCatalogAvailable;
  return json({
    ok: baseReady,
    network: "testnet",
    genesisHash: TESTNET_GENESIS,
    chainMatches,
    rpcMatches,
    healthReady,
    claimReady,
    gatewayReady,
    modelCatalogAvailable,
    inferenceRouteConfirmed,
    inferenceAvailable,
    models,
    faucetUrl: FAUCET,
    gatewayUrl: GATEWAY,
    explorerUrl: "https://testnet.flopscan.io/",
    limits: responseAt(2)?.ok ? limits : null,
    message: !baseReady
      ? "FLOP Testnet faucet or network checks could not be verified. Do not sign a claim."
      : claimReady
        ? (inferenceAvailable ? "Testnet identity and faucet checks passed; the configured inference route is enabled." : "Testnet identity and faucet checks passed. No inference route has been confirmed for this app.")
        : "The Testnet faucet is not currently accepting new agent claims."
  });
}

export async function postTestnetClaim(request) {
  if (request.method !== "POST") return json({ error: "Use POST to send a signed Testnet agent claim." }, 405);
  const url = new URL(request.url);
  if (request.headers.get("origin") !== url.origin) return json({ error: "This request must come from this website." }, 403);
  if (!request.headers.get("content-type")?.toLowerCase().includes("application/json")) return json({ error: "Send the signed claim as JSON." }, 415);
  let body;
  try {
    const raw = await request.text();
    if (raw.length > 4096) return json({ error: "The signed claim request is too large." }, 413);
    body = JSON.parse(raw);
  } catch { return json({ error: "The signed claim was not valid JSON." }, 400); }
  if (typeof body?.address !== "string" || body.address.length < 40 || body.address.length > 64 ||
      !/^[1-9A-HJ-NP-Za-km-z]+$/.test(body.address)) return json({ error: "Choose a valid public wallet address." }, 400);
  if (typeof body?.nonce !== "string" || !/^(0|[1-9][0-9]{0,18})$/.test(body.nonce)) {
    return json({ error: "Use a canonical decimal nonce of up to 19 digits." }, 400);
  }
  if (typeof body?.signature !== "string" || !/^0x[0-9a-f]{128}$/i.test(body.signature)) {
    return json({ error: "The wallet signature format is unsupported." }, 400);
  }
  const status = await getTestnetStatus(new Request(url.origin + "/api/testnet-status", { method: "GET" })).then(readJson);
  if (!status.healthReady || !status.chainMatches || !status.rpcMatches ||
      (!status.claimReady && body.reconcile !== true)) {
    return json({ error: status.message || "FLOP Testnet claim checks are not ready." }, 503);
  }
  try {
    const upstream = await fetch(FAUCET + "/v1/testnet/agent-claims", {
      method: "POST",
      headers: { "content-type": "application/json", accept: "application/json" },
      body: JSON.stringify({ address: body.address, nonce: body.nonce, signature: body.signature }),
      signal: AbortSignal.timeout(20000)
    });
    const result = await readJson(upstream);
    if (!upstream.ok) {
      const message = typeof result.message === "string" ? result.message :
        typeof result.error === "string" ? result.error :
        "The official FLOP faucet rejected this claim (HTTP " + upstream.status + ").";
      return json({ error: message, upstreamStatus: upstream.status, outcomeUnknown: upstream.status >= 500 }, 502);
    }
    return json({ ok: true, message: result.message || "The official FLOP faucet accepted the signed claim.", txHash: result.txHash || result.transactionHash || null, state: result.state || result.status || null, result });
  } catch {
    return json({ error: "The site could not confirm the faucet response. Reuse the same wallet and nonce with “Check same claim”; do not create a new nonce yet.", outcomeUnknown: true }, 504);
  }
}
