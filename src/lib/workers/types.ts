import type {
  DecisionResult,
  IndicatorOutput,
  LanguageOutput,
  NormalizedInput,
} from "../detector/types";
import type { ClientStoreMetadata, ClientStoreStatus } from "../intelligence/client-store";

/* ------------------------------------------------------------------ */
/* Requests (Main Thread -> Worker)                                   */
/* ------------------------------------------------------------------ */

export type WorkerInitRequest = {
  type: "INIT";
  id: string;
  options?: {
    forceSeed?: boolean;
    fallbackToSeedOnError?: boolean;
  };
};

export type WorkerScanRequest = {
  type: "SCAN";
  id: string;
  payload: {
    inputType?: string;
    text?: string;
    url?: string;
  };
};

export type WorkerStatusRequest = {
  type: "STATUS";
  id: string;
};

export type WorkerTerminateRequest = {
  type: "TERMINATE";
  id: string;
};

export type WorkerRequest =
  | WorkerInitRequest
  | WorkerScanRequest
  | WorkerStatusRequest
  | WorkerTerminateRequest;

/* ------------------------------------------------------------------ */
/* Responses (Worker -> Main Thread)                                  */
/* ------------------------------------------------------------------ */

export type WorkerScanResult = {
  normalized: NormalizedInput;
  language: LanguageOutput;
  indicators: IndicatorOutput;
  decision: DecisionResult;
  executionTimeMs: number;
};

export type WorkerReadyResponse = {
  type: "READY";
  id: string;
  metadata: ClientStoreMetadata;
};

export type WorkerScanResponse = {
  type: "SCAN_RESULT";
  id: string;
  payload: WorkerScanResult;
};

export type WorkerStatusResponse = {
  type: "STATUS_RESULT";
  id: string;
  payload: {
    status: ClientStoreStatus;
    counts: {
      keywords: number;
      tlds: number;
      trustedDomains: number;
    };
    loadError: string | null;
  };
};

export type WorkerErrorResponse = {
  type: "ERROR";
  id: string;
  error: string;
  code?: string;
};

export type WorkerResponse =
  | WorkerReadyResponse
  | WorkerScanResponse
  | WorkerStatusResponse
  | WorkerErrorResponse;
