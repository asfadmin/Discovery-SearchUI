import { Component, input, inject, computed } from '@angular/core';
import { MatIconButton } from '@angular/material/button';
import { MatDialog } from '@angular/material/dialog';
import { MatIcon } from '@angular/material/icon';
import { MatMenuModule } from '@angular/material/menu';
import { MatTooltipModule } from '@angular/material/tooltip';
import { Store } from '@ngrx/store';
import { TranslateModule } from '@ngx-translate/core';

import { CMRProduct } from '@models';
import { GdalProductInfo, GdalService } from '@services/gdal/gdal.service';
import { AppState } from '@store';
import * as userStore from '@store/user';

import {
  GdalCustomizeDialogComponent,
  GdalCustomizeDialogData,
} from './gdal-customize-dialog/gdal-customize-dialog.component';
import {
  HarmonyCustomizeDialogComponent,
  HarmonyCustomizeDialogData,
} from './harmony-customize-dialog/harmony-customize-dialog.component';

@Component({
  selector: 'app-product-customize-menu',
  imports: [
    MatIcon,
    MatIconButton,
    MatTooltipModule,
    TranslateModule,
    MatMenuModule,
  ],
  templateUrl: './product-customize-menu.component.html',
  styleUrl: './product-customize-menu.component.scss',
})
export class ProductCustomizeMenuComponent {
  gdalService = inject(GdalService);
  token = inject<Store<AppState>>(Store).selectSignal(
    userStore.getUserEDLToken,
  );

  gdalProduct = input.required<GdalProductInfo>();
  cmrProduct = input.required<CMRProduct>();
  datasets = computed(() =>
    this.gdalService.getProductDatasets(this.gdalProduct()),
  );

  readonly dialog = inject(MatDialog);

  openGDAL(): void {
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

  openHarmony(): void {
    const dialogueData: HarmonyCustomizeDialogData = {
      product: this.gdalProduct(),
      collectionId: this.cmrProduct().metadata.collectionName,
      datasets: this.datasets(),
    };

    this.dialog.open(HarmonyCustomizeDialogComponent, {
      data: dialogueData,
      maxWidth: '80em',
      maxHeight: '95vh',
      height: '100%',
      width: '100%',
    });
  }
}
