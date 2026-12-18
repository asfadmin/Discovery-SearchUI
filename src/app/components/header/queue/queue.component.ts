import { ScrollingModule, CdkScrollable } from '@angular/cdk/scrolling';
import { Component, inject, signal, computed } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { MatButton } from '@angular/material/button';
import {
  MatDialogRef,
  MatDialogTitle,
  MatDialogContent,
  MatDialogActions,
} from '@angular/material/dialog';
import { MatIcon } from '@angular/material/icon';
import { Store } from '@ngrx/store';
import { TranslateModule } from '@ngx-translate/core';
import { TruncateModule } from '@yellowspot/ng-truncate';
import { ClipboardService } from 'ngx-clipboard';

import { DocsModalComponent } from '@components/shared/docs-modal/docs-modal.component';
import { HarmonyJobsQueueComponent } from '@components/shared/harmony-jobs-queue/harmony-jobs-queue.component';
import { Breakpoints } from '@models';
import { ReadableSizeFromBytesPipe } from '@pipes/readable-size-from-bytes.pipe';
import { NotificationService, ScreenSizeService } from '@services';
import { AppState } from '@store';
import * as queueStore from '@store/queue';

import { DownloadQueueClearComponent } from './download-queue-clear/download-queue-clear.component';
import {
  DownloadActionFormats,
  DownloadQueueExportOptionsComponent,
} from './download-queue-export-options/download-queue-export-options.component';
import { DownloadQueueFilesComponent } from './download-queue-files/download-queue-files.component';

export interface selectedItems {
  id: string;
  url: string;
}

export type Tab = 'downloads' | 'harmony';
export interface QueueTab {
  id: Tab;
  label: string;
}

@Component({
  selector: 'app-queue',
  templateUrl: './queue.component.html',
  styleUrls: ['./queue.component.scss'],
  imports: [
    MatDialogTitle,
    DocsModalComponent,
    MatIcon,
    HarmonyJobsQueueComponent,

    CdkScrollable,
    MatDialogContent,

    MatDialogActions,
    MatButton,
    TruncateModule,
    ReadableSizeFromBytesPipe,
    TranslateModule,
    ScrollingModule,

    DownloadQueueFilesComponent,
    DownloadQueueClearComponent,
    DownloadQueueExportOptionsComponent,
  ],
})
export class QueueComponent {
  private store$ = inject<Store<AppState>>(Store);
  private dialogRef = inject<MatDialogRef<QueueComponent>>(MatDialogRef);
  private screenSize = inject(ScreenSizeService);

  readonly queueTabs: readonly QueueTab[] = [
    { id: 'downloads', label: 'Downloads' },
    { id: 'harmony', label: 'Harmony' },
  ];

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

  totalSize = computed(() => {
    const products = this.products();

    return products.reduce((total, product) => total + product.bytes, 0);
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
