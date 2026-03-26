import express from 'express';
import { createServer } from 'http';
import { WebSocketServer, WebSocket } from 'ws';
import path from 'path';
import { logger } from '../utils/logger';
import { CanvasMessage } from '../types';

export class CanvasServer {
  private app: express.Application;
  private server: ReturnType<typeof createServer>;
  private wss: WebSocketServer;
  private port: number;
  private clients: Set<WebSocket> = new Set();

  constructor(port: number) {
    this.port = port;
    this.app = express();
    this.server = createServer(this.app);
    this.wss = new WebSocketServer({ server: this.server, path: '/ws' });
    this.setupRoutes();
    this.setupWebSocket();
  }

  private setupRoutes(): void {
    // Serve static files
    const staticPath = path.join(__dirname, 'static');
    this.app.use(express.static(staticPath));

    // Health check
    this.app.get('/health', (req, res) => {
      res.json({ status: 'ok', clients: this.clients.size });
    });
  }

  private setupWebSocket(): void {
    this.wss.on('connection', (ws: WebSocket) => {
      logger.info('Canvas client connected');
      this.clients.add(ws);

      ws.on('message', (data: Buffer) => {
        try {
          const message: CanvasMessage = JSON.parse(data.toString());
          this.handleClientMessage(ws, message);
        } catch (error) {
          logger.error('Failed to parse client message:', error);
        }
      });

      ws.on('close', () => {
        logger.info('Canvas client disconnected');
        this.clients.delete(ws);
      });

      ws.on('error', (error) => {
        logger.error('Canvas WebSocket error:', error);
        this.clients.delete(ws);
      });

      // Send initial ping
      ws.send(JSON.stringify({ type: 'pong' }));
    });
  }

  private handleClientMessage(ws: WebSocket, message: CanvasMessage): void {
    switch (message.type) {
      case 'interaction':
        // Handle client interactions
        logger.debug('Client interaction:', message.action, message.target);
        break;
      case 'ping':
        ws.send(JSON.stringify({ type: 'pong' }));
        break;
    }
  }

  broadcast(message: CanvasMessage): void {
    const data = JSON.stringify(message);
    this.clients.forEach(client => {
      if (client.readyState === WebSocket.OPEN) {
        client.send(data);
      }
    });
  }

  async start(): Promise<void> {
    return new Promise((resolve, reject) => {
      this.server.listen(this.port, () => {
        logger.info(`Canvas server started on port ${this.port}`);
        resolve();
      });

      this.server.on('error', (error) => {
        logger.error('Canvas server error:', error);
        reject(error);
      });
    });
  }

  async stop(): Promise<void> {
    return new Promise((resolve) => {
      // Close all client connections
      this.clients.forEach(client => {
        client.close();
      });
      this.clients.clear();

      // Close server
      this.server.close(() => {
        logger.info('Canvas server stopped');
        resolve();
      });
    });
  }

  getClientCount(): number {
    return this.clients.size;
  }
}
