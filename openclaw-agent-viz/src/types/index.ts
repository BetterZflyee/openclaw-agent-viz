// Agent 事件类型
export type AgentEventType = 
  | 'start' 
  | 'tool_call' 
  | 'tool_result' 
  | 'response' 
  | 'error' 
  | 'end';

export interface AgentEvent {
  id: string;
  type: AgentEventType;
  sessionId: string;
  agentId: string;
  parentAgentId?: string;
  timestamp: number;
  data: {
    tool?: string;
    args?: Record<string, any>;
    result?: any;
    error?: string;
    message?: string;
    tokens?: number;
    duration?: number;
  };
}

// 可视化节点类型
export type VizNodeType = 'user' | 'agent' | 'tool' | 'response' | 'error';
export type VizNodeStatus = 'pending' | 'running' | 'completed' | 'error';

export interface VizNode {
  id: string;
  type: VizNodeType;
  label: string;
  status: VizNodeStatus;
  timestamp: number;
  metadata: {
    tokens?: number;
    duration?: number;
    tool?: string;
    args?: Record<string, any>;
    result?: any;
    error?: string;
  };
  position?: { x: number; y: number };
}

// 可视化边类型
export type VizEdgeType = 'flow' | 'call' | 'return' | 'error';

export interface VizEdge {
  id: string;
  source: string;
  target: string;
  type: VizEdgeType;
  label?: string;
  timestamp: number;
}

// 视图类型
export type ViewType = 'workflow' | 'agents' | 'timeline' | 'metrics';

// 指标数据
export interface MetricsData {
  activeSessions: number;
  totalRequests: number;
  avgResponseTime: number;
  totalTokens: number;
  errorRate: number;
  recentEvents: AgentEvent[];
  timestamp: number;
}

// Skill 配置
export interface SkillConfig {
  enabled: boolean;
  port: number;
  maxNodes: number;
  updateInterval: number;
  theme: 'dark' | 'light';
  defaultView: ViewType;
}

// Gateway 消息
export interface GatewayMessage {
  method?: string;
  params?: Record<string, any>;
  id?: string | number;
}

// Canvas 消息
export interface CanvasMessage {
  type: 'update' | 'interaction' | 'ping' | 'pong';
  view?: ViewType;
  data?: VizNode[] | VizEdge[] | MetricsData;
  action?: string;
  target?: string;
  params?: Record<string, any>;
}

// 会话信息
export interface SessionInfo {
  id: string;
  agentId: string;
  status: 'active' | 'inactive' | 'error';
  startTime: number;
  lastActivity: number;
  eventCount: number;
}
