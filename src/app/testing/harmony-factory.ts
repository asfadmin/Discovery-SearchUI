import { HarmonyJob } from '@models';

export const buildHarmonyJob = (job?: Partial<HarmonyJob>): HarmonyJob => {
  return {
    createdAt: '',
    dataExpiration: '',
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
    updatedAt: '',
    username: '',
    ...job,
  };
};
