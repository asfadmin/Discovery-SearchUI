import { HarmonyJob } from '@models';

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
