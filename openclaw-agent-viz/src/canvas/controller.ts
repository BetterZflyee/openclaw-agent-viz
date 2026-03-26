import { CanvasServer } from './server';
import { GatewayClient } from '../gateway-client';
import { config } from '../config';
import { logger } from '../utils/logger';
import { AgentEvent, VizNode, VizEdge, ViewType, MetricsData, CanvasMessage } from '../types';
import { agentEventToVizNode, createEdge, debounce } from '../utils/helpers';

export class CanvasController {
  private server: CanvasServer;
  private gateway: GatewayClient;
  private events: AgentEvent[] = [];
  private nodes: Map<string, VizNode> = new Map();
  private edges: Map<string, VizEdge> = new Map();
  private sessions: Map<string, { startTime: number; eventCount: number }> = new Map();
  private metrics: MetricsData;
  private updateInterval: NodeJS.Timeout | null = null;

  constructor(gateway: GatewayClient) {
    this.gateway = gateway;
    this.server = new CanvasServer(config.getPort());
    this.metrics = this.initializeMetrics();
    this.setupEventHandlers();
  }

  private initializeMetrics(): MetricsData {
    return {
      activeSessions: 0,
      totalRequests: 0,
      avgResponseTime: 0,
      totalTokens: 0,
      errorRate: 0,
      recentEvents: [],
      timestamp: Date.now()
    };
  }

  private setupEventHandlers(): void {
    this.gateway.on('agentEvent', (event: AgentEvent) => {
      this.handleAgentEvent(event);
    });

    // Debounced update to batch rapid events
    const debouncedUpdate = debounce(() => {
      this.broadcastUpdate();
    }, config.getUpdateInterval());

    this.gateway.on('agentEvent', () => {
      debouncedUpdate();
    });
  }

  private handleAgentEvent(event: AgentEvent): void {
    // Store event
    this.events.push(event);
    
    // Trim old events
    const maxEvents = config.getMaxNodes() * 2;
    if (this.events.length > maxEvents) {
      this.events = this.events.slice(-maxEvents);
    }

    // Convert to viz node
    const node = agentEventToVizNode(event);
    this.nodes.set(node.id, node);

    // Create edge from previous event in same session
    const sessionEvents = this.events.filter(e => e.sessionId === event.sessionId);
    if (sessionEvents.length > 1) {
      const prevEvent = sessionEvents[sessionEvents.length - 2];
      const edge = createEdge(prevEvent.id, event.id, this.getEdgeType(event));
      this.edges.set(edge.id, edge);
    }

    // Update session tracking
    if (!this.sessions.has(event.sessionId)) {
      this.sessions.set(event.sessionId, { startTime: event.timestamp, eventCount: 0 });
    }
    const session = this.sessions.get(event.sessionId)!;
    session.eventCount++;

    // Update metrics
    this.updateMetrics(event);
  }

  private getEdgeType(event: AgentEvent): 'flow' | 'call' | 'return' | 'error' {
    switch (event.type) {
      case 'tool_call':
        return 'call';
      case 'tool_result':
        return 'return';
      case 'error':
        return 'error';
      default:
        return 'flow';
    }
  }

  private updateMetrics(event: AgentEvent): void {
    this.metrics.activeSessions = this.sessions.size;
    this.metrics.totalRequests = this.events.filter(e => e.type === 'start').length;
    this.metrics.totalTokens += event.data.tokens || 0;
    
    const errorCount = this.events.filter(e => e.type === 'error').length;
    this.metrics.errorRate = this.events.length > 0 ? errorCount / this.events.length : 0;

    // Calculate average response time
    const completedEvents = this.events.filter(e => e.data.duration);
    if (completedEvents.length > 0) {
      const totalDuration = completedEvents.reduce((sum, e) => sum + (e.data.duration || 0), 0);
      this.metrics.avgResponseTime = Math.round(totalDuration / completedEvents.length);
    }

    // Update recent events
    this.metrics.recentEvents = this.events.slice(-20);
    this.metrics.timestamp = Date.now();
  }

  private broadcastUpdate(): void {
    const views: ViewType[] = ['workflow', 'agents', 'timeline', 'metrics'];
    
    views.forEach(view => {
      const message: CanvasMessage = {
        type: 'update',
        view,
        data: this.getViewData(view)
      };
      this.server.broadcast(message);
    });
  }

  private getViewData(view: ViewType): any {
    const nodes = Array.from(this.nodes.values());
    const edges = Array.from(this.edges.values());

    switch (view) {
      case 'workflow':
        return { nodes, edges };
      case 'agents':
        return { nodes, edges };
      case 'timeline':
        return { nodes };
      case 'metrics':
        return { metrics: this.metrics };
      default:
        return { nodes, edges };
    }
  }

  async start(): Promise<void> {
    await this.server.start();
    
    // Start periodic updates
    this.updateInterval = setInterval(() => {
      this.broadcastUpdate();
    }, 1000);

    logger.info('Canvas controller started');
  }

  async stop(): Promise<void> {
    if (this.updateInterval) {
      clearInterval(this.updateInterval);
      this.updateInterval = null;
    }
    
    await this.server.stop();
    logger.info('Canvas controller stopped');
  }

  async pushCanvas(): Promise<void> {
    const url = `http://localhost:${config.getPort()}`;
    await this.gateway.pushCanvas(url, 'OpenClaw Agent Visualization');
  }

  getStats(): { events: number; nodes: number; edges: number; sessions: number } {
    return {
      events: this.events.length,
      nodes: this.nodes.size,
      edges: this.edges.size,
      sessions: this.sessions.size
    };
  }
}
