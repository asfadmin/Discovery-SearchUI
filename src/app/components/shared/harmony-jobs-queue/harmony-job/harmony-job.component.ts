import { DatePipe } from '@angular/common';
import { Component, input, computed, inject, model } from '@angular/core';
import { MatListModule } from '@angular/material/list';
import { TranslatePipe } from '@ngx-translate/core';

import { DatasetChipComponent } from '@components/shared/product-customize-menu/gdal-customize-dialog/gdal-dataset-selector/dataset-info/dataset-chip/dataset-chip.component';
import { HarmonyJob, isHarmonyJobExpired, getDataLinks } from '@models';
import { HarmonyStore } from '@services/harmony/harmonyStore.service';

import { HarmonyJobDetailComponent } from './harmony-job-detail/harmony-job-detail.component';
import { HarmonyJobStatusComponent } from './harmony-job-status/harmony-job-status.component';

@Component({
  selector: 'app-harmony-job',
  imports: [
    DatePipe,
    MatListModule,
    HarmonyJobDetailComponent,
    HarmonyJobStatusComponent,
    DatasetChipComponent,
    TranslatePipe,
  ],
  templateUrl: './harmony-job.component.html',
  styleUrl: './harmony-job.component.scss',
})
export class HarmonyJobComponent {
  job = input.required<HarmonyJob>();
  alwaysShowDetails = input<boolean>(false);
  selectedJobs = model<string[]>([]);

  service = inject(HarmonyStore);

  selected = computed(
    () =>
      Array.isArray(this.selectedJobs()) &&
      this.selectedJobs().includes(this.job().jobID),
  );
  displayDetails = computed(
    () =>
      (this.alwaysShowDetails() || this.selected()) &&
      this.job().status === 'successful' &&
      this.service.jobsByID().has(this.job().jobID),
  );
  isExpired = computed(() => isHarmonyJobExpired(this.job()));
  dataLinks = computed(() => getDataLinks(this.job()));

  async toggle() {
    const job = this.job();

    if (isHarmonyJobExpired(job)) {
      return;
    }

    if (!this.service.jobsByID().has(job.jobID)) {
      this.service.getJob(job.jobID);
    }

    if (this.selected()) {
      this.selectedJobs.update((jobs) =>
        jobs.filter((filterJob) => filterJob !== job.jobID),
      );

      return;
    }

    this.selectedJobs.update((jobs) => [...jobs, job.jobID]);
  }
}
