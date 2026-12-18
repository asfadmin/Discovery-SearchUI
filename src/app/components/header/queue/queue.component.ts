import { ScrollingModule, CdkScrollable } from '@angular/cdk/scrolling';
import { Component, inject, signal, computed } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import {
  MatDialogRef,
  MatDialogTitle,
  MatDialogContent,
  MatDialogActions,
} from '@angular/material/dialog';
import { Store } from '@ngrx/store';
import { TranslateModule } from '@ngx-translate/core';
import { TruncateModule } from '@yellowspot/ng-truncate';

import { HarmonyJobsQueueComponent } from '@components/shared/harmony-jobs-queue/harmony-jobs-queue.component';
import { Breakpoints, Tab } from '@models';
import { ScreenSizeService } from '@services';
import { AppState } from '@store';
import * as queueStore from '@store/queue';

import { DownloadQueueClearComponent } from './download-queue-clear/download-queue-clear.component';
import {
  DownloadActionFormats,
  DownloadQueueExportOptionsComponent,
} from './download-queue-export-options/download-queue-export-options.component';
import { DownloadQueueFilesComponent } from './download-queue-files/download-queue-files.component';
import { DownloadQueueHeaderComponent } from './download-queue-header/download-queue-header.component';

@Component({
  selector: 'app-queue',
  templateUrl: './queue.component.html',
  styleUrls: ['./queue.component.scss'],
  imports: [
    MatDialogTitle,
    HarmonyJobsQueueComponent,

    CdkScrollable,
    MatDialogContent,

    MatDialogActions,
    TruncateModule,
    TranslateModule,
    ScrollingModule,

    DownloadQueueFilesComponent,
    DownloadQueueClearComponent,
    DownloadQueueExportOptionsComponent,
    DownloadQueueHeaderComponent,
  ],
})
export class QueueComponent {
  private store$ = inject<Store<AppState>>(Store);
  private dialogRef = inject<MatDialogRef<QueueComponent>>(MatDialogRef);
  private screenSize = inject(ScreenSizeService);

  readonly selectedTab = signal<Tab>('downloads');

  breakpoint = toSignal(this.screenSize.breakpoint$);
  isMobile = computed(() => this.breakpoint() === Breakpoints.MOBILE);

  products = this.store$.selectSignal(queueStore.getQueuedProducts);

  cmrProducts = computed(() => this.products().filter(queueStore.isCMRProduct));
  areProducts = computed(() => this.products().length > 0);

  hasDemWarning = computed(() => {
    const products = this.cmrProducts();
    if (!products) {
      return false;
    }

    return products
      .filter((product) => product.metadata.productType !== null)
      .some(
        (product) =>
          product.dataset === 'ALOS' &&
          product.metadata.productType.includes('RTC_'),
      );
  });

  hasRestrictedDataset = computed(() => {
    const products = this.cmrProducts();

    if (!products) {
      return false;
    }

    return products
      .filter((product) => product.metadata.productType !== null)
      .some((product) => product.dataset === 'JERS-1');
  });

  public onRemoveItem(item: queueStore.DownloadQueueItem): void {
    this.store$.dispatch(new queueStore.RemoveItem(item));
  }

  public onClearQueue(): void {
    this.store$.dispatch(new queueStore.ClearQueue());
  }

  public onRestoreQueue(previous: queueStore.DownloadQueueItem[]): void {
    this.store$.dispatch(new queueStore.AddItems(previous));
  }

  onDownload(format: DownloadActionFormats): void {
    if (format === 'download-script') {
      this.store$.dispatch(new queueStore.MakeDownloadScript());
    } else {
      this.store$.dispatch(new queueStore.DownloadMetadata(format));
    }
  }

  onCloseDownloadQueue() {
    this.dialogRef.close();
  }
}
