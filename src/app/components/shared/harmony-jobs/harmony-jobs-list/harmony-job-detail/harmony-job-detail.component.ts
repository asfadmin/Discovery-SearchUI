import { Component, input, Pipe, PipeTransform } from '@angular/core';

import { CopyToClipboardComponent } from '@components/shared/copy-to-clipboard';
import { DownloadFileButtonComponent } from '@components/shared/download-file-button/download-file-button.component';
import { HarmonyJob } from '@models';

@Pipe({ name: 'dataLinks' })
export class DataLinksPipe implements PipeTransform {
  transform(job: HarmonyJob | null) {
    return (job?.links ?? []).filter((link) => link.rel === 'data');
  }
}

@Component({
  selector: 'app-harmony-job-detail',
  imports: [
    DownloadFileButtonComponent,
    CopyToClipboardComponent,
    DataLinksPipe,
  ],
  template: `
    <div class="detail">
      @if (job().state === 'loaded') {
        <ul class="job-links">
          @for (link of job() | dataLinks; track link.href) {
            <li class="row link-row">
              <div class="link-info">
                <span class="link-title" [title]="link.title">{{
                  link.title
                }}</span>
                <span class="link-type">{{ link.type }}</span>
              </div>

              <div class="link-actions">
                <app-copy-to-clipboard
                  prompt="Copy download url"
                  message="Copy download url"
                  [value]="link.href"
                  class="clipboard-button"
                />
                <app-download-file-button
                  class="download-button"
                  [attr.id]="'dlq_' + link.title"
                  [href]="link.href"
                />
              </div>
            </li>
          } @empty {
            <li class="row status">No data files.</li>
          }
        </ul>
      } @else if (job().state === 'loading') {
        <div class="row status">Loading job details...</div>
      } @else if (job().state === 'error') {
        <div class="row status error">Error loading job details.</div>
      }
    </div>
  `,
  styleUrl: './harmony-job-detail.component.scss',
})
export class HarmonyJobDetailComponent {
  job = input.required<HarmonyJob>();
}
