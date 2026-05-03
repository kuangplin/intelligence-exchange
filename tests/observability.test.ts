import { describe, expect, it } from "vitest";
import {
  InMemoryEventSink,
  createTraceContext,
  eventNames
} from "../packages/observability/src/index";
import { buildApiApp } from "../apps/api/src/app";
import { buildExecutionPlan, orchestrator } from "../packages/agent-core/src/orchestrator";

describe("observability stack", () => {
  it("emits deterministic workflow events with a fixed trace id", async () => {
    const sink = new InMemoryEventSink();
    const trace = createTraceContext({
      sink,
      traceId: "trace-test-001",
      now: () => "2026-04-22T00:00:00.000Z"
    });

    const plan = await buildExecutionPlan(
      {
        task_id: "smoke",
        user_goal: "Draft a brief",
        constraints: [],
        context: {}
      },
      trace
    );

    expect(plan.owner).toBe(orchestrator.name);
    expect(plan.trace_id).toBe("trace-test-001");
    expect(sink.list().map((event) => event.name)).toEqual([
      eventNames.agentWorkflowStarted,
      eventNames.agentSpecialistSelected,
      eventNames.agentSpecialistSelected
    ]);
  });

  it("emits stable auth and assistant query events for governed answers", async () => {
    const sink = new InMemoryEventSink();
    const app = buildApiApp({ sink });

    const response = await app.request("/api/assistant/query", {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "x-request-id": "trace-assistant-001",
        "x-demo-user": "acme-partner"
      },
      body: JSON.stringify({
        prompt: "Which promotions had the highest lift?"
      })
    });

    expect(response.status).toBe(200);

    const events = sink.list();
    const authEvent = events.find((event) => event.name === eventNames.authSessionResolved);
    const completedAssistantEvent = events.find(
      (event) =>
        event.name === eventNames.assistantQuery && event.attributes.outcome === "completed"
    );

    expect(authEvent?.attributes.authMethod).toBe("demo_header");
    expect(authEvent?.attributes.sessionId).toBe("session-user-acme-john-smith");
    expect(completedAssistantEvent?.attributes.workflow).toBe("promotions");
    expect(completedAssistantEvent?.attributes.role).toBe("partner");
  });
});
