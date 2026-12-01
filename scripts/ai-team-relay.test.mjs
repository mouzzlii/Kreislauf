import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { test } from "node:test";

const parseDebateCommand = (body) => {
  const match = body.match(/^\/ai-team\s+debate\s+(KREISLAUF|TRAKUNA|SCAN-PROFIT|CHRONOS|INSERAT-PROFI-AI|BOOK-YOUR-COOK|LARA-QUIZ|KI-ARBEITSPLATZ)\s*:\s*([\s\S]+)$/i);
  if (!match) return null;
  const request = match[2].trim();
  return request ? { project: match[1].toUpperCase(), request } : null;
};

test("debate command parser accepts supported projects and rejects malformed commands", () => {
  assert.deepEqual(parseDebateCommand("/ai-team debate SCAN-PROFIT: Prüfe den Scan-Lock"), {
    project: "SCAN-PROFIT",
    request: "Prüfe den Scan-Lock",
  });
  assert.deepEqual(parseDebateCommand("/ai-team debate chronos: Prüfe Room-Migrationen"), {
    project: "CHRONOS",
    request: "Prüfe Room-Migrationen",
  });
  assert.deepEqual(parseDebateCommand("/ai-team debate KI-ARBEITSPLATZ: Prüfe den Offline-Worker"), {
    project: "KI-ARBEITSPLATZ",
    request: "Prüfe den Offline-Worker",
  });
  assert.equal(parseDebateCommand("@ai-team debate [CHRONOS]"), null);
  assert.equal(parseDebateCommand("/ai-team debate UNKNOWN: Test"), null);
  assert.equal(parseDebateCommand("/ai-team debate TRAKUNA:   "), null);
});

