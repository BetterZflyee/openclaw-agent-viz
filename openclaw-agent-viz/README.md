# OpenClaw Agent Visualization

A powerful visualization skill for OpenClaw that provides real-time insights into Agent workflows, multi-agent collaboration, and system metrics.

## Features

- 📊 **Workflow Visualization** - See how Agents process requests step by step
- 🕸️ **Agent Relationship Graph** - Visualize multi-agent collaboration
- 📅 **Timeline View** - Track events chronologically
- 📈 **Metrics Dashboard** - Monitor performance and usage in real-time
- 🔄 **Real-time Updates** - Live WebSocket connection to Gateway
- 🎨 **Interactive UI** - Click, drag, zoom, and explore

## Installation

### Via OpenClaw CLI (Recommended)

```bash
openclaw skills install openclaw-agent-viz
```

### Manual Installation

```bash
git clone https://github.com/yourusername/openclaw-agent-viz.git
cd openclaw-agent-viz
npm install
npm run build
openclaw skills install .
```

## Usage

### Open Visualization

```bash
# Open the visualization dashboard
/visualize

# Or ask the agent
"Show me the Agent visualization"
```

### View Specific Visualizations

```bash
/visualize workflow    # Show workflow diagram
/visualize agents      # Show agent relationship graph
/visualize timeline    # Show event timeline
/visualize metrics     # Show metrics dashboard
```

### Close Visualization

```bash
/visualize close
```

## Configuration

Add to your `~/.openclaw/openclaw.json`:

```json
{
  "skills": {
    "openclaw-agent-viz": {
      "enabled": true,
      "port": 3456,
      "maxNodes": 500,
      "updateInterval": 100,
      "theme": "dark",
      "defaultView": "workflow"
    }
  }
}
```

### Configuration Options

| Option | Type | Default | Description |
|--------|------|---------|-------------|
| `enabled` | boolean | true | Enable/disable the skill |
| `port` | number | 3456 | Port for the visualization server |
| `maxNodes` | number | 500 | Maximum number of nodes to display |
| `updateInterval` | number | 100 | Update interval in milliseconds |
| `theme` | string | "dark" | UI theme ("dark" or "light") |
| `defaultView` | string | "workflow" | Default view on open |

## Development

### Setup

```bash
git clone https://github.com/yourusername/openclaw-agent-viz.git
cd openclaw-agent-viz
npm install
```

### Development Mode

```bash
npm run dev
```

### Build

```bash
npm run build
```

### Test

```bash
npm test
```

### Lint

```bash
npm run lint
```

## Architecture

```
┌─────────────────────────────────────────┐
│           OpenClaw Gateway              │
└──────────────┬──────────────────────────┘
               │ WebSocket
               ▼
┌─────────────────────────────────────────┐
│        AgentVizSkill                    │
│  ┌─────────────┐  ┌─────────────────┐  │
│  │   Gateway   │  │   Canvas        │  │
│  │   Client    │◄─┤   Controller    │  │
│  └─────────────┘  └────────┬────────┘  │
└────────────────────────────┼───────────┘
                             │ WebSocket
                             ▼
┌─────────────────────────────────────────┐
│        Browser (Canvas/A2UI)            │
│  ┌─────────┐ ┌─────────┐ ┌──────────┐  │
│  │ Workflow│ │ Agents  │ │ Timeline │  │
│  │  View   │ │  Graph  │ │   View   │  │
│  └─────────┘ └─────────┘ └──────────┘  │
└─────────────────────────────────────────┘
```

## Requirements

- Node.js >= 18.0.0
- OpenClaw >= 2026.3.0

## License

MIT

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## Support

For issues and feature requests, please use the GitHub Issues page.
