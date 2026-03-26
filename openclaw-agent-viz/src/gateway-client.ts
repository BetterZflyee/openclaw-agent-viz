import WebSocket from 'ws';
import { AgentEvent, GatewayMessage, SessionInfo } from './types';
import { logger } from './utils/logger';
import { EventEmitter } from 'events';

export class GatewayClient extends EventEmitter {
  private ws: WebSocket | null = null;
  private url: string;
  private reconnectInterval: number = 5000;
  private shouldReconnect: boolean = true;
  private messageId: number = 0;
  private pendingRequests: Map<string | number, { resolve: Function; reject: Function }> = new Map();

  constructor(url: string = 'ws://127.0.0.1:18789') {
    super();
    this.url = url;
  }

  connect(): Promise<void> {
    return new Promise((resolve, reject) => {
      try {
        logger.info(`Connecting to Gateway at ${this.url}`);
        
        this.ws = new WebSocket(this.url);

        this.ws.on('open', () => {
          logger.info('Connected to Gateway');
          this.emit('connected');
          resolve();
        });

        this.ws.on('message', (data: WebSocket.Data) => {
          this.handleMessage(data.toString());
        });

        this.ws.on('close', () => {
          logger.warn('Gateway connection closed');
          this.emit('disconnected');
          
          if (this.shouldReconnect) {
            setTimeout(() => this.connect(), this.reconnectInterval);
          }
        });

        this.ws.on('error', (error) => {
          logger.error('Gateway connection error:', error);
          this.emit('error', error);
          reject(error);
        });

      } catch (error) {
        reject(error);
      }
    });
  }

  disconnect(): void {
    this.shouldReconnect = false;
    if (this.ws) {
      this.ws.close();
      this.ws = null;
    }
  }

  private handleMessage(data: string): void {
    try {
      const message: GatewayMessage = JSON.parse(data);
      
      // Handle responses to pending requests
      if (message.id !== undefined && this.pendingRequests.has(message.id)) {
        const { resolve } = this.pendingRequests.get(message.id)!;
        this.pendingRequests.delete(message.id);
        resolve(message);
        return;
      }

      // Handle events
      if (message.method) {
        this.emit('method', message.method, message.params);
        
        // Emit specific events
        if (message.method.startsWith('agent.')) {
          this.emit('agentEvent', this.convertToAgentEvent(message));
        }
      }

    } catch (error) {
      logger.error('Failed to parse Gateway message:', error);
    }
  }

  private convertToAgentEvent(message: GatewayMessage): AgentEvent {
    return {
      id: `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      type: this.mapEventType(message.method || ''),
      sessionId: message.params?.sessionId || 'unknown',
      agentId: message.params?.agentId || 'unknown',
      timestamp: Date.now(),
      data: message.params || {}
    };
  }

  private mapEventType(method: string): AgentEvent['type'] {
    const typeMap: Record<string, AgentEvent['type']> = {
      'agent.start': 'start',
      'agent.tool': 'tool_call',
      'agent.toolResult': 'tool_result',
      'agent.response': 'response',
      'agent.error': 'error',
      'agent.end': 'end'
    };
    return typeMap[method] || 'start';
  }

  async send(method: string, params?: Record<string, any>): Promise<any> {
    if (!this.ws || this.ws.readyState !== WebSocket.OPEN) {
      throw new Error('Gateway not connected');
    }

    const id = ++this.messageId;
    const message: GatewayMessage = { method, params, id };

    return new Promise((resolve, reject) => {
      this.pendingRequests.set(id, { resolve, reject });
      
      // Timeout after 10 seconds
      setTimeout(() => {
        if (this.pendingRequests.has(id)) {
          this.pendingRequests.delete(id);
          reject(new Error('Request timeout'));
        }
      }, 10000);

      this.ws!.send(JSON.stringify(message));
    });
  }

  async subscribeToSessions(sessionId: string = '*'): Promise<void> {
    await this.send('sessions.subscribe', {
      sessionId,
      events: ['agent.start', 'agent.tool', 'agent.toolResult', 'agent.response', 'agent.error', 'agent.end']
    });
    logger.info(`Subscribed to sessions: ${sessionId}`);
  }

  async pushCanvas(url: string, title: string = 'Agent Visualization'): Promise<void> {
    await this.send('canvas.push', {
      url,
      title,
      mode: 'window'
    });
    logger.info(`Canvas pushed: ${url}`);
  }

  async getSessions(): Promise<SessionInfo[]> {
    const response = await this.send('sessions.list');
    return response.params?.sessions || [];
  }

  isConnected(): boolean {
    return this.ws !== null && this.ws.readyState === WebSocket.OPEN;
  }
}
