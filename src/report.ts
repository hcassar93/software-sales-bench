import { readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { CASES } from "./cases.js";
import { OUTPUT_DIR } from "./config.js";
import { SCORE_WEIGHTS } from "./score.js";
import type { JudgeScores, RunOutput } from "./types.js";

type ModelSummary = {
  modelName: string;
  average: number;
  rubbishRate: number;
  averageCost: number;
  averagePromptTokens: number;
  averageCompletionTokens: number;
  count: number;
  dimensions: JudgeScores;
};

function round(n: number) {
  return Math.round(n * 10) / 10;
}

function roundMoney(n: number) {
  return Math.round(n * 1_000_000) / 1_000_000;
}

function summarize(run: RunOutput): ModelSummary[] {
  const grouped = new Map<string, typeof run.judgements>();
  for (const judgement of run.judgements) {
    const list = grouped.get(judgement.modelName) || [];
    list.push(judgement);
    grouped.set(judgement.modelName, list);
  }

  return [...grouped.entries()]
    .map(([modelName, judgements]) => {
      const dimensions = Object.keys(SCORE_WEIGHTS).reduce((acc, key) => {
        acc[key as keyof JudgeScores] = round(
          judgements.reduce(
            (sum, j) => sum + j.scores[key as keyof JudgeScores],
            0
          ) / judgements.length
        );
        return acc;
      }, {} as JudgeScores);

      const rubbishCases = judgements.filter((j) => j.rubbishFlags.length > 0);

      return {
        modelName,
        average: round(
          judgements.reduce((sum, j) => sum + j.totalScore, 0) /
            judgements.length
        ),
        rubbishRate: round((rubbishCases.length / judgements.length) * 100),
        averageCost: roundMoney(
          run.answers
            .filter((a) => a.modelName === modelName)
            .reduce((sum, a) => sum + (a.usage?.totalCost || 0), 0) /
            judgements.length
        ),
        averagePromptTokens: round(
          run.answers
            .filter((a) => a.modelName === modelName)
            .reduce((sum, a) => sum + (a.usage?.promptTokens || 0), 0) /
            judgements.length
        ),
        averageCompletionTokens: round(
          run.answers
            .filter((a) => a.modelName === modelName)
            .reduce((sum, a) => sum + (a.usage?.completionTokens || 0), 0) /
            judgements.length
        ),
        count: judgements.length,
        dimensions
      };
    })
    .sort((a, b) => b.average - a.average);
}

function htmlEscape(s: string) {
  return s
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function buildReport(run: RunOutput, summaries: ModelSummary[]) {
  const labels = summaries.map((s) => s.modelName);
  const scores = summaries.map((s) => s.average);
  const rubbishRates = summaries.map((s) => s.rubbishRate);
  const costQuality = summaries.map((s) => ({
    x: s.averageCost,
    y: s.average,
    model: s.modelName
  }));
  const modelDetails = summaries.reduce((acc, summary) => {
    acc[summary.modelName] = run.judgements
      .filter((judgement) => judgement.modelName === summary.modelName)
      .map((judgement) => {
        const answer = run.answers.find(
          (a) =>
            a.runId === judgement.runId ||
            (a.modelName === judgement.modelName && a.caseId === judgement.caseId)
        );
        const testCase = CASES.find((c) => c.id === judgement.caseId);
        return {
          caseId: judgement.caseId,
          businessType: testCase?.businessType || judgement.caseId,
          title: testCase?.title || judgement.caseId,
          score: judgement.totalScore,
          scores: judgement.scores,
          rationale: judgement.rationale,
          strengths: judgement.strengths,
          misses: judgement.misses,
          rubbishFlags: judgement.rubbishFlags,
          answer: answer?.answer || "",
          durationMs: answer?.durationMs,
          usage: answer?.usage
        };
      });
    return acc;
  }, {} as Record<string, unknown>);
  const dimensionKeys = Object.keys(SCORE_WEIGHTS) as Array<keyof JudgeScores>;
  const topFive = summaries.slice(0, 5);

  const caseRows = CASES.map((c) => {
    const byCase = run.judgements.filter((j) => j.caseId === c.id);
    const avg = byCase.length
      ? round(byCase.reduce((sum, j) => sum + j.totalScore, 0) / byCase.length)
      : 0;
    return `<tr><td>${htmlEscape(c.id)}</td><td>${htmlEscape(
      c.businessType
    )}</td><td>${htmlEscape(c.title)}</td><td>${avg}</td></tr>`;
  }).join("\n");

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>software-sales-bench results</title>
  <script src="https://cdn.jsdelivr.net/npm/chart.js"></script>
  <style>
    :root {
      color-scheme: light;
      --ink: #17202a;
      --muted: #667085;
      --line: #d9dee7;
      --bg: #f6f7f9;
      --panel: #ffffff;
      --accent: #146c5f;
      --warn: #b54708;
    }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      font-family: Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
      background: var(--bg);
      color: var(--ink);
      line-height: 1.45;
    }
    header {
      padding: 32px 40px 20px;
      background: #fff;
      border-bottom: 1px solid var(--line);
    }
    main { padding: 24px 40px 44px; max-width: 1320px; margin: 0 auto; }
    h1 { margin: 0 0 8px; font-size: 34px; letter-spacing: 0; }
    h2 { margin: 32px 0 14px; font-size: 20px; }
    p { margin: 0; color: var(--muted); max-width: 900px; }
    .stats {
      display: grid;
      grid-template-columns: repeat(4, minmax(0, 1fr));
      gap: 12px;
      margin-top: 22px;
    }
    .stat, .panel {
      background: var(--panel);
      border: 1px solid var(--line);
      border-radius: 8px;
      padding: 16px;
    }
    .stat strong { display: block; font-size: 28px; }
    .stat span { color: var(--muted); font-size: 13px; }
    .grid {
      display: grid;
      grid-template-columns: 1.35fr 1fr;
      gap: 16px;
      align-items: start;
    }
    .chart { min-height: 380px; }
    table {
      width: 100%;
      border-collapse: collapse;
      background: #fff;
      border: 1px solid var(--line);
      border-radius: 8px;
      overflow: hidden;
    }
    th, td {
      text-align: left;
      padding: 10px 12px;
      border-bottom: 1px solid var(--line);
      font-size: 14px;
      vertical-align: top;
    }
    th { background: #eef2f4; font-size: 12px; color: #475467; text-transform: uppercase; letter-spacing: .04em; }
    tr:last-child td { border-bottom: 0; }
    .score { font-weight: 700; color: var(--accent); }
    .warn { color: var(--warn); font-weight: 700; }
    .modal-backdrop {
      position: fixed;
      inset: 0;
      display: none;
      align-items: center;
      justify-content: center;
      padding: 24px;
      background: rgba(17, 24, 39, .52);
      z-index: 10;
    }
    .modal-backdrop.open { display: flex; }
    .modal {
      width: min(1040px, 100%);
      max-height: 88vh;
      overflow: auto;
      background: #fff;
      border-radius: 8px;
      border: 1px solid var(--line);
      box-shadow: 0 24px 80px rgba(17, 24, 39, .28);
    }
    .modal-head {
      position: sticky;
      top: 0;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 16px;
      padding: 16px 18px;
      background: #fff;
      border-bottom: 1px solid var(--line);
    }
    .modal-head h2 { margin: 0; }
    .modal-close {
      border: 1px solid var(--line);
      background: #fff;
      border-radius: 6px;
      padding: 8px 10px;
      cursor: pointer;
    }
    .modal-body { padding: 0 18px 18px; }
    .case-detail {
      padding: 18px 0;
      border-bottom: 1px solid var(--line);
    }
    .case-detail:last-child { border-bottom: 0; }
    .detail-meta {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
      margin: 8px 0 12px;
      color: var(--muted);
      font-size: 13px;
    }
    .pill {
      border: 1px solid var(--line);
      border-radius: 999px;
      padding: 3px 8px;
      background: #f8fafc;
    }
    .detail-grid {
      display: grid;
      grid-template-columns: minmax(0, .9fr) minmax(0, 1.1fr);
      gap: 14px;
    }
    pre.answer {
      white-space: pre-wrap;
      overflow-wrap: anywhere;
      margin: 0;
      padding: 12px;
      background: #f8fafc;
      border: 1px solid var(--line);
      border-radius: 8px;
      font: 13px/1.45 ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", monospace;
    }
    .small-list { margin: 8px 0 0; padding-left: 18px; }
    .empty { color: var(--muted); }
    @media (max-width: 900px) {
      header, main { padding-left: 18px; padding-right: 18px; }
      .stats, .grid, .detail-grid { grid-template-columns: 1fr; }
    }
  </style>
</head>
<body>
  <header>
    <h1>software-sales-bench</h1>
    <p>Benchmarking which AI models best understand real local-business problems and how practical software can help. Run completed ${htmlEscape(
      run.metadata.timestamp
    )}. Judged by ${htmlEscape(run.metadata.judgeModel)}.</p>
    <div class="stats">
      <div class="stat"><strong>${summaries.length}</strong><span>Models</span></div>
      <div class="stat"><strong>${run.metadata.cases.length}</strong><span>Business cases</span></div>
      <div class="stat"><strong>${run.judgements.length}</strong><span>Judged answers</span></div>
      <div class="stat"><strong>${summaries[0]?.average ?? 0}</strong><span>Top score</span></div>
    </div>
  </header>
  <main>
    <div class="grid">
      <section class="panel chart">
        <h2>Leaderboard</h2>
        <canvas id="leaderboard"></canvas>
      </section>
      <section class="panel chart">
        <h2>Rubbish Rate</h2>
        <canvas id="rubbish"></canvas>
      </section>
    </div>

    <section class="panel chart">
      <h2>Cost vs Quality</h2>
      <canvas id="costQuality"></canvas>
    </section>

    <section class="panel chart">
      <h2>Top 5 Dimension Profile</h2>
      <canvas id="dimensions"></canvas>
    </section>

    <h2>Model Scores</h2>
    <table>
      <thead>
        <tr>
          <th>Rank</th>
          <th>Model</th>
          <th>Score</th>
          <th>Rubbish Rate</th>
          <th>Avg Cost</th>
          <th>In Tok</th>
          <th>Out Tok</th>
          <th>Problem</th>
          <th>Fit</th>
          <th>Why</th>
          <th>Scope</th>
          <th>Realism</th>
          <th>Resistance</th>
          <th>Clarity</th>
        </tr>
      </thead>
      <tbody>
        ${summaries
          .map(
            (s, index) => `<tr>
              <td>${index + 1}</td>
              <td>${htmlEscape(s.modelName)}</td>
              <td class="score">${s.average}</td>
              <td class="${s.rubbishRate > 0 ? "warn" : ""}">${s.rubbishRate}%</td>
              <td>$${s.averageCost.toFixed(6)}</td>
              <td>${s.averagePromptTokens}</td>
              <td>${s.averageCompletionTokens}</td>
              <td>${s.dimensions.problemDistillation}</td>
              <td>${s.dimensions.softwareFit}</td>
              <td>${s.dimensions.solutionExplanation}</td>
              <td>${s.dimensions.scopeDiscipline}</td>
              <td>${s.dimensions.implementationRealism}</td>
              <td>${s.dimensions.rubbishResistance}</td>
              <td>${s.dimensions.ownerClarity}</td>
            </tr>`
          )
          .join("\n")}
      </tbody>
    </table>

    <h2>Case Difficulty</h2>
    <table>
      <thead>
        <tr><th>Case</th><th>Business</th><th>Title</th><th>Average Score</th></tr>
      </thead>
      <tbody>${caseRows}</tbody>
    </table>
  </main>
  <div class="modal-backdrop" id="detailBackdrop" role="dialog" aria-modal="true" aria-labelledby="detailTitle">
    <div class="modal">
      <div class="modal-head">
        <h2 id="detailTitle">Model Details</h2>
        <button class="modal-close" id="detailClose" type="button">Close</button>
      </div>
      <div class="modal-body" id="detailBody"></div>
    </div>
  </div>

  <script>
    const labels = ${JSON.stringify(labels)};
    const scores = ${JSON.stringify(scores)};
    const rubbishRates = ${JSON.stringify(rubbishRates)};
    const costQuality = ${JSON.stringify(costQuality)};
    const modelDetails = ${JSON.stringify(modelDetails)};
    const topFive = ${JSON.stringify(topFive)};
    const dimensionKeys = ${JSON.stringify(dimensionKeys)};

    function escapeHtml(value) {
      return String(value ?? '')
        .replaceAll('&', '&amp;')
        .replaceAll('<', '&lt;')
        .replaceAll('>', '&gt;')
        .replaceAll('"', '&quot;')
        .replaceAll("'", '&#039;');
    }

    function formatCost(value) {
      return '$' + Number(value || 0).toFixed(6);
    }

    function renderList(items) {
      if (!items || items.length === 0) return '<p class="empty">None</p>';
      return '<ul class="small-list">' + items.map((item) => '<li>' + escapeHtml(item) + '</li>').join('') + '</ul>';
    }

    function showModelDetails(modelName) {
      const backdrop = document.getElementById('detailBackdrop');
      const title = document.getElementById('detailTitle');
      const body = document.getElementById('detailBody');
      const details = modelDetails[modelName] || [];
      title.textContent = modelName;
      body.innerHTML = details.map((detail) => {
        const usage = detail.usage || {};
        const scores = detail.scores || {};
        return '<section class="case-detail">' +
          '<h3>' + escapeHtml(detail.businessType) + ' - ' + escapeHtml(detail.title) + '</h3>' +
          '<div class="detail-meta">' +
            '<span class="pill">Score: ' + escapeHtml(detail.score) + '</span>' +
            '<span class="pill">Cost: ' + formatCost(usage.totalCost) + '</span>' +
            '<span class="pill">Input tokens: ' + escapeHtml(usage.promptTokens || 0) + '</span>' +
            '<span class="pill">Output tokens: ' + escapeHtml(usage.completionTokens || 0) + '</span>' +
            '<span class="pill">Reasoning tokens: ' + escapeHtml(usage.reasoningTokens || 0) + '</span>' +
          '</div>' +
          '<div class="detail-grid">' +
            '<div>' +
              '<h4>Why The Score</h4>' +
              '<p>' + escapeHtml(detail.rationale) + '</p>' +
              '<h4>Dimension Scores</h4>' +
              '<div class="detail-meta">' +
                Object.entries(scores).map(([key, value]) => '<span class="pill">' + escapeHtml(key) + ': ' + escapeHtml(value) + '/5</span>').join('') +
              '</div>' +
              '<h4>Strengths</h4>' + renderList(detail.strengths) +
              '<h4>Misses</h4>' + renderList(detail.misses) +
              '<h4>Rubbish Flags</h4>' + renderList(detail.rubbishFlags) +
            '</div>' +
            '<div>' +
              '<h4>Model Response</h4>' +
              '<pre class="answer">' + escapeHtml(detail.answer || 'No answer saved.') + '</pre>' +
            '</div>' +
          '</div>' +
        '</section>';
      }).join('');
      backdrop.classList.add('open');
    }

    document.getElementById('detailClose').addEventListener('click', () => {
      document.getElementById('detailBackdrop').classList.remove('open');
    });
    document.getElementById('detailBackdrop').addEventListener('click', (event) => {
      if (event.target.id === 'detailBackdrop') event.currentTarget.classList.remove('open');
    });

    new Chart(document.getElementById('leaderboard'), {
      type: 'bar',
      data: {
        labels,
        datasets: [{ label: 'Business Software Instinct Score', data: scores, backgroundColor: '#146c5f' }]
      },
      options: {
        indexAxis: 'y',
        responsive: true,
        maintainAspectRatio: false,
        scales: { x: { min: 0, max: 100 } },
        plugins: { legend: { display: false } }
      }
    });

    new Chart(document.getElementById('rubbish'), {
      type: 'bar',
      data: {
        labels,
        datasets: [{ label: 'Rubbish Rate %', data: rubbishRates, backgroundColor: '#d97706' }]
      },
      options: {
        indexAxis: 'y',
        responsive: true,
        maintainAspectRatio: false,
        scales: { x: { min: 0, max: 100 } },
        plugins: { legend: { display: false } }
      }
    });

    new Chart(document.getElementById('costQuality'), {
      type: 'scatter',
      data: {
        datasets: [{
          label: 'Models',
          data: costQuality,
          backgroundColor: '#146c5f',
          pointRadius: 6,
          pointHoverRadius: 8
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        parsing: false,
        scales: {
          x: {
            title: { display: true, text: 'Average cost per answer (USD)' },
            ticks: { callback: (value) => '$' + Number(value).toFixed(4) }
          },
          y: {
            min: 0,
            max: 100,
            title: { display: true, text: 'Quality score' }
          }
        },
        plugins: {
          tooltip: {
            callbacks: {
              label: (ctx) => {
                const p = ctx.raw;
                return p.model + ': ' + p.y + ' score, $' + Number(p.x).toFixed(6);
              }
            }
          },
          legend: { display: false }
        },
        onClick: (event, elements) => {
          if (!elements.length) return;
          const point = costQuality[elements[0].index];
          showModelDetails(point.model);
        }
      }
    });

    new Chart(document.getElementById('dimensions'), {
      type: 'radar',
      data: {
        labels: dimensionKeys,
        datasets: topFive.map((m, i) => ({
          label: m.modelName,
          data: dimensionKeys.map((key) => m.dimensions[key]),
          borderWidth: 2,
          fill: false
        }))
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        scales: { r: { min: 0, max: 5, ticks: { stepSize: 1 } } }
      }
    });
  </script>
</body>
</html>`;
}

async function main() {
  const runPath = join(OUTPUT_DIR, "latest", "run.json");
  const raw = await readFile(runPath, "utf-8");
  const run = JSON.parse(raw) as RunOutput;
  const summaries = summarize(run);
  const report = buildReport(run, summaries);

  await writeFile(join(OUTPUT_DIR, "latest", "summary.json"), JSON.stringify(summaries, null, 2));
  await writeFile(join(OUTPUT_DIR, "latest", "report.html"), report);
  console.log(`Report written to ${join(OUTPUT_DIR, "latest", "report.html")}`);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
