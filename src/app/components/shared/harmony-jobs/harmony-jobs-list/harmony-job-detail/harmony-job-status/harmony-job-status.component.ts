import { Component, input } from '@angular/core';
import { MatChip } from '@angular/material/chips';

import { HarmonyJobStatus } from '@models';

@Component({
  selector: 'app-harmony-job-status',
  imports: [MatChip],
  templateUrl: './harmony-job-status.component.html',
  styleUrl: './harmony-job-status.component.scss',
})
export class HarmonyJobStatusComponent {
  status = input.required<HarmonyJobStatus>();
  isLoading = input.required<boolean>();
}
