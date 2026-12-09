import { Component, inject, signal } from '@angular/core';
import { disabled, form, minLength, pattern } from '@angular/forms/signals';
import { MatButtonModule } from '@angular/material/button';
import { MAT_DIALOG_DATA } from '@angular/material/dialog';
import { Store } from '@ngrx/store';
import { TranslatePipe } from '@ngx-translate/core';
import { firstValueFrom } from 'rxjs';

import { DocsModalComponent } from '@components/shared/docs-modal/docs-modal.component';
import { HarmonyJobsListComponent } from '@components/shared/harmony-jobs/harmony-jobs-list/harmony-jobs-list.component';
import { StepComponent } from '@components/shared/step-by-step/step/step.component';
import { StepByStepHeaderComponent } from '@components/shared/step-by-step/step-by-step-header/step-by-step-header.component';
import { StepByStepComponent } from '@components/shared/step-by-step/step-by-step.component';
import { GDALCategory, HarmonyJob } from '@models';
import { HarmonyService } from '@services';
import { GdalProductInfo, GdalService } from '@services/gdal/gdal.service';
import { AppState } from '@store';
import * as userStore from '@store/user';

import { GDALDatasetSelectorComponent } from '../gdal-customize-dialog/gdal-dataset-selector/gdal-dataset-selector.component';
import {
  GeospatialOptions,
  SpatialOptionsComponent,
} from '../gdal-customize-dialog/spatial-options/spatial-options.component';

interface HarmonyConfigModel {
  selectedDatasets: string[];
  geospatial: GeospatialOptions;
}

export interface HarmonyCustomizeDialogData {
  product: GdalProductInfo;
  collectionId: string;
  datasets: GDALCategory;
}

@Component({
  selector: 'app-harmony-customize-dialog',
  imports: [
    StepByStepComponent,
    StepByStepHeaderComponent,
    DocsModalComponent,
    TranslatePipe,
    StepComponent,
    GDALDatasetSelectorComponent,
    SpatialOptionsComponent,
    MatButtonModule,
    HarmonyJobsListComponent,
  ],
  templateUrl: './harmony-customize-dialog.component.html',
  styleUrl: './harmony-customize-dialog.component.scss',
})
export class HarmonyCustomizeDialogComponent {
  readonly data = inject<HarmonyCustomizeDialogData>(MAT_DIALOG_DATA);
  readonly gdalService = inject(GdalService);
  token = inject<Store<AppState>>(Store).selectSignal(
    userStore.getUserEDLToken,
  );

  harmonyService = inject(HarmonyService);
  submittedJob = signal<HarmonyJob>(null);

  harmonyConfigModel = signal<HarmonyConfigModel>({
    selectedDatasets: [],
    geospatial: {
      selectedProjection: '',
      cropToAOI: false,
      cutlineWKT: this.gdalService.searchPolygon(),
    },
  });

  harmonyConfigForm = form(this.harmonyConfigModel, (schemaPath) => {
    disabled(
      schemaPath.geospatial.cutlineWKT,
      ({ valueOf }) => !valueOf(schemaPath.geospatial.cropToAOI),
    );
    minLength(schemaPath.selectedDatasets, 1, {
      message: 'SELECT_A_DATASET_TO_CONTINUE',
    });
    pattern(
      schemaPath.geospatial.selectedProjection,
      /\b(?:EPSG:\d{5}|WGS84)\b/,
      { message: 'REPROJECT_ERROR' },
    );
    pattern(
      schemaPath.geospatial.cutlineWKT,
      /^POLYGON\s*\(\s*\(\s*([-+]?\d+(?:\.\d+)?\s+[-+]?\d+(?:\.\d+)?)(?:\s*,\s*[-+]?\d+(?:\.\d+)?\s+[-+]?\d+(?:\.\d+)?){2,}\s*,\s*\1\s*\)\s*\)$/,
      { message: 'CROP_TO_WKT_POLYGON_STRING_ERROR' },
    );
  });

  async submit() {
    const harmonyConfig = this.harmonyConfigForm().value();

    const response = await firstValueFrom(
      this.harmonyService.submitJob$(
        {
          variables: harmonyConfig.selectedDatasets.map((path) =>
            path.slice(1),
          ),
          granuleName: this.data.product.name,
          format: 'image/tiff',
          outputCrs: harmonyConfig.geospatial.selectedProjection,
          collectionID: 'NISAR_L2_GCOV_V1',
          forceAsync: true,
        },
        this.token(),
      ),
    );

    this.submittedJob.set(response);
  }
}
