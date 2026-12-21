import {
  Component,
  computed,
  inject,
  input,
  output,
  signal,
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { MatButton } from '@angular/material/button';
import { MatIcon } from '@angular/material/icon';
import { TranslateModule } from '@ngx-translate/core';

import { Breakpoints } from '@models';
import { ScreenSizeService } from '@services';
import { DownloadQueueItem } from '@store/queue';

@Component({
  selector: 'app-download-queue-clear',
  imports: [TranslateModule, MatIcon, MatButton],
  templateUrl: './download-queue-clear.component.html',
  styleUrl: './download-queue-clear.component.scss',
})
export class DownloadQueueClearComponent {
  private screenSize = inject(ScreenSizeService);

  products = input.required<DownloadQueueItem[]>();
  clear = output<void>();
  restore = output<DownloadQueueItem[]>();

  previous = signal<DownloadQueueItem[] | null>(null);

  breakpoint = toSignal(this.screenSize.breakpoint$);
  isMobile = computed(() => this.breakpoint() === Breakpoints.MOBILE);

  public onClearQueue(): void {
    this.previous.set(this.products());
    this.clear.emit();
  }

  public onRestoreQueue(): void {
    const previous = this.previous();
    this.restore.emit(previous);
    this.previous.set(null);
  }
}
