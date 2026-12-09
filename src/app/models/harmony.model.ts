export interface HarmonyJobsResp {
  count: number;
  jobs: HarmonyJob[];
  links: HarmonyLink[];
}

export interface HarmonyLink {
  href: string;
  rel: string;
  title: string;
  type: string;
}

export type HarmonyJobStatus =
  | 'ready'
  | 'queued'
  | 'running'
  | 'successful'
  | 'failed'
  | 'canceled'
  | 'warning';

export interface HarmonyJob {
  createdAt: string;
  dataExpiration: string;
  jobID: string;
  labels: string[];
  links: HarmonyLink[];
  message: string;
  numInputGranules: number;
  progress: number;
  request: string;
  serviceName: string;
  status: HarmonyJobStatus;
  steps: string;
  updatedAt: string;
  username: string;
  state?: 'loading' | 'loaded' | 'error';
}

export interface HarmonyPagination {
  first: HarmonyLink;
  prev: HarmonyLink;
  self: HarmonyLink;
  next: HarmonyLink;
  last: HarmonyLink;
}

export interface HarmonyJobParameters {
  collectionID: string;
  variables: string | string[];
  outputCrs?: string;
  granuleName: string;
  format: string;
  forceAsync: boolean;
}
