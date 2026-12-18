import { Component, computed, inject, input, output } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { MatButton } from '@angular/material/button';
import { MatIcon } from '@angular/material/icon';
import { TranslateModule } from '@ngx-translate/core';

import { DocsModalComponent } from '@components/shared/docs-modal/docs-modal.component';
import { Breakpoints, QUEUE_TABS, Tab } from '@models';
import { ReadableSizeFromBytesPipe } from '@pipes/readable-size-from-bytes.pipe';
import { ScreenSizeService } from '@services';
import { DownloadQueueItem } from '@store/queue';

@Component({
  selector: 'app-download-queue-header',
  imports: [
    MatIcon,
    MatButton,
    TranslateModule,
    DocsModalComponent,
    ReadableSizeFromBytesPipe,
  ],
  templateUrl: './download-queue-header.component.html',
  styleUrl: './download-queue-header.component.scss',
})
export class DownloadQueueHeaderComponent {
  products = input.required<DownloadQueueItem[]>();

  selected = input.required<Tab>();
  select = output<Tab>();
  close = output<void>();

  queueTabs = QUEUE_TABS;

  private screenSize = inject(ScreenSizeService);

  breakpoint = toSignal(this.screenSize.breakpoint$);
  isMobile = computed(() => this.breakpoint() === Breakpoints.MOBILE);

  totalSize = computed(() => {
    const products = this.products();

    return products.reduce((total, product) => total + product.bytes, 0);
  });

  onCloseDownloadQueue() {
    this.close.emit();
  }
}
