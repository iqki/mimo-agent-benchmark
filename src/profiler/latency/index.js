/**
 * MiMo Latency Profiler
 *
 * Measures TTFT (Time To First Token), TPOT (Time Per Output Token),
 * and E2E latency for MiMo API calls.
 */

export class LatencyProfiler {
  constructor() {
    this.results = [];
  }

  /**
   * Profile a single API call
   * @param {Function} apiCall - Async function that makes the MiMo API call
   * @param {Object} metadata - Additional context (scenario, iteration, etc.)
   * @returns {Object} Profiling results
   */
  async profile(apiCall, metadata = {}) {
    const timestamps = {
      requestStart: null,
      firstToken: null,
      tokens: [],
      responseEnd: null,
    };

    const startTime = performance.now();
    timestamps.requestStart = startTime;

    try {
      // For streaming responses
      const stream = await apiCall();
      let tokenCount = 0;
      let outputText = '';

      for await (const chunk of stream) {
        const now = performance.now();
        const content = chunk.choices?.[0]?.delta?.content;

        if (content) {
          tokenCount++;
          outputText += content;

          if (!timestamps.firstToken) {
            timestamps.firstToken = now;
          }
          timestamps.tokens.push({ index: tokenCount, timestamp: now });
        }
      }

      timestamps.responseEnd = performance.now();

      const result = this._calculateMetrics(timestamps, {
        ...metadata,
        outputLength: outputText.length,
        tokenCount,
      });

      this.results.push(result);
      return result;

    } catch (error) {
      timestamps.responseEnd = performance.now();
      const result = {
        error: error.message,
        totalDuration: timestamps.responseEnd - startTime,
        ...metadata,
      };
      this.results.push(result);
      return result;
    }
  }

  _calculateMetrics(timestamps, metadata) {
    const ttft = timestamps.firstToken
      ? timestamps.firstToken - timestamps.requestStart
      : null;

    const totalDuration = timestamps.responseEnd - timestamps.requestStart;

    // TPOT: average time between tokens (after first token)
    let tpot = null;
    if (timestamps.tokens.length > 1) {
      const tokenIntervals = [];
      for (let i = 1; i < timestamps.tokens.length; i++) {
        tokenIntervals.push(
          timestamps.tokens[i].timestamp - timestamps.tokens[i - 1].timestamp
        );
      }
      tpot = tokenIntervals.reduce((a, b) => a + b, 0) / tokenIntervals.length;
    }

    return {
      ...metadata,
      ttft,
      tpot,
      totalDuration,
      tokenCount: metadata.tokenCount,
      outputLength: metadata.outputLength,
      timestamp: new Date().toISOString(),
    };
  }

  /**
   * Get aggregated statistics from all profiled results
   */
  getStats() {
    if (this.results.length === 0) return null;

    const validResults = this.results.filter(r => !r.error);
    if (validResults.length === 0) return null;

    const ttfts = validResults.map(r => r.ttft).filter(Boolean);
    const tpots = validResults.map(r => r.tpot).filter(Boolean);
    const durations = validResults.map(r => r.totalDuration);

    return {
      count: validResults.length,
      errors: this.results.length - validResults.length,
      ttft: this._percentiles(ttfts),
      tpot: this._percentiles(tpots),
      totalDuration: this._percentiles(durations),
    };
  }

  _percentiles(values) {
    if (values.length === 0) return null;
    const sorted = [...values].sort((a, b) => a - b);
    return {
      p50: sorted[Math.floor(sorted.length * 0.5)],
      p95: sorted[Math.floor(sorted.length * 0.95)],
      p99: sorted[Math.floor(sorted.length * 0.99)],
      min: sorted[0],
      max: sorted[sorted.length - 1],
      mean: sorted.reduce((a, b) => a + b, 0) / sorted.length,
    };
  }

  /**
   * Export results to JSON
   */
  export() {
    return {
      results: this.results,
      stats: this.getStats(),
      exportedAt: new Date().toISOString(),
    };
  }
}

export default LatencyProfiler;
