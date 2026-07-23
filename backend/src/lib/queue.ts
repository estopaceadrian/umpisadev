type Job = {
  runAt: Date;
  execute: () => Promise<void>;
};

const jobs: Job[] = [];

export function scheduleJob(runAt: Date, execute: () => Promise<void>) {
  jobs.push({ runAt, execute });
}

export function drainDueJobs() {
  const now = new Date();
  for (let i = jobs.length - 1; i >= 0; i -= 1) {
    const job = jobs[i];
    if (job.runAt <= now) {
      jobs.splice(i, 1);
      job.execute().catch((error) => console.error('job-failed', error));
    }
  }
}
