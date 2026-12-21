import { ScrollingModule } from '@angular/cdk/scrolling';
import { NgClass } from '@angular/common';
import { Component, output, computed, inject, input } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { MatIconButton } from '@angular/material/button';
import { MatIcon } from '@angular/material/icon';
import {
  MatList,
  MatListItem,
  MatListItemTitle,
  MatListItemLine,
  MatListItemMeta,
} from '@angular/material/list';
import { MatTooltip } from '@angular/material/tooltip';
import { TranslateModule } from '@ngx-translate/core';
import { TruncateModule } from '@yellowspot/ng-truncate';

import { CopyToClipboardComponent } from '@components/shared/copy-to-clipboard/copy-to-clipboard.component';
import { DownloadFileButtonComponent } from '@components/shared/download-file-button/download-file-button.component';
import { Breakpoints } from '@models';
import { FilterExtensionPipe } from '@pipes/filter-extension.pipe';
import { ReadableSizeFromBytesPipe } from '@pipes/readable-size-from-bytes.pipe';
import { ScreenSizeService } from '@services';
import { DownloadQueueItem, isCMRProduct } from '@store/queue';

@Component({
  selector: 'app-download-queue-files',
  imports: [
    MatIconButton,
    ScrollingModule,
    MatListItem,
    MatList,
    MatListItemTitle,
    MatListItemLine,
    MatListItemMeta,
    NgClass,
    MatTooltip,
    MatIcon,
    TranslateModule,
    ReadableSizeFromBytesPipe,
    TruncateModule,
    FilterExtensionPipe,
    DownloadFileButtonComponent,
    CopyToClipboardComponent,
  ],
  templateUrl: './download-queue-files.component.html',
  styleUrl: './download-queue-files.component.scss',
})
export class DownloadQueueFilesComponent {
  products = input.required<DownloadQueueItem[]>();
  remove = output<DownloadQueueItem>();

  private screenSize = inject(ScreenSizeService);

  breakpoint = toSignal(this.screenSize.breakpoint$);
  isMobile = computed(() => this.breakpoint() === Breakpoints.MOBILE);

  areProducts = computed(() => this.products().length > 0);

  isCmrProduct = isCMRProduct;

  onRemoveItem(product: DownloadQueueItem) {
    this.remove.emit(product);
  }
}
