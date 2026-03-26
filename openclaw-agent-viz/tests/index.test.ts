import { generateId, agentEventToVizNode, createEdge } from '../src/utils/helpers';
import { AgentEvent } from '../src/types';

describe('Helpers', () => {
  test('generateId should create unique IDs', () => {
    const id1 = generateId();
    const id2 = generateId();
    expect(id1).not.toBe(id2);
    expect(typeof id1).toBe('string');
  });

  test('agentEventToVizNode should convert events correctly', () => {
    const event: AgentEvent = {
      id: 'test-123',
      type: 'tool_call',
      sessionId: 'session-1',
      agentId: 'agent-1',
      timestamp: Date.now(),
      data: {
        tool: 'read_file',
        args: { path: '/test.txt' },
        tokens: 100
      }
    };

    const node = agentEventToVizNode(event);
    expect(node.id).toBe(event.id);
    expect(node.type).toBe('tool');
    expect(node.metadata.tool).toBe('read_file');
    expect(node.metadata.tokens).toBe(100);
  });

  test('createEdge should create valid edges', () => {
    const edge = createEdge('node-1', 'node-2', 'flow');
    expect(edge.source).toBe('node-1');
    expect(edge.target).toBe('node-2');
    expect(edge.type).toBe('flow');
    expect(edge.id).toBeDefined();
  });
});
