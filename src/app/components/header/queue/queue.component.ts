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
import { MatMenuTrigger, MatMenu, MatMenuItem } from '@angular/material/menu';
import { MatTooltip } from '@angular/material/tooltip';
import { Store } from '@ngrx/store';
import { TranslateModule } from '@ngx-translate/core';
import { TruncateModule } from '@yellowspot/ng-truncate';
import { ClipboardService } from 'ngx-clipboard';

import { DocsModalComponent } from '@components/shared/docs-modal/docs-modal.component';
import { HarmonyJobsQueueComponent } from '@components/shared/harmony-jobs-queue/harmony-jobs-queue.component';
import { AsfApiOutputFormat, Breakpoints } from '@models';
import { ReadableSizeFromBytesPipe } from '@pipes/readable-size-from-bytes.pipe';
import { NotificationService, ScreenSizeService } from '@services';
import { AppState } from '@store';
import * as queueStore from '@store/queue';

import { DownloadQueueClearComponent } from './download-queue-clear/download-queue-clear.component';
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

interface DownloadAction {
  label: string;
  format: AsfApiOutputFormat | 'download-script';
  blockedByOnDemand: boolean;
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

    MatTooltip,
    MatDialogActions,
    MatButton,
    MatMenuTrigger,
    MatMenu,
    MatMenuItem,
    TruncateModule,
    ReadableSizeFromBytesPipe,
    TranslateModule,
    ScrollingModule,

    DownloadQueueFilesComponent,
    DownloadQueueClearComponent,
  ],
})
export class QueueComponent {
  private store$ = inject<Store<AppState>>(Store);
  private clipboardService = inject(ClipboardService);
  private dialogRef = inject<MatDialogRef<QueueComponent>>(MatDialogRef);
  private screenSize = inject(ScreenSizeService);
  private notificationService = inject(NotificationService);

  readonly queueTabs: readonly QueueTab[] = [
    { id: 'downloads', label: 'Downloads' },
    { id: 'harmony', label: 'Harmony' },
  ];

  readonly selectedTab = signal<Tab>('downloads');

  breakpoint = toSignal(this.screenSize.breakpoint$);
  isMobile = computed(() => this.breakpoint() === Breakpoints.MOBILE);

  products = this.store$.selectSignal(queueStore.getQueuedProducts);
  previousProducts = signal<queueStore.DownloadQueueItem[] | null>(null);

  cmrProducts = computed(() => this.products().filter(queueStore.isCMRProduct));
  areProducts = computed(() => this.products().length > 0);

  hasOnDemandProducts = computed(() =>
    this.cmrProducts().some((product) => {
      return !!product?.metadata?.job;
    }),
  );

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

  hasS3Products = computed(() => {
    const cmrProducts = this.cmrProducts();

    const s3Products = cmrProducts.filter(
      (product) => !!product.metadata.s3URI,
    );
    return s3Products.length > 0;
  });

  dataActions: DownloadAction[] = [
    {
      label: 'DOWNLOAD_PYTHON_SCRIPT_PY',
      format: 'download-script',
      blockedByOnDemand: false,
    },
    {
      label: 'METADATA_METALINK',
      format: AsfApiOutputFormat.METALINK,
      blockedByOnDemand: true,
    },
  ];

  metadataActions: DownloadAction[] = [
    {
      label: 'METADATA_CSV',
      format: AsfApiOutputFormat.CSV,
      blockedByOnDemand: true,
    },
    {
      label: 'METADATA_KML',
      format: AsfApiOutputFormat.KML,
      blockedByOnDemand: true,
    },
    {
      label: 'METADATA_GEOJSON',
      format: AsfApiOutputFormat.GEOJSON,
      blockedByOnDemand: true,
    },
  ];

  onDownload(action: DownloadAction): void {
    if (action.format === 'download-script') {
      this.store$.dispatch(new queueStore.MakeDownloadScript());
    } else {
      this.store$.dispatch(new queueStore.DownloadMetadata(action.format));
    }
  }

  public onRemoveItem(item: queueStore.DownloadQueueItem): void {
    this.store$.dispatch(new queueStore.RemoveItem(item));
  }

  public onClearQueue(): void {
    this.store$.dispatch(new queueStore.ClearQueue());
  }

  public onRestoreQueue(previous: queueStore.DownloadQueueItem[]): void {
    this.store$.dispatch(new queueStore.AddItems(previous));
  }

  public onCopyQueueFileId(): void {
    const productListStr = this.cmrProducts()
      .map((product) => {
        if (product.metadata.productType === 'BURST_XML') {
          return product.id?.split('-XML')[0];
        }
        return product.metadata.parentID || product.id;
      })
      .join('\n');

    this.clipboardService.copyFromContent(productListStr);
    const lines = this.lineCount(productListStr);

    if (lines > 0) {
      this.notificationService.clipboardCopyQueue(lines, true);
    }
  }

  public onCopyUrls() {
    const productListStr = this.products()
      .map((product) => product.downloadUrl)
      .filter((url) => !!url)
      .join('\n');

    this.copyToClipboard(productListStr);
  }

  public onCopyS3Urls() {
    const productListStr = this.products()
      .filter(queueStore.isCMRProduct)
      .map((product) => product.metadata?.s3URI ?? null)
      .filter((url) => !!url)
      .join('\n');

    this.copyToClipboard(productListStr);
  }

  public copyToClipboard(toCopy: string) {
    this.clipboardService.copyFromContent(toCopy);
    const lines = this.lineCount(toCopy);
    this.notificationService.clipboardCopyQueue(lines, false);
  }

  private lineCount(str: string) {
    if (str === '') {
      return 0;
    }

    let length = 1;
    for (const char of str) {
      if (char === '\n') {
        length++;
      }
    }
    return length;
  }

  onCloseDownloadQueue() {
    this.dialogRef.close();
  }
}
