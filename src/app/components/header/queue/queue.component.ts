import { ScrollingModule, CdkScrollable } from '@angular/cdk/scrolling';
import { NgClass } from '@angular/common';
import { Component, inject, signal, computed } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { MatIconButton, MatButton } from '@angular/material/button';
import {
  MatDialogRef,
  MatDialogTitle,
  MatDialogContent,
  MatDialogActions,
} from '@angular/material/dialog';
import { MatIcon } from '@angular/material/icon';
import {
  MatList,
  MatListItem,
  MatListItemTitle,
  MatListItemLine,
  MatListItemMeta,
} from '@angular/material/list';
import { MatMenuTrigger, MatMenu, MatMenuItem } from '@angular/material/menu';
import { MatTooltip } from '@angular/material/tooltip';
import { Store } from '@ngrx/store';
import { TranslateModule } from '@ngx-translate/core';
import { TruncateModule } from '@yellowspot/ng-truncate';
import { ClipboardService } from 'ngx-clipboard';

import { CopyToClipboardComponent } from '@components/shared/copy-to-clipboard/copy-to-clipboard.component';
import { DocsModalComponent } from '@components/shared/docs-modal/docs-modal.component';
import { DownloadFileButtonComponent } from '@components/shared/download-file-button/download-file-button.component';
import { HarmonyJobsQueueComponent } from '@components/shared/harmony-jobs-queue/harmony-jobs-queue.component';
import { AsfApiOutputFormat, Breakpoints } from '@models';
import { FilterExtensionPipe } from '@pipes/filter-extension.pipe';
import { ReadableSizeFromBytesPipe } from '@pipes/readable-size-from-bytes.pipe';
import { NotificationService, ScreenSizeService } from '@services';
import { AppState } from '@store';
import * as queueStore from '@store/queue';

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
    MatList,

    MatListItem,
    MatListItemTitle,
    NgClass,
    MatListItemLine,
    CopyToClipboardComponent,
    MatListItemMeta,
    DownloadFileButtonComponent,
    MatIconButton,
    MatTooltip,
    MatDialogActions,
    MatButton,
    MatMenuTrigger,
    MatMenu,
    MatMenuItem,
    TruncateModule,
    ReadableSizeFromBytesPipe,
    FilterExtensionPipe,
    TranslateModule,
    ScrollingModule,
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

  isCmrProduct = queueStore.isCMRProduct;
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
    this.previousProducts.set(this.products());

    this.store$.dispatch(new queueStore.ClearQueue());
  }

  public onRestoreQueue(): void {
    const previous = this.previousProducts();
    this.store$.dispatch(new queueStore.AddItems(previous));
    this.previousProducts.set(null);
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
