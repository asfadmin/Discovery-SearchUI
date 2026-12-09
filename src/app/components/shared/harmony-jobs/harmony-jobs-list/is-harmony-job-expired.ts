import { HarmonyJob } from '@models';

export const isHarmonyJobExpired = (job: HarmonyJob | null) => {
  if (!job?.dataExpiration) {
    return false;
  }

  const now: Date = new Date();

  return new Date(job.dataExpiration).getTime() <= now.getTime();
};
