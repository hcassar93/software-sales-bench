# Software Sales Bench: Practical Software Sales Benchmark

Most LLMs are good at sounding impressive. That is not the same as being useful.

Ask for software ideas and many models drift toward startup nonsense: the next Uber, but for pets, powered by Bitcoin, delivered by AI. That is not how most software gets sold in the real world.

Real businesses are quieter and more specific. A dental clinic wants fewer missed appointments. A gym wants less class-booking chaos. A cafe wants catering orders to stop falling through the cracks. A construction subcontractor wants site updates, change orders, and timesheets under control.

software-sales-bench asks a simple question:

> Without being led, which models best understand practical business problems and recommend software that would actually help?

It is not a persuasion benchmark. It does not test whether a model can write a slick pitch. It tests whether the model has practical software-agency judgment.

The thesis is simple: if the plan is right, the software will sell.

The benchmark gives models ordinary business types: dental clinics, gyms, cafes, auto repair shops, accounting firms, and construction subcontractors. The model must infer likely business problems, recommend practical software, and briefly explain why each feature matters without drifting into startup nonsense.

## What It Measures

- Business problem distillation
- Practical software fit
- Feature reasoning
- Scope discipline
- Implementation realism
- Rubbish resistance
- Plain-English owner explanation

## Setup

```bash
npm install
```

Set an API key for an OpenAI-compatible gateway. The default base URL is OpenRouter:

```bash
export OPENROUTER_API_KEY="..."
```

`OPENCODE_API_KEY` also works as an alias if that is what you have named the key.

Optional:

```bash
export OPENROUTER_BASE_URL="https://openrouter.ai/api/v1"
export JUDGE_MODEL="openai/gpt-5.4-mini"
export RUNS_PER_MODEL=1
```

## Run

```bash
npm run bench
npm run report
```

Open the generated report:

```bash
open results/latest/report.html
```

## Scoring

Each model answer is judged against broad hidden guidance for that business type. Scores are 0-5 for each dimension and converted to a 100-point total.

The model sees only the business type and the requested output structure, not the hidden rubric.

## Benchmark Philosophy

software-sales-bench tests whether a model has practical software-agency judgment:

- Reward the model for inferring likely business problems from the business type.
- Reward practical software recommendations that would save time, make money, reduce mistakes, or improve customer experience.
- Reward short explanations of why each feature matters.
- Penalize overbuilt, buzzwordy, startup-style nonsense.
- Penalize claims that ignore workflow, staff adoption, compliance, or existing systems.
