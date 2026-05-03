import { Agent } from "@openai/agents";
import type {
  AssistantWorkflow,
  ExchangeTask,
  ExecutionPlan
} from "@intelligence-exchange/shared";
import { eventNames, type TraceContext } from "@intelligence-exchange/observability";

export const researchSpecialist = new Agent({
  name: "Research Specialist",
  instructions:
    "Collect evidence, normalize facts, and return a concise structured research summary."
});

export const briefingSpecialist = new Agent({
  name: "Briefing Specialist",
  instructions:
    "Turn structured findings into a concise briefing with assumptions and open questions."
});

export const orchestrator = new Agent({
  name: "Intelligence Exchange Orchestrator",
  instructions:
    "Own the final answer, call specialists for bounded work, and keep assumptions explicit.",
  tools: [
    researchSpecialist.asTool({
      toolName: "research_specialist",
      toolDescription: "Gather and normalize source material."
    }),
    briefingSpecialist.asTool({
      toolName: "briefing_specialist",
      toolDescription: "Prepare an executive-ready brief."
    })
  ]
});

export async function buildExecutionPlan(
  task: ExchangeTask,
  trace?: TraceContext
): Promise<ExecutionPlan> {
  trace?.record(eventNames.agentWorkflowStarted, { task_id: task.task_id });
  trace?.record(eventNames.agentSpecialistSelected, { specialist: "research" });
  trace?.record(eventNames.agentSpecialistSelected, { specialist: "briefing" });

  return {
    owner: orchestrator.name,
    trace_id: trace?.traceId ?? "trace-unset",
    specialists: ["research", "briefing"],
    notes: [
      `task_id=${task.task_id}`,
      "Manager-style orchestration keeps one agent responsible for the final answer.",
      "Replace this stub with a real Runner execution when backend credentials and tools exist."
    ]
  };
}

const workflowMatchers: Array<{
  workflow: Exclude<AssistantWorkflow, "unsupported">;
  keywords: string[];
}> = [
  {
    workflow: "promotions",
    keywords: ["promotion", "promo", "lift", "roi", "incremental sales", "funding"]
  },
  {
    workflow: "inventory",
    keywords: ["inventory", "stockout", "out of stock", "in stock", "supply", "replenishment"]
  },
  {
    workflow: "customers",
    keywords: ["customer", "segment", "loyal", "repeat purchase", "lifetime value", "shopper"]
  },
  {
    workflow: "benchmarking",
    keywords: ["benchmark", "versus", "vs", "category average", "compare"]
  },
  {
    workflow: "reporting",
    keywords: ["report", "export", "download", "summary", "month for my team"]
  },
  {
    workflow: "performance",
    keywords: ["perform", "sales", "brand", "category", "net sales", "units"]
  }
];

export function classifyAssistantWorkflow(prompt: string): AssistantWorkflow {
  const normalizedPrompt = prompt.toLowerCase();

  for (const matcher of workflowMatchers) {
    if (matcher.keywords.some((keyword) => normalizedPrompt.includes(keyword))) {
      return matcher.workflow;
    }
  }

  return "unsupported";
}
