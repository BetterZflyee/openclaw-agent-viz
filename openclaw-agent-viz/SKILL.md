# OpenClaw Agent Visualization

## Description

Visualize OpenClaw Agent workflows, multi-agent collaboration, and real-time metrics through an interactive Canvas interface.

## Usage

```bash
# Open visualization dashboard
/visualize

# Show specific views
/visualize workflow
/visualize agents
/visualize timeline
/visualize metrics

# Close visualization
/visualize close
```

## Configuration

Add to `~/.openclaw/openclaw.json`:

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

## Requirements

- OpenClaw >= 2026.3.0
- Node.js >= 18.0.0

## License

MIT
