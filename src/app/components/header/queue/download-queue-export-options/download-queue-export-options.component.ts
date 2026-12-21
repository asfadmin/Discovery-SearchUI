import { Component, computed, inject, input, output } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { MatButton } from '@angular/material/button';
import { MatIcon } from '@angular/material/icon';
import { MatMenuTrigger, MatMenu, MatMenuItem } from '@angular/material/menu';
import { MatTooltip } from '@angular/material/tooltip';
import { TranslateModule } from '@ngx-translate/core';
import { ClipboardService } from 'ngx-clipboard';

import { AsfApiOutputFormat, Breakpoints } from '@models';
import { NotificationService, ScreenSizeService } from '@services';
import { DownloadQueueItem, isCMRProduct } from '@store/queue';

export type DownloadActionFormats = AsfApiOutputFormat | 'download-script';

interface DownloadAction {
  label: string;
  format: DownloadActionFormats;
  blockedByOnDemand: boolean;
}

@Component({
  selector: 'app-download-queue-export-options',
  imports: [
    TranslateModule,
    MatIcon,
    MatButton,
    MatTooltip,
    MatMenuTrigger,
    MatMenu,
    MatMenuItem,
  ],
  templateUrl: './download-queue-export-options.component.html',
  styleUrl: './download-queue-export-options.component.scss',
})
export class DownloadQueueExportOptionsComponent {
  private screenSize = inject(ScreenSizeService);
  private clipboardService = inject(ClipboardService);
  private notificationService = inject(NotificationService);

  products = input.required<DownloadQueueItem[]>();
  download = output<DownloadActionFormats>();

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

  breakpoint = toSignal(this.screenSize.breakpoint$);
  isMobile = computed(() => this.breakpoint() === Breakpoints.MOBILE);

  cmrProducts = computed(() => this.products().filter(isCMRProduct));

  hasOnDemandProducts = computed(() =>
    this.cmrProducts().some((product) => {
      return !!product?.metadata?.job;
    }),
  );

  hasS3Products = computed(() => {
    const cmrProducts = this.cmrProducts();

    const s3Products = cmrProducts.filter(
      (product) => !!product.metadata.s3URI,
    );
    return s3Products.length > 0;
  });

  onDownload(action: DownloadAction): void {
    this.download.emit(action.format);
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
      .filter(isCMRProduct)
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
}
