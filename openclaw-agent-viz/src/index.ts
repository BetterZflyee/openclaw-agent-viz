import { GatewayClient } from './gateway-client';
import { CanvasController } from './canvas/controller';
import { config } from './config';
import { logger } from './utils/logger';

export class AgentVizSkill {
  private gateway: GatewayClient;
  private canvas: CanvasController;
  private isRunning: boolean = false;

  constructor() {
    this.gateway = new GatewayClient();
    this.canvas = new CanvasController(this.gateway);
    this.setupCommandHandlers();
  }

  private setupCommandHandlers(): void {
    // Handle visualize commands from Gateway
    this.gateway.on('method', (method: string, params: any) => {
      if (method === 'skill.command') {
        const command = params?.command;
        this.handleCommand(command, params);
      }
    });
  }

  private async handleCommand(command: string, params: any): Promise<void> {
    switch (command) {
      case 'visualize':
      case 'visualize.workflow':
      case 'visualize.agents':
      case 'visualize.timeline':
      case 'visualize.metrics':
        await this.startVisualization();
        break;
      case 'visualize.close':
        await this.stopVisualization();
        break;
      default:
        logger.warn('Unknown command:', command);
    }
  }

  private async startVisualization(): Promise<void> {
    if (!this.isRunning) {
      await this.canvas.start();
      this.isRunning = true;
    }
    await this.canvas.pushCanvas();
    logger.info('Visualization started');
  }

  private async stopVisualization(): Promise<void> {
    if (this.isRunning) {
      await this.canvas.stop();
      this.isRunning = false;
      logger.info('Visualization stopped');
    }
  }

  async start(): Promise<void> {
    try {
      // Connect to Gateway
      await this.gateway.connect();
      
      // Subscribe to all sessions
      await this.gateway.subscribeToSessions();
      
      logger.info('AgentVizSkill started successfully');
    } catch (error) {
      logger.error('Failed to start AgentVizSkill:', error);
      throw error;
    }
  }

  async stop(): Promise<void> {
    await this.stopVisualization();
    this.gateway.disconnect();
    logger.info('AgentVizSkill stopped');
  }

  getStats() {
    return {
      isRunning: this.isRunning,
      gatewayConnected: this.gateway.isConnected(),
      ...this.canvas.getStats()
    };
  }
}

// Export for OpenClaw Skill system
export default AgentVizSkill;

// Auto-start if run directly
if (require.main === module) {
  const skill = new AgentVizSkill();
  skill.start().catch(error => {
    logger.error('Failed to start skill:', error);
    process.exit(1);
  });

  // Graceful shutdown
  process.on('SIGINT', async () => {
    await skill.stop();
    process.exit(0);
  });
}
