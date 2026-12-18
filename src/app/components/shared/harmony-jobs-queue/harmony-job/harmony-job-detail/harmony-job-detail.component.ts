import { Component, computed, input } from '@angular/core';

import { CopyToClipboardComponent } from '@components/shared/copy-to-clipboard';
import { DownloadFileButtonComponent } from '@components/shared/download-file-button/download-file-button.component';
import { getDataLinks, HarmonyJob } from '@models';

@Component({
  selector: 'app-harmony-job-detail',
  imports: [DownloadFileButtonComponent, CopyToClipboardComponent],
  templateUrl: './harmony-job-detail.component.html',
  styleUrl: './harmony-job-detail.component.scss',
})
export class HarmonyJobDetailComponent {
  job = input.required<HarmonyJob>();

  dataLinks = computed(() => getDataLinks(this.job()));
}
