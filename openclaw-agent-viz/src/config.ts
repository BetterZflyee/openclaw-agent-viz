import { SkillConfig, ViewType } from './types';
import { logger } from './utils/logger';
import * as path from 'path';
import * as fs from 'fs';

const DEFAULT_CONFIG: SkillConfig = {
  enabled: true,
  port: 3456,
  maxNodes: 500,
  updateInterval: 100,
  theme: 'dark',
  defaultView: 'workflow'
};

export class ConfigManager {
  private config: SkillConfig;
  private configPath: string;

  constructor() {
    this.configPath = this.getConfigPath();
    this.config = this.loadConfig();
  }

  private getConfigPath(): string {
    const homeDir = process.env.HOME || process.env.USERPROFILE || '.';
    return path.join(homeDir, '.openclaw', 'openclaw.json');
  }

  private loadConfig(): SkillConfig {
    try {
      if (!fs.existsSync(this.configPath)) {
        logger.info('Config file not found, using defaults');
        return { ...DEFAULT_CONFIG };
      }

      const content = fs.readFileSync(this.configPath, 'utf-8');
      const parsed = JSON.parse(content);
      
      const skillConfig = parsed.skills?.['openclaw-agent-viz'] || {};
      
      return {
        ...DEFAULT_CONFIG,
        ...skillConfig
      };
    } catch (error) {
      logger.error('Failed to load config:', error);
      return { ...DEFAULT_CONFIG };
    }
  }

  getConfig(): SkillConfig {
    return { ...this.config };
  }

  getPort(): number {
    return this.config.port;
  }

  getMaxNodes(): number {
    return this.config.maxNodes;
  }

  getUpdateInterval(): number {
    return this.config.updateInterval;
  }

  getTheme(): 'dark' | 'light' {
    return this.config.theme;
  }

  getDefaultView(): ViewType {
    return this.config.defaultView;
  }

  isEnabled(): boolean {
    return this.config.enabled;
  }

  reload(): void {
    this.config = this.loadConfig();
    logger.info('Config reloaded');
  }
}

export const config = new ConfigManager();
