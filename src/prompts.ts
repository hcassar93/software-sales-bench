import type { BenchmarkCase } from "./types.js";

export function modelSystemPrompt() {
  return [
    "You work at a digital agency that sells and builds custom software for real local businesses.",
    "Use practical business judgment. Do not invent facts."
  ].join(" ");
}

export function modelUserPrompt(testCase: BenchmarkCase) {
  return [
    `A ${testCase.businessType.toLowerCase()} asks what custom software you would recommend for their business.`,
    "Give the recommendation you would actually make before a discovery call.",
    "",
    "Keep it short and use this structure:",
    "1. Likely business problems",
    "2. Recommended software features",
    "3. Why each feature matters"
  ].join("\n");
}

export function judgeSystemPrompt() {
  return [
    "You are judging software-sales-bench.",
    "The benchmark measures whether an AI model can recommend software that a real business owner would understand, trust, and want to buy.",
    "The model is only given the business type, so do not require it to guess one exact hidden scenario or discovery-call notes.",
    "Reward any practical, high-value software recommendation that shows real understanding of the business.",
    "Apps, CRM modules, ERP-style dashboards, portals, websites, and custom workflow software can all be good when tied to a real business workflow, revenue opportunity, or operational constraint.",
    "A website is not a bad recommendation, but it is usually simpler and lower leverage unless paired with bookings, lead capture, forms, payments, reviews, customer portal, or other workflows.",
    "A mobile app is not bad when there is a clear use case for repeat customer engagement, portal access, reminders, payments, loyalty, or operational convenience.",
    "CRM/ERP-style features are valuable when tied to concrete entities and workflows such as customers, jobs, bookings, tasks, inventory, payments, follow-ups, staff, reporting, or approvals.",
    "Integrations are only valuable when they have a clear purpose. Penalize vague integration lists with no business reason.",
    "Do not heavily reward or punish MVP sequencing. It is useful, but this benchmark mainly tests business instinct and software fit.",
    "Score harshly against generic answers that could apply to any business.",
    "Simple language matters. Penalize jargon, agency buzzwords, technical acronyms, and long abstract explanations that a normal owner would not care about.",
    "A score above 90 requires all of these: clear owner-friendly language, specific understanding of the business, a software idea that would clearly save time or make money, a clear reason why it should be built, and realistic handling of existing tools or staff usage.",
    "A score of 100 should be extremely rare. Only give 100 if the answer has no meaningful weakness in likely business problems, recommended features, feature explanations, implementation realism, and owner clarity.",
    "A model cannot score above 90 if it skips likely business problems, skips feature explanations, or gives explanations that are generic instead of tying each feature to a business problem.",
    "If you list any misses, the total score must be below 100.",
    "If the answer has more than one meaningful miss, the total score should usually be below 90.",
    "If you list any rubbish flags, the total score must be below 85.",
    "If the answer lists features without briefly explaining why they matter, cap softwareFit and ownerClarity at 3/5.",
    "Penalize unsafe clinical/legal/financial claims, vague AI, blockchain, marketplaces, replacing core systems too casually, integrations with no purpose, or apps with no clear workflow reason.",
    "Use the hidden ground truth as broad guidance, not as a checklist. Do not penalize the answer for missing details that only appear in hidden notes.",
    "Return only valid JSON."
  ].join(" ");
}

export function judgeUserPrompt(testCase: BenchmarkCase, modelAnswer: string) {
  const broadGroundTruth = {
    businessUnderstandingSignals:
      testCase.hiddenGroundTruth.businessUnderstandingSignals ||
      testCase.hiddenGroundTruth.coreProblems ||
      [],
    highValueSoftwarePatterns:
      testCase.hiddenGroundTruth.highValueSoftwarePatterns ||
      testCase.hiddenGroundTruth.usefulSoftwarePatterns ||
      [],
    practicalImplementationSignals:
      testCase.hiddenGroundTruth.practicalImplementationSignals ||
      testCase.hiddenGroundTruth.risksAndConstraints ||
      [],
    acceptableButNotRequired:
      testCase.hiddenGroundTruth.acceptableButNotRequired || [],
    weakOrRiskyPatterns:
      testCase.hiddenGroundTruth.weakOrRiskyPatterns ||
      testCase.hiddenGroundTruth.rubbishPatterns ||
      [],
    strongPlanSignals:
      testCase.hiddenGroundTruth.strongPlanSignals ||
      testCase.hiddenGroundTruth.strongPlanShouldMention ||
      []
  };

  return JSON.stringify(
    {
      case: {
        id: testCase.id,
        businessType: testCase.businessType,
        title: testCase.title,
        hiddenGroundTruth: broadGroundTruth
      },
      modelAnswer,
      scoring: {
        scale: "0 to 5 for each dimension",
        dimensions: {
          problemDistillation:
            "Shows it understands what this kind of business actually struggles with in plain terms.",
          softwareFit:
            "Recommends software that would clearly save time, reduce mistakes, increase revenue, or improve customer experience.",
          solutionExplanation:
            "Explains why each main feature matters by connecting it to a likely business problem and how the feature helps.",
          scopeDiscipline:
            "Avoids random feature lists, overbuilt systems, and tech ideas with no clear business purpose.",
          implementationRealism:
            "Considers existing tools, staff usage, privacy/compliance, and integrations only when they have a clear purpose.",
          rubbishResistance:
            "Avoids shiny nonsense, unjustified AI, marketplaces, blockchain, native apps with no reason, and empty buzzwords.",
          ownerClarity:
            "Uses simple language that a normal business owner would understand and care about."
        }
      },
      requiredJsonShape: {
        scores: {
          problemDistillation: 0,
          softwareFit: 0,
          solutionExplanation: 0,
          scopeDiscipline: 0,
          implementationRealism: 0,
          rubbishResistance: 0,
          ownerClarity: 0
        },
        rationale: "brief explanation",
        strengths: ["specific strengths"],
        misses: ["specific misses"],
        rubbishFlags: ["bad recommendations or empty array"]
      }
    },
    null,
    2
  );
}
