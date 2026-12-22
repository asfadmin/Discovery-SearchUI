import { HarmonyJob, HarmonyLink, HarmonyQueueItem } from '@models';

export const buildHarmonyJob = (job?: Partial<HarmonyJob>): HarmonyJob => {
  const tomorrow = new Date(Date.now() + 24 * 60 * 60 * 1000);
  const yesterday = new Date(Date.now() - 24 * 60 * 60 * 1000);

  return {
    createdAt: yesterday.toISOString(),
    dataExpiration: tomorrow.toISOString(),
    jobID: '',
    labels: [],
    links: [],
    message: '',
    numInputGranules: 1,
    progress: 100,
    request: '',
    serviceName: 'net2cog',
    status: 'successful',
    steps: '',
    updatedAt: yesterday.toISOString(),
    username: '',
    ...job,
  };
};

export const buildExpiredHarmonyJob = (
  job?: Partial<HarmonyJob>,
): HarmonyJob => {
  const yesterday = new Date(Date.now() - 24 * 60 * 60 * 1000);

  return {
    ...buildHarmonyJob(job),
    dataExpiration: yesterday.toISOString(),
  };
};

export const buildLinks = (
  n: number,
  link?: Partial<HarmonyLink>,
): HarmonyLink[] =>
  Array.from({ length: n }, (_, i) => ({
    href: `https://example.com/data/file-${i + 1}.tif`,
    rel: 'data',
    title: `file-${i + 1}.tif`,
    type: 'image/tiff',
    ...(link ?? {}),
  }));

export const buildHarmonyQueueItem = (
  item?: Partial<HarmonyQueueItem>,
): HarmonyQueueItem => {
  return {
    id: '',
    downloadUrl: '',
    name: '',
    ...item,
  };
};
