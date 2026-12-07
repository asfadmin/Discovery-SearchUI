import { Component, computed, input } from '@angular/core';

import { HarmonyJob } from '@models';

@Component({
  selector: 'app-harmony-job-detail',
  imports: [],
  templateUrl: './harmony-job-detail.component.html',
  styleUrl: './harmony-job-detail.component.scss',
})
export class HarmonyJobDetailComponent {
  job = input.required<HarmonyJob>();

  dataLinks = computed(() =>
    this.job().links.filter((link) => link.rel === 'data'),
  );
}
