import { ScrollingModule, CdkScrollable } from '@angular/cdk/scrolling';
import { NgClass } from '@angular/common';
import {
  Component,
  QueryList,
  ViewChildren,
  inject,
  input,
  signal,
  computed,
} from '@angular/core';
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
import { map } from 'rxjs/operators';
import UAParser from 'ua-parser-js';

import { CopyToClipboardComponent } from '@components/shared/copy-to-clipboard/copy-to-clipboard.component';
import { DocsModalComponent } from '@components/shared/docs-modal/docs-modal.component';
import {
  DownloadFileButtonComponent,
  DownloadFileButtonComponent as DownloadFileButtonComponent_1,
} from '@components/shared/download-file-button/download-file-button.component';
import { HarmonyJobsQueueComponent } from '@components/shared/harmony-jobs-queue/harmony-jobs-queue.component';
import { CMRProduct, AsfApiOutputFormat, Breakpoints } from '@models';
import { FilterExtensionPipe } from '@pipes/filter-extension.pipe';
import { ReadableSizeFromBytesPipe } from '@pipes/readable-size-from-bytes.pipe';
import { NotificationService, ScreenSizeService } from '@services';
import { AppState } from '@store';
import * as queueStore from '@store/queue';
import * as userStore from '@store/user';

// import { DownloadService } from '@services/download.service';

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
    MatList,

    MatListItem,
    MatListItemTitle,
    NgClass,
    MatListItemLine,
    CopyToClipboardComponent,
    MatListItemMeta,
    DownloadFileButtonComponent_1,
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

  readonly tab = signal<Tab>('downloads');

  readonly appQueueComponentModel = input<string>();

  @ViewChildren(DownloadFileButtonComponent)
  downloadButtons!: QueryList<DownloadFileButtonComponent>;

  public breakpoint = toSignal(this.screenSize.breakpoint$);
  isMobile = computed(() => this.breakpoint() === Breakpoints.MOBILE);

  public previousQueue: any[] | null = null;

  public isLoggedIn$ = this.store$
    .select(userStore.getIsUserLoggedIn)
    .pipe(
      map(
        (loggedIn) => loggedIn && new UAParser().getBrowser().name === 'Chrome',
      ),
    );

  isCmrProduct = queueStore.isCMRProduct;

  products = this.store$.selectSignal(queueStore.getQueuedProducts);
  cmrProducts = computed(() => this.products().filter(queueStore.isCMRProduct));
  areProducts = computed(() => this.products().length > 0);

  public hasOnDemandProducts = computed(() =>
    this.cmrProducts().some((product) => {
      return !!product?.metadata?.job;
    }),
  );

  public hasDemWarning = computed(() => {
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

  public hasRestrictedDataset = computed(() => {
    const products = this.cmrProducts();

    if (!products) {
      return false;
    }

    return products
      .filter((product) => product.metadata.productType !== null)
      .some((product) => product.dataset === 'JERS-1');
  });

  public totalSize = computed(() => {
    const products = this.products();

    return products.reduce((total, product) => total + product.bytes, 0);
  });

  public numberOfS3Products = computed(() => {
    const cmrProducts = this.cmrProducts();

    return cmrProducts.filter((product) => !!product.metadata.s3URI).length;
  });

  public onRemoveItem(item: queueStore.DownloadQueueItem): void {
    this.store$.dispatch(new queueStore.RemoveItem(item));
  }

  public onClearQueue(products: any[]): void {
    this.previousQueue = products;

    this.store$.dispatch(new queueStore.ClearQueue());
  }

  public onRestoreQueue(
    previousProducts: queueStore.DownloadQueueItem[],
  ): void {
    this.store$.dispatch(new queueStore.AddItems(previousProducts));
    this.previousQueue = null;
  }

  public onMakeDownloadScript(): void {
    this.store$.dispatch(new queueStore.MakeDownloadScript());
  }

  public onCsvDownload(): void {
    this.downloadMetadata(AsfApiOutputFormat.CSV);
  }

  public onKmlDownload(): void {
    this.downloadMetadata(AsfApiOutputFormat.KML);
  }

  public onGeojsonDownload(): void {
    this.downloadMetadata(AsfApiOutputFormat.GEOJSON);
  }

  public onMetalinkDownload(): void {
    this.downloadMetadata(AsfApiOutputFormat.METALINK);
  }

  public onCopyQueueFileId(products: queueStore.DownloadQueueItem[]): void {
    const productListStr = products
      .filter(queueStore.isCMRProduct)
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

  public onCopyQueueURLs(
    products: queueStore.DownloadQueueItem[],
    useS3Urls = false,
  ): void {
    const productListStr = products
      .map((product) => {
        return useS3Urls && queueStore.isCMRProduct(product)
          ? (product.metadata?.s3URI ?? null)
          : product.downloadUrl;
      })
      .filter((url) => !!url)
      .join('\n');
    this.clipboardService.copyFromContent(productListStr);
    const lines = this.lineCount(productListStr);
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

  private downloadMetadata(format: AsfApiOutputFormat): void {
    this.store$.dispatch(new queueStore.DownloadMetadata(format));
  }

  public demWarning(products: CMRProduct[]) {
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
  }

  public restrictedDatasetWarning(products: CMRProduct[]) {
    if (!products) {
      return false;
    }
    return products
      .filter((product) => product.metadata.productType !== null)
      .some((product) => product.dataset === 'JERS-1');
  }

  onCloseDownloadQueue() {
    this.dialogRef.close();
  }
}
