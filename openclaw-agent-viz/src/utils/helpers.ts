import { AgentEvent, VizNode, VizEdge, VizNodeType, VizEdgeType, VizNodeStatus } from '../types';

export function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}

export function agentEventToVizNode(event: AgentEvent): VizNode {
  const typeMap: Record<string, VizNodeType> = {
    'start': 'agent',
    'tool_call': 'tool',
    'tool_result': 'tool',
    'response': 'response',
    'error': 'error',
    'end': 'agent'
  };

  const statusMap: Record<string, VizNodeStatus> = {
    'start': 'running',
    'tool_call': 'running',
    'tool_result': 'completed',
    'response': 'completed',
    'error': 'error',
    'end': 'completed'
  };

  return {
    id: event.id,
    type: typeMap[event.type] || 'agent',
    label: getNodeLabel(event),
    status: statusMap[event.type] || 'pending',
    timestamp: event.timestamp,
    metadata: {
      tokens: event.data.tokens,
      duration: event.data.duration,
      tool: event.data.tool,
      args: event.data.args,
      result: event.data.result,
      error: event.data.error
    }
  };
}

function getNodeLabel(event: AgentEvent): string {
  switch (event.type) {
    case 'start':
      return `Agent Start: ${event.agentId}`;
    case 'tool_call':
      return `Tool: ${event.data.tool || 'unknown'}`;
    case 'tool_result':
      return `Result: ${event.data.tool || 'unknown'}`;
    case 'response':
      return 'Response Generated';
    case 'error':
      return `Error: ${event.data.error?.substring(0, 50) || 'Unknown'}`;
    case 'end':
      return `Agent End: ${event.agentId}`;
    default:
      return event.type;
  }
}

export function createEdge(sourceId: string, targetId: string, type: VizEdgeType = 'flow'): VizEdge {
  return {
    id: generateId(),
    source: sourceId,
    target: targetId,
    type,
    timestamp: Date.now()
  };
}

export function formatDuration(ms: number): string {
  if (ms < 1000) return `${ms}ms`;
  if (ms < 60000) return `${(ms / 1000).toFixed(1)}s`;
  return `${(ms / 60000).toFixed(1)}m`;
}

export function formatTokens(tokens: number): string {
  if (tokens < 1000) return `${tokens}`;
  return `${(tokens / 1000).toFixed(1)}k`;
}

export function debounce<T extends (...args: any[]) => void>(
  fn: T,
  delay: number
): (...args: Parameters<T>) => void {
  let timeoutId: NodeJS.Timeout;
  return (...args: Parameters<T>) => {
    clearTimeout(timeoutId);
    timeoutId = setTimeout(() => fn(...args), delay);
  };
}

export function throttle<T extends (...args: any[]) => void>(
  fn: T,
  limit: number
): (...args: Parameters<T>) => void {
  let inThrottle = false;
  return (...args: Parameters<T>) => {
    if (!inThrottle) {
      fn(...args);
      inThrottle = true;
      setTimeout(() => inThrottle = false, limit);
    }
  };
}
