import { Component, inject, signal } from '@angular/core';
import { disabled, form, minLength, pattern } from '@angular/forms/signals';
import { MatButtonModule } from '@angular/material/button';
import { MAT_DIALOG_DATA } from '@angular/material/dialog';
import { TranslatePipe } from '@ngx-translate/core';

import { DocsModalComponent } from '@components/shared/docs-modal/docs-modal.component';
import { HarmonyJobComponent } from '@components/shared/harmony-jobs-queue/harmony-job/harmony-job.component';
import { StepComponent } from '@components/shared/step-by-step/step/step.component';
import { StepByStepHeaderComponent } from '@components/shared/step-by-step/step-by-step-header/step-by-step-header.component';
import { StepByStepComponent } from '@components/shared/step-by-step/step-by-step.component';
import { CMRProduct, GDALCategory, HarmonyJob } from '@models';
import { HarmonyService, WktService } from '@services';
import { GdalProductInfo, GdalService } from '@services/gdal/gdal.service';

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
  cmrProduct: CMRProduct;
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
    HarmonyJobComponent,
  ],
  templateUrl: './harmony-customize-dialog.component.html',
  styleUrl: './harmony-customize-dialog.component.scss',
})
export class HarmonyCustomizeDialogComponent {
  readonly data = inject<HarmonyCustomizeDialogData>(MAT_DIALOG_DATA);
  readonly gdalService = inject(GdalService);

  harmonyService = inject(HarmonyService);
  wktService = inject(WktService);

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

    const polarizations = [
      ...new Set(
        harmonyConfig.selectedDatasets.flatMap(
          (datasetPath) =>
            this.data.datasets
              .flatten()
              .find((dataset) => dataset.path === datasetPath)?.polarization,
        ),
      ),
    ].join(', ');

    const response = await this.harmonyService.submitJob({
      variables: harmonyConfig.selectedDatasets.map((path) => path.slice(1)),
      granuleName: this.data.product.name,
      format: 'image/tiff',
      outputCrs: harmonyConfig.geospatial.selectedProjection,
      collectionID: 'NISAR_L2_GCOV_V1',
      forceAsync: true,
      boundingBox: harmonyConfig.geospatial.cropToAOI
        ? this.wktService
            .wktToFeature(harmonyConfig.geospatial.cutlineWKT, 'EPSG:4326')
            .getGeometry()
            .getExtent()
        : null,
      labels: [
        'Vertex',
        `Acquired ${this.data.cmrProduct.metadata.date.format('MM/DD/YYYY')}`,
        `${this.data.product.productType} ${polarizations}`,
        `Track ${this.data.cmrProduct.metadata.path} ${this.data.cmrProduct.metadata.flightDirection} Frame ${this.data.cmrProduct.metadata.frame}`,
        this.data.cmrProduct.metadata.nisar.crid,
      ].filter(Boolean),
    });

    this.submittedJob.set(response);
  }
}
