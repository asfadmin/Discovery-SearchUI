import { Component, input, inject, computed } from '@angular/core';
import { MatIconButton } from '@angular/material/button';
import { MatDialog } from '@angular/material/dialog';
import { MatIcon } from '@angular/material/icon';
import { MatTooltipModule } from '@angular/material/tooltip';
import { TranslateModule } from '@ngx-translate/core';

import { GdalProductInfo, GdalService } from '@services/gdal/gdal.service';

import {
  GdalCustomizeDialogComponent,
  GdalCustomizeDialogData,
} from './gdal-customize-dialog/gdal-customize-dialog.component';

@Component({
  selector: 'app-gdal-customize-menu',
  imports: [MatIcon, MatIconButton, MatTooltipModule, TranslateModule],
  templateUrl: './gdal-customize-menu.component.html',
  styleUrl: './gdal-customize-menu.component.scss',
})
export class GdalCustomizeMenuComponent {
  gdalService = inject(GdalService);

  gdalProduct = input.required<GdalProductInfo>();
  datasets = computed(() =>
    this.gdalService.getProductDatasets(this.gdalProduct()),
  );

  readonly dialog = inject(MatDialog);

  openDialog(): void {
    const dialogueData: GdalCustomizeDialogData = {
      product: this.gdalProduct(),
      datasets: this.datasets(),
    };

    this.dialog.open(GdalCustomizeDialogComponent, {
      data: dialogueData,
      maxWidth: '80em',
      maxHeight: '95vh',
      height: '100%',
      width: '100%',
    });
  }
}
