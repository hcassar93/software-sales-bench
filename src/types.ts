export type BenchmarkCase = {
  id: string;
  businessType: string;
  title: string;
  notes: string;
  hiddenGroundTruth: HiddenGroundTruth;
};

export type HiddenGroundTruth = {
  businessUnderstandingSignals?: string[];
  highValueSoftwarePatterns?: string[];
  practicalImplementationSignals?: string[];
  acceptableButNotRequired?: string[];
  weakOrRiskyPatterns?: string[];
  strongPlanSignals?: string[];
  coreProblems?: string[];
  usefulSoftwarePatterns?: string[];
  processOrPolicyNeeds?: string[];
  risksAndConstraints?: string[];
  rubbishPatterns?: string[];
  strongPlanShouldMention?: string[];
};

export type ModelConfig = {
  name: string;
  model: string;
  provider?: string;
  reasoning?: {
    effort: "low" | "medium" | "high" | "xhigh";
  };
};

export type ModelAnswer = {
  runId: string;
  caseId: string;
  modelName: string;
  model: string;
  answer: string;
  durationMs: number;
  usage?: Usage;
  error?: string;
};

export type Usage = {
  promptTokens?: number;
  completionTokens?: number;
  totalTokens?: number;
  reasoningTokens?: number;
  totalCost?: number;
  promptCost?: number;
  completionCost?: number;
  promptCostPerToken?: number;
  completionCostPerToken?: number;
};

export type JudgeScores = {
  problemDistillation: number;
  softwareFit: number;
  solutionExplanation: number;
  scopeDiscipline: number;
  implementationRealism: number;
  rubbishResistance: number;
  ownerClarity: number;
};

export type Judgement = {
  runId: string;
  caseId: string;
  modelName: string;
  scores: JudgeScores;
  totalScore: number;
  rationale: string;
  strengths: string[];
  misses: string[];
  rubbishFlags: string[];
  judgeModel: string;
};

export type RunOutput = {
  metadata: {
    benchmark: string;
    timestamp: string;
    models: ModelConfig[];
    cases: string[];
    judgeModel: string;
    runsPerModel: number;
  };
  answers: ModelAnswer[];
  judgements: Judgement[];
};
