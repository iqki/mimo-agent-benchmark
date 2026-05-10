/**
 * Benchmark Runner
 *
 * Orchestrates benchmark execution across scenarios and iterations.
 */

import { scenarios } from '../scenarios/index.js';
import { LatencyProfiler } from '../../profiler/latency/index.js';

export class BenchmarkRunner {
  constructor(config) {
    this.config = config;
    this.profiler = new LatencyProfiler();
    this.results = [];
  }

  /**
   * Run all configured scenarios
   */
  async runAll() {
    const scenarioNames = this.config.benchmark.scenarios;
    console.log(`[BenchmarkRunner] Starting ${scenarioNames.length} scenarios...`);

    for (const name of scenarioNames) {
      if (!scenarios[name]) {
        console.warn(`[BenchmarkRunner] Unknown scenario: ${name}, skipping`);
        continue;
      }

      console.log(`\n[BenchmarkRunner] Running scenario: ${name}`);
      const scenarioResults = await this._runScenario(name, scenarios[name]);
      this.results.push({
        scenario: name,
        results: scenarioResults,
      });
    }

    return this.getSummary();
  }

  /**
   * Run a single scenario with all its parameter variations
   */
  async _runScenario(name, scenario) {
    const results = [];
    const { iterations } = scenario.config;

    // Get parameter variations for this scenario
    const variations = this._getVariations(scenario);

    for (const variation of variations) {
      console.log(`  [${name}] Variation: ${JSON.stringify(variation)}`);

      for (let i = 0; i < iterations; i++) {
        console.log(`  [${name}] Iteration ${i + 1}/${iterations}`);

        const prompt = scenario.generatePrompt(variation.value);
        const result = await this.profiler.profile(
          () => this._makeAPICall(prompt),
          {
            scenario: name,
            variation: variation.label,
            iteration: i,
          }
        );

        const evaluation = scenario.evaluate(result);
        results.push({
          ...result,
          evaluation,
        });
      }
    }

    return results;
  }

  _getVariations(scenario) {
    switch (scenario.name) {
      case 'Long Context Stress Test':
        return scenario.config.targetTokens.map(t => ({
          label: `${t / 1000}K tokens`,
          value: t,
        }));
      case 'Multi-Tool Orchestration':
        return scenario.config.toolCounts.map(c => ({
          label: `${c} tools`,
          value: c,
        }));
      case 'Complex Planning & Reasoning':
        return scenario.config.complexityLevels.map(s => ({
          label: `${s}-step plan`,
          value: s,
        }));
      default:
        return [{ label: 'default', value: null }];
    }
  }

  async _makeAPICall(prompt) {
    // TODO: Implement actual MiMo API call with streaming
    // This is a placeholder that will be replaced with real OpenAI-compatible client
    throw new Error('API call not yet implemented - configure MiMo API credentials in config.json');
  }

  getSummary() {
    const stats = this.profiler.getStats();
    return {
      totalScenarios: this.results.length,
      totalRuns: this.results.reduce((sum, r) => sum + r.results.length, 0),
      stats,
      scenarioSummaries: this.results.map(r => ({
        name: r.scenario,
        count: r.results.length,
        errors: r.results.filter(x => x.error).length,
      })),
    };
  }
}

export default BenchmarkRunner;
