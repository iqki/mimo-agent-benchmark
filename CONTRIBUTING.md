# Contributing to MiMo Agent Benchmark

Thank you for your interest in contributing! This project aims to improve MiMo-V2.5 performance for the entire Agent developer community.

## How to Contribute

### Benchmark Scenarios
- Add new scenario definitions in `src/benchmark/scenarios/`
- Ensure each scenario has clear metrics and evaluation criteria

### Profiling
- Improve latency measurement accuracy
- Add new profiling dimensions (network, memory, etc.)

### Analysis
- Help identify patterns in benchmark data
- Contribute optimization suggestions

## Development Setup

```bash
git clone https://github.com/iqki/mimo-agent-benchmark.git
cd mimo-agent-benchmark
npm install
cp config/config.example.json config/config.json
# Edit config.json with your credentials
npm run benchmark
```

## Code Style

- Use ES modules (`import`/`export`)
- JSDoc for all public functions
- Keep functions focused and testable

## Pull Request Process

1. Fork the repository
2. Create a feature branch
3. Add tests if applicable
4. Submit PR with clear description of changes
