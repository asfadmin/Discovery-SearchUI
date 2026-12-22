import { Component, computed, inject, input } from '@angular/core';
import { Store } from '@ngrx/store';

import { CartToggleComponent } from '@components/shared/cart-toggle/cart-toggle.component';
import { CopyToClipboardComponent } from '@components/shared/copy-to-clipboard';
import { DownloadFileButtonComponent } from '@components/shared/download-file-button/download-file-button.component';
import {
  getDataLinks,
  HarmonyJob,
  HarmonyLink,
  DownloadQueueItem,
} from '@models';
import { AppState } from '@store';
import * as queueStore from '@store/queue';

@Component({
  selector: 'app-harmony-job-detail',
  imports: [
    DownloadFileButtonComponent,
    CopyToClipboardComponent,
    CartToggleComponent,
  ],
  templateUrl: './harmony-job-detail.component.html',
  styleUrl: './harmony-job-detail.component.scss',
})
export class HarmonyJobDetailComponent {
  job = input.required<HarmonyJob>();
  queuedIds = input.required<Set<string>>();

  private store$ = inject<Store<AppState>>(Store);

  dataLinks = computed(() => getDataLinks(this.job()));

  makeDownloadQueueItem(dataLink: HarmonyLink): DownloadQueueItem {
    return {
      id: dataLink.href,
      downloadUrl: dataLink.href,
      name: dataLink.title,
      bytes: 0,
    };
  }

  toggleQueued(dataLink: HarmonyLink) {
    const item = this.makeDownloadQueueItem(dataLink);

    this.store$.dispatch(new queueStore.ToggleProduct(item));
  }
}
