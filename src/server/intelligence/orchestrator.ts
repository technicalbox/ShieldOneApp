export interface StageVerdict {
  confidence: number;
  verdict: "safe" | "suspicious" | "fraud" | "unknown";
  reasoning: string;
  decision: "STOP" | "CONTINUE" | "ESCALATE";
}

export interface ExplainabilityRecord {
  stage: string;
  executed: boolean;
  verdict: StageVerdict | null;
  skipReason?: string;
  executionTimeMs: number;
}

export class IntelligenceOrchestrator {
  private executionChain: ExplainabilityRecord[] = [];
  private startTime = Date.now();

  recordStageStart(stageName: string) {
    // Used for performance tracking
  }

  recordStageResult(stageName: string, verdict: StageVerdict, executionTimeMs: number) {
    this.executionChain.push({
      stage: stageName,
      executed: true,
      verdict,
      executionTimeMs,
    });
  }

  recordStageSkip(stageName: string, reason: string) {
    this.executionChain.push({
      stage: stageName,
      executed: false,
      verdict: null,
      skipReason: reason,
      executionTimeMs: 0,
    });
  }

  getExplainabilityReport() {
    return {
      totalTimeMs: Date.now() - this.startTime,
      chain: this.executionChain,
    };
  }

  /**
   * Evaluates if the current state of the pipeline has reached enough confidence
   * to short-circuit and STOP, or if it needs to ESCALATE directly to AI.
   */
  evaluateState(currentVerdict: StageVerdict): "STOP" | "CONTINUE" | "ESCALATE" {
    return currentVerdict.decision;
  }
}