test("relay and workflow use the fixed five-model Gateway contract with peer review", async () => {
  const relaySource = await readFile(new URL("./ai-team-relay.mjs", import.meta.url), "utf8");
  const providerSource = await readFile(new URL("./ai-team-providers.mjs", import.meta.url), "utf8");
  const sourceContextSource = await readFile(new URL("./ai-team-source-context.mjs", import.meta.url), "utf8");
  const interopSource = await readFile(new URL("./ai-team-interop.mjs", import.meta.url), "utf8");
  const workflowSource = await readFile(new URL("../.github/workflows/ai-team-communication.yml", import.meta.url), "utf8");
  const ciWorkflowSource = await readFile(new URL("../.github/workflows/ai-team-relay-ci.yml", import.meta.url), "utf8");
  const setup = await readFile(new URL("../AI_TEAM_SETUP.md", import.meta.url), "utf8");

  assert.ok(relaySource.includes("const RELAY_LIVE_ENABLED = false;"));
  const firstRoundStart = relaySource.indexOf("const independentAnalyses = await Promise.allSettled([");
  const peerReviewStart = relaySource.indexOf("const peerReviews = await Promise.allSettled(", firstRoundStart);
  const synthesisStart = relaySource.indexOf("const synthesis = await runPhase", peerReviewStart);
  const firstRound = relaySource.slice(firstRoundStart, peerReviewStart);
  const peerReview = relaySource.slice(peerReviewStart, synthesisStart);
  assert.ok(firstRoundStart >= 0 && peerReviewStart > firstRoundStart && synthesisStart > peerReviewStart);
  for (const phase of ["GPT-Erstanalyse", "Claude-unabhängige Analyse", "Gemini-unabhängige Analyse", "Grok-unabhängige Analyse", "Llama-unabhängige Analyse"]) {
    assert.ok(firstRound.includes(phase), `missing independent first-round phase: ${phase}`);
  }
  assert.ok(firstRound.includes("Promise.allSettled"), "independent first analyses must run concurrently and settle before peer review");
  for (const phase of ["GPT-Gegenprüfung Claude", "Claude-Gegenprüfung Gemini", "Gemini-Gegenprüfung Grok", "Grok-Gegenprüfung Llama", "Llama-Gegenprüfung GPT"]) {
    assert.ok(peerReview.includes(phase), `missing independent peer-review phase: ${phase}`);
  }
  assert.ok(peerReview.includes("Promise.allSettled"), "peer reviews must settle before final synthesis");
  assert.equal((firstRound.match(/runPhase\\(/g) || []).length, 5, "exactly five independent first analyses");
  assert.equal((peerReview.match(/runPhase\\(/g) || []).length, 5, "exactly five independent peer reviews");
  const llamaGate = relaySource.indexOf("if (!LLAMA_ALLOWED_CLASSIFICATIONS.has(dataClassification))");
  assert.ok(llamaGate > 0 && llamaGate < reserve, "Llama classification must be rejected before project context and budget reservation");
  assert.ok(peerReview.includes("redactSensitiveText(analysis).slice(0, 4000)"), "peer analyses must be redacted and bounded before sharing");
  assert.ok(relaySource.includes("publishModelOutput(initial)") && relaySource.includes("publishModelOutput(llamaReview)"), "published model outputs must be redacted and bounded");
  assert.ok(peerReview.includes("redactSensitiveText(analysis).slice(0, 4000)"), "peer analyses must be redacted and bounded before sharing");
  assert.ok(relaySource.includes("LLAMA_ALLOWED_CLASSIFICATIONS"));
  assert.ok(relaySource.includes('"public", "synthetic", "anonymized"'));
  assert.ok(relaySource.includes("if (!LLAMA_ALLOWED_CLASSIFICATIONS.has(dataClassification))"));
  assert.ok(relaySource.includes("publishModelOutput") && relaySource.includes("redactSensitiveText"));

  const mainStart = relaySource.indexOf("async function main()");
  const runtimeGate = relaySource.indexOf("if (!RELAY_LIVE_ENABLED)", mainStart);
  const envValidation = relaySource.indexOf("if (!GITHUB_TOKEN", mainStart);
  const eventRead = relaySource.indexOf("const event = JSON.parse", mainStart);
  assert.ok(mainStart >= 0 && runtimeGate > mainStart && envValidation > runtimeGate && eventRead > runtimeGate,
    "runtime hard gate must stop execution before environment processing and event reads");

  for (const model of ["gpt", "claude", "gemini", "grok", "llama"]) {
    assert.ok(providerSource.includes(`${model}: "vmc/council-${model}"`), `missing fixed ${model} alias`);
    assert.ok(relaySource.includes(`COUNCIL_MODELS.${model}`), `relay does not call ${model}`);
  }
  assert.ok(providerSource.includes("https://ai-gateway.vercel.sh/v1/chat/completions"));
  assert.ok(providerSource.includes("validateGatewayResponseModel"));
  assert.ok(relaySource.includes("validateGatewayResponseModel(data, COUNCIL_MODEL_TARGETS[expectedModel])"));
  assert.ok(relaySource.indexOf("validateGatewayResponseModel(data, COUNCIL_MODEL_TARGETS[expectedModel])") < relaySource.indexOf("extractGatewayText(data)"),
    "resolved model identity must be validated before response text is accepted");
  assert.ok(relaySource.includes("AI_GATEWAY_API_KEY"));
  assert.ok(workflowSource.includes("AI_GATEWAY_API_KEY: ${{ secrets.AI_GATEWAY_API_KEY }}"));
  assert.ok(workflowSource.includes("AI_TEAM_REPO_READ_TOKEN: ${{ secrets.AI_TEAM_REPO_READ_TOKEN }}"));
  for (const workflow of [workflowSource, ciWorkflowSource]) {
    assert.ok(workflow.includes("actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1"));
    assert.ok(workflow.includes("actions/setup-node@249970729cb0ef3589644e2896645e5dc5ba9c38"));
    assert.doesNotMatch(workflow, /actions\/(?:checkout|setup-node)@v[0-9]+/);
  }
  assert.ok(setup.includes("Vercel AI Gateway"));
  assert.ok(setup.includes("Gemini"));
  assert.ok(setup.includes("Grok"));
  assert.ok(setup.includes("Llama"));
  assert.ok(setup.includes("public/synthetic/anonymized"));
  assert.ok(setup.includes("Vercel AI Gateway"));
  assert.ok(setup.includes("AI_GATEWAY_API_KEY"));
  assert.ok(setup.includes("AI_TEAM_REPO_READ_TOKEN"));
  assert.doesNotMatch(setup, /OPENAI_API_KEY|ANTHROPIC_API_KEY|META_MODEL_API_KEY|LLAMA_API_KEY|AI_TEAM_THIRD_PROVIDER/);

  assert.ok(relaySource.includes("const MAX_DAILY_DEBATES = 2;"));
  assert.ok(relaySource.includes("AI_TEAM_BUDGET_CONFIRMED !== \"true\""));
  assert.ok(relaySource.includes("hasUsablePrimaryContext(projectContext)"));
  assert.ok(relaySource.includes("isPublicRepositoryMetadata(meta)"));
  const privateWorkspaceGuard = relaySource.indexOf('if (project === "KI-ARBEITSPLATZ")');
  const repositoryLookup = relaySource.indexOf("const repository = PROJECT_REPOS[project]", privateWorkspaceGuard);
  const metadataRequest = relaySource.indexOf("api(`https://api.github.com/repos/${repo}`", privateWorkspaceGuard);
  assert.ok(privateWorkspaceGuard >= 0 && repositoryLookup > privateWorkspaceGuard && metadataRequest > repositoryLookup,
    "KI-Arbeitsplatz must be blocked before any GitHub repository metadata or content request");
  const excludedRepositoryGuard = relaySource.indexOf("repositories.some(isExcludedRepository)");
  const repositoryList = relaySource.indexOf("const repositories = taskEnvelope");
  assert.ok(relaySource.includes('"mouzzlii/ki-arbeitsplatz"'));
  assert.ok(repositoryList >= 0 && excludedRepositoryGuard > repositoryList && metadataRequest > excludedRepositoryGuard,
    "private KI-Arbeitsplatz repository mappings, including related repositories, must be blocked before metadata access");
  assert.ok(sourceContextSource.includes('primary.visibility === "public"'));
  assert.ok(interopSource.includes('["public", "synthetic", "anonymized"]'));
  const publicVisibilityGuard = relaySource.indexOf("if (!isPublicRepositoryMetadata(meta))");
  const readmeFetch = relaySource.indexOf("/readme?ref=", publicVisibilityGuard);
  const treeFetch = relaySource.indexOf("/git/trees/", publicVisibilityGuard);
  assert.ok(publicVisibilityGuard >= 0 && readmeFetch > publicVisibilityGuard && treeFetch > publicVisibilityGuard,
    "repository visibility must be checked before README/tree/source content is fetched");
  assert.ok(relaySource.includes('reserveDailyDebate(comment.id, taskEnvelope?.idempotencyKey || "")'));
  assert.ok(relaySource.includes("hasTrustedRelayMarker(existing, marker)"));
  assert.ok(relaySource.includes("inspectDailyBudgetPage(comments"));
  assert.ok(relaySource.includes("parseCouncilTaskComment(comment.body)"));
  assert.ok(relaySource.includes("resolveCouncilTaskProject(taskEnvelope, PROJECT_REPOS)"));
  assert.ok(relaySource.includes("taskEnvelope.payload.inputs.commitSha"));
  assert.ok(relaySource.includes("taskEnvelope.payload.constraints.allowedPaths"));

  const contextCheck = relaySource.indexOf("if (!hasUsablePrimaryContext(projectContext))");
  const reserve = relaySource.indexOf('const reservation = await reserveDailyDebate(comment.id, taskEnvelope?.idempotencyKey || "")');
  const firstModelCall = relaySource.indexOf("const independentAnalyses = await Promise.allSettled([");
  assert.ok(contextCheck >= 0 && reserve > contextCheck && firstModelCall > reserve,
    "source context and daily budget must be checked before the first model call");

  assert.doesNotMatch(relaySource, /api\.openai\.com|api\.anthropic\.com|askMeta|META_MODEL_API_KEY|LLAMA_API_KEY/);
  assert.ok(relaySource.includes("parsePublicDebateRequest"));
  assert.ok(relaySource.includes('dataClassification = taskEnvelope.dataClassification'));
  assert.ok(relaySource.includes('request = "Datenklassifikation: " + dataClassification'));
  assert.ok(setup.includes("[public]"));
  assert.ok(workflowSource.includes("false &&"));
  assert.ok(setup.includes("unabhängige Runtime-Sperre"));
  assert.ok(setup.includes("AI_TEAM_BUDGET_CONFIRMED"));
  assert.ok(setup.includes("0 EUR"));
  assert.ok(setup.includes("numerischen Hard Cap"));
});


test("runtime hard stop returns before reading GitHub event data", async () => {
  const relaySource = await readFile(new URL("./ai-team-relay.mjs", import.meta.url), "utf8");
  const mainEntry = relaySource.indexOf("async function main()");
  const runtimeGate = relaySource.indexOf("if (!RELAY_LIVE_ENABLED)", mainEntry);
  const eventRead = relaySource.indexOf("readFile(GITHUB_EVENT_PATH", mainEntry);
  assert.ok(mainEntry >= 0 && runtimeGate > mainEntry && eventRead > runtimeGate,
    "runtime hard-disable must return before reading the event or performing network work");
});

test("structured task runtime and byte limits are enforced in the relay", async () => {
  const relaySource = await readFile(new URL("./ai-team-relay.mjs", import.meta.url), "utf8");
  assert.ok(relaySource.includes("createTaskExecutionBudget"));
  assert.ok(relaySource.includes("taskExecutionBudget.maxInputBytes"));
  assert.ok(relaySource.includes("taskExecutionBudget.maxOutputBytes"));
  assert.ok(relaySource.includes("taskBudgeted: Boolean(taskExecutionBudget)"));
});


test("Gateway response identity and usage metadata are retained for audit", async () => {
  const relaySource = await readFile(new URL("./ai-team-relay.mjs", import.meta.url), "utf8");
  assert.ok(relaySource.includes("validateGatewayResponseModel(data"));
  assert.ok(relaySource.includes("modelAudit.push"));
  assert.ok(relaySource.includes("extractGatewayResponseMetadata(data, model)"));
  assert.ok(relaySource.includes("Verifizierte Gateway-Antwortmetadaten"));
});
