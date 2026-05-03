export type EventAttributes = Record<string, string | number | boolean | null | undefined>;

export const eventNames = {
  httpRequestStarted: "http.request.started",
  httpRequestCompleted: "http.request.completed",
  httpRequestFailed: "http.request.failed",
  healthChecked: "health.checked",
  authSessionResolved: "auth.session.resolved",
  dashboardRequested: "dashboard.requested",
  assistantConversationsRequested: "assistant.conversations.requested",
  assistantQuery: "assistant.query",
  reportRead: "report.read",
  exportCreated: "export.created",
  exportRead: "export.read",
  exportDownloaded: "export.downloaded",
  agentWorkflowStarted: "agent.workflow.started",
  agentSpecialistSelected: "agent.specialist.selected"
} as const;

export type EventName = (typeof eventNames)[keyof typeof eventNames];

export type ObservabilityEvent = {
  traceId: string;
  name: string;
  at: string;
  attributes: EventAttributes;
};

export interface EventSink {
  record(event: ObservabilityEvent): void;
}

export class ConsoleEventSink implements EventSink {
  record(event: ObservabilityEvent): void {
    console.log(JSON.stringify(event));
  }
}

export class InMemoryEventSink implements EventSink {
  private readonly events: ObservabilityEvent[] = [];

  record(event: ObservabilityEvent): void {
    this.events.push(event);
  }

  list(): ObservabilityEvent[] {
    return [...this.events];
  }
}

export type TraceContext = {
  traceId: string;
  record: (name: string, attributes?: EventAttributes) => void;
};

export function recordEvent(
  trace: TraceContext | undefined,
  name: EventName,
  attributes: EventAttributes = {}
): void {
  trace?.record(name, attributes);
}

type CreateTraceContextOptions = {
  sink: EventSink;
  traceId: string;
  now?: () => string;
};

export function createTraceContext({
  sink,
  traceId,
  now = () => new Date().toISOString()
}: CreateTraceContextOptions): TraceContext {
  return {
    traceId,
    record(name, attributes = {}) {
      sink.record({
        traceId,
        name,
        at: now(),
        attributes
      });
    }
  };
}
