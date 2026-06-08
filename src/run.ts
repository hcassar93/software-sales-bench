import { mkdir, rm, symlink, writeFile } from "node:fs/promises";
import { existsSync } from "node:fs";
import { basename, join } from "node:path";
import { CASES } from "./cases.js";
import {
  BENCHMARK_NAME,
  JUDGE_MODEL,
  MODELS,
  OUTPUT_DIR,
  RUNS_PER_MODEL
} from "./config.js";
import { chatCompletion } from "./openrouter.js";
import {
  judgeSystemPrompt,
  judgeUserPrompt,
  modelSystemPrompt,
  modelUserPrompt
} from "./prompts.js";
import { cappedTotalScore, normalizeScores, safeJsonParse } from "./score.js";
import type { Judgement, ModelAnswer, RunOutput } from "./types.js";

function timestampForPath() {
  return new Date().toISOString().replace(/[:.]/g, "-");
}

async function runModelOnCase(params: {
  runId: string;
  modelName: string;
  model: string;
  reasoning?: { effort: "low" | "medium" | "high" | "xhigh" };
  caseId: string;
  systemPrompt: string;
  userPrompt: string;
}): Promise<ModelAnswer> {
  const start = Date.now();
  try {
    const result = await chatCompletion({
      model: params.model,
      messages: [
        { role: "system", content: params.systemPrompt },
        { role: "user", content: params.userPrompt }
      ],
      maxTokens: 4000,
      reasoning: params.reasoning
    });

    return {
      runId: params.runId,
      caseId: params.caseId,
      modelName: params.modelName,
      model: params.model,
      answer: result.text,
      durationMs: Date.now() - start,
      usage: result.usage
    };
  } catch (error) {
    return {
      runId: params.runId,
      caseId: params.caseId,
      modelName: params.modelName,
      model: params.model,
      answer: "",
      durationMs: Date.now() - start,
      error: error instanceof Error ? error.message : String(error)
    };
  }
}

async function judgeAnswer(answer: ModelAnswer): Promise<Judgement> {
  const testCase = CASES.find((c) => c.id === answer.caseId);
  if (!testCase) throw new Error(`Unknown case: ${answer.caseId}`);

  if (answer.error) {
    return {
      runId: answer.runId,
      caseId: answer.caseId,
      modelName: answer.modelName,
      scores: normalizeScores({}),
      totalScore: 0,
      rationale: `Model run failed: ${answer.error}`,
      strengths: [],
      misses: ["Model run failed"],
      rubbishFlags: [],
      judgeModel: JUDGE_MODEL
    };
  }

  const judged = await chatCompletion({
    model: JUDGE_MODEL,
    messages: [
      { role: "system", content: judgeSystemPrompt() },
      { role: "user", content: judgeUserPrompt(testCase, answer.answer) }
    ],
    maxTokens: 2000,
    responseFormatJson: true
  });

  const parsed = safeJsonParse(judged.text);
  const scores = normalizeScores(parsed.scores || {});

  return {
    runId: answer.runId,
    caseId: answer.caseId,
    modelName: answer.modelName,
    scores,
    totalScore: cappedTotalScore({
      scores,
      misses: parsed.misses,
      rubbishFlags: parsed.rubbishFlags
    }),
    rationale: String(parsed.rationale || ""),
    strengths: Array.isArray(parsed.strengths) ? parsed.strengths.map(String) : [],
    misses: Array.isArray(parsed.misses) ? parsed.misses.map(String) : [],
    rubbishFlags: Array.isArray(parsed.rubbishFlags)
      ? parsed.rubbishFlags.map(String)
      : [],
    judgeModel: JUDGE_MODEL
  };
}

async function main() {
  const timestamp = timestampForPath();
  const outDir = join(OUTPUT_DIR, timestamp);
  await mkdir(outDir, { recursive: true });

  const answers: ModelAnswer[] = [];
  const judgements: Judgement[] = [];
  const systemPrompt = modelSystemPrompt();

  console.log(`${BENCHMARK_NAME}`);
  console.log(`Models: ${MODELS.length}`);
  console.log(`Cases: ${CASES.length}`);
  console.log(`Runs/model/case: ${RUNS_PER_MODEL}`);
  console.log(`Judge: ${JUDGE_MODEL}`);
  console.log("");

  for (const model of MODELS) {
    console.log(`Running ${model.name} (${model.model})`);
    for (const testCase of CASES) {
      for (let runNumber = 1; runNumber <= RUNS_PER_MODEL; runNumber++) {
        const runId = `${model.name}__${testCase.id}__run-${runNumber}`;
        const answer = await runModelOnCase({
          runId,
          modelName: model.name,
          model: model.model,
          reasoning: model.reasoning,
          caseId: testCase.id,
          systemPrompt,
          userPrompt: modelUserPrompt(testCase)
        });
        answers.push(answer);
        await writeFile(
          join(outDir, "answers.partial.json"),
          JSON.stringify(answers, null, 2)
        );

        const judgement = await judgeAnswer(answer);
        judgements.push(judgement);
        await writeFile(
          join(outDir, "judgements.partial.json"),
          JSON.stringify(judgements, null, 2)
        );

        const status = answer.error ? "ERR" : `${judgement.totalScore}/100`;
        console.log(`  ${testCase.id}: ${status}`);
      }
    }
  }

  const output: RunOutput = {
    metadata: {
      benchmark: BENCHMARK_NAME,
      timestamp: new Date().toISOString(),
      models: MODELS,
      cases: CASES.map((c) => c.id),
      judgeModel: JUDGE_MODEL,
      runsPerModel: RUNS_PER_MODEL
    },
    answers,
    judgements
  };

  await writeFile(join(outDir, "run.json"), JSON.stringify(output, null, 2));
  await writeFile(join(OUTPUT_DIR, "latest-run-path.txt"), outDir);

  const latest = join(OUTPUT_DIR, "latest");
  if (existsSync(latest)) await rm(latest, { recursive: true, force: true });
  await symlink(basename(outDir), latest, "dir");

  console.log("");
  console.log(`Saved: ${outDir}/run.json`);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
