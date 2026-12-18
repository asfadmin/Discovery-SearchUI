import { NgTemplateOutlet } from '@angular/common';
import {
  Component,
  input,
  output,
  signal,
  inject,
  computed,
} from '@angular/core';
import { MatIconButton } from '@angular/material/button';
import { MatIcon } from '@angular/material/icon';
import { MatMenuTrigger, MatMenu, MatMenuItem } from '@angular/material/menu';
import { MatTooltip } from '@angular/material/tooltip';
import { MatNestedTreeNode } from '@angular/material/tree';
import { TranslateModule } from '@ngx-translate/core';

import { CartToggleComponent } from '@components/shared/cart-toggle/cart-toggle.component';
import { CopyToClipboardComponent } from '@components/shared/copy-to-clipboard/copy-to-clipboard.component';
import { DownloadFileButtonComponent } from '@components/shared/download-file-button/download-file-button.component';
import { ProductCustomizeMenuComponent } from '@components/shared/product-customize-menu/product-customize-menu.component';
import * as models from '@models';
import { ReadableSizeFromBytesPipe } from '@pipes/readable-size-from-bytes.pipe';
import { GdalService } from '@services/gdal/gdal.service';

import { SceneFileGdalDropdownComponent } from '../../scene-group-files/scene-file-gdal-dropdown/scene-file-gdal-dropdown.component';

@Component({
  selector: 'app-scene-group-file',
  templateUrl: './scene-group-file.component.html',
  styleUrls: ['./scene-group-file.component.scss'],
  imports: [
    MatIcon,
    MatIconButton,
    MatMenuTrigger,
    MatMenu,
    MatMenuItem,
    MatTooltip,
    CopyToClipboardComponent,
    DownloadFileButtonComponent,
    CartToggleComponent,
    ReadableSizeFromBytesPipe,
    TranslateModule,
    SceneFileGdalDropdownComponent,
    MatNestedTreeNode,
    ProductCustomizeMenuComponent,
    NgTemplateOutlet,
  ],
})
export class SceneGroupFileComponent {
  gdalService = inject(GdalService);
  product = input.required<models.CMRProduct>();
  isQueued = input(false);
  validHyp3JobTypes = input<models.Hyp3JobType[]>([]);

  isScienceData = input(false);
  gdalProduct = computed(() =>
    this.gdalService.cmrProductToGDALProductInfo(this.product()),
  );
  isGdalable = computed(
    () =>
      this.isScienceData() &&
      this.gdalService.getProductDatasets(this.gdalProduct()).isNonEmpty(),
  );

  toggle = output<void>();
  queueHyp3Job = output<models.QueuedHyp3Job>();
  expanded = signal<boolean>(false);

  public addJobToProcessingQueue(jobType: models.Hyp3JobType): void {
    this.queueHyp3Job.emit({
      granules: [this.product()],
      job_type: jobType,
    });
  }

  public onOpenHelp(e: Event, infoUrl: string) {
    e.stopPropagation();
    window.open(infoUrl);
  }

  public toggleExpanded() {
    this.expanded.set(!this.expanded());
  }
}
