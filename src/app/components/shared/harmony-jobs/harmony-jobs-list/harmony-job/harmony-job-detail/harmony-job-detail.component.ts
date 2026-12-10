import { Component, input, Pipe, PipeTransform } from '@angular/core';

import { CopyToClipboardComponent } from '@components/shared/copy-to-clipboard';
import { DownloadFileButtonComponent } from '@components/shared/download-file-button/download-file-button.component';
import { HarmonyJob } from '@models';

import { isHarmonyJobExpired } from '../../is-harmony-job-expired';

@Pipe({ name: 'dataLinks' })
export class DataLinksPipe implements PipeTransform {
  transform(job: HarmonyJob | null) {
    return (job?.links ?? []).filter((link) => link.rel === 'data');
  }
}

@Pipe({ name: 'isHarmonyJobExpired' })
export class IsHarmonyJobExpiredPipe implements PipeTransform {
  transform(job: HarmonyJob | null) {
    return isHarmonyJobExpired(job);
  }
}

@Component({
  selector: 'app-harmony-job-detail',
  imports: [
    DownloadFileButtonComponent,
    CopyToClipboardComponent,
    DataLinksPipe,
  ],
  templateUrl: './harmony-job-detail.component.html',
  styleUrl: './harmony-job-detail.component.scss',
})
export class HarmonyJobDetailComponent {
  job = input.required<HarmonyJob>();
}
