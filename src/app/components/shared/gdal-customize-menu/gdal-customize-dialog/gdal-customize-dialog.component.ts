import {
  Component,
  inject,
  signal,
  Signal,
  computed,
  effect,
} from '@angular/core';
import { disabled, form, minLength, pattern } from '@angular/forms/signals';
import { MAT_DIALOG_DATA } from '@angular/material/dialog';
import { TranslateModule } from '@ngx-translate/core';

import { CodeBlockComponent } from '@components/shared/code-block/code-block.component';
import { CopyToClipboardComponent } from '@components/shared/copy-to-clipboard';
import { DocsModalComponent } from '@components/shared/docs-modal/docs-modal.component';
import { StepComponent } from '@components/shared/step-by-step/step/step.component';
import { StepByStepHeaderComponent } from '@components/shared/step-by-step/step-by-step-header/step-by-step-header.component';
import { StepByStepComponent } from '@components/shared/step-by-step/step-by-step.component';
import { GDALCategory } from '@models';
import {
  GdalOptions,
  GdalOs,
  GdalService,
  GdalProductInfo,
  GDAL_VERSIONS,
} from '@services/gdal/gdal.service';

import {
  EnvironmentOptions,
  EnvironmentOptionsComponent,
} from './environment-options/environment-options.component';
import { GDALDatasetSelectorComponent } from './gdal-dataset-selector/gdal-dataset-selector.component';
import {
  OutputFileOptions,
  OutputFileOptionsComponent,
} from './output-file-options/output-file-options.component';
import {
  GeospatialOptions,
  SpatialOptionsComponent,
} from './spatial-options/spatial-options.component';

interface GdalConfigModel {
  selectedDatasets: string[];

  options: {
    geospatial: GeospatialOptions;
    output: OutputFileOptions;
    environment: EnvironmentOptions;
  };
}

export interface GdalCustomizeDialogData {
  product: GdalProductInfo;
  datasets: GDALCategory;
}

@Component({
  selector: 'app-gdal-customize-dialog',
  imports: [
    TranslateModule,
    DocsModalComponent,
    CodeBlockComponent,
    CopyToClipboardComponent,
    StepByStepComponent,
    StepByStepHeaderComponent,
    StepComponent,
    SpatialOptionsComponent,
    OutputFileOptionsComponent,
    EnvironmentOptionsComponent,
    GDALDatasetSelectorComponent,
  ],
  templateUrl: './gdal-customize-dialog.component.html',
  styleUrl: './gdal-customize-dialog.component.scss',
})
export class GdalCustomizeDialogComponent {
  readonly data = inject<GdalCustomizeDialogData>(MAT_DIALOG_DATA);
  gdalService = inject(GdalService);

  gdalConfigModel = signal<GdalConfigModel>({
    selectedDatasets: [],
    options: {
      geospatial: {
        selectedProjection: '',
        cropToAOI: false,
        cutlineWKT: this.gdalService.searchPolygon(),
      },
      output: {
        format: 'GTiff',
        filename: '',
      },
      environment: {
        minimalCommand: false,
        nisarDriver: false,
        os: this.getOS(),
        gdalVersion: GDAL_VERSIONS[0],
      },
    },
  });

  gdalConfigForm = form(this.gdalConfigModel, (schemaPath) => {
    disabled(
      schemaPath.options.geospatial.cutlineWKT,
      ({ valueOf }) => !valueOf(schemaPath.options.geospatial.cropToAOI),
    );
    disabled(schemaPath.options.output.filename, () =>
      this.multiVariableExport(),
    );
    disabled(
      schemaPath.options.environment.minimalCommand,
      ({ valueOf }) => valueOf(schemaPath.options.environment.os) === 'Windows',
    );
    disabled(
      schemaPath.options.environment.nisarDriver,
      ({ valueOf }) => valueOf(schemaPath.options.environment.os) === 'Windows',
    );
    minLength(schemaPath.selectedDatasets, 1, {
      message: 'SELECT_A_DATASET_TO_CONTINUE',
    });
    pattern(
      schemaPath.options.geospatial.selectedProjection,
      /\b(?:EPSG:\d{5}|WGS84)\b/,
      { message: 'REPROJECT_ERROR' },
    );
    pattern(
      schemaPath.options.geospatial.cutlineWKT,
      /^POLYGON\s*\(\s*\(\s*([-+]?\d+(?:\.\d+)?\s+[-+]?\d+(?:\.\d+)?)(?:\s*,\s*[-+]?\d+(?:\.\d+)?\s+[-+]?\d+(?:\.\d+)?){2,}\s*,\s*\1\s*\)\s*\)$/,
      { message: 'CROP_TO_WKT_POLYGON_STRING_ERROR' },
    );
  });

  outputExtension = computed(() => {
    switch (this.gdalConfigForm.options.output.format().value()) {
      case 'GTiff':
      case 'COG': {
        return '.tif';
      }
      default: {
        return `.${this.gdalConfigForm.options.output.format().value().toLowerCase()}`;
      }
    }
  });

  multiVariableExport = computed(
    () => (this.gdalConfigForm.selectedDatasets().value() ?? []).length > 1,
  );
  gdalOptions: Signal<GdalOptions[]> = computed(() => {
    const config = this.gdalConfigModel();
    return config.selectedDatasets.map((selectedDataset) => {
      return {
        product: this.data.product,
        datasetPath: selectedDataset,
        projection: config.options.geospatial.selectedProjection,
        outputType: {
          outputFormat: config.options.output.format,
          outputExtension: this.outputExtension(),
        },
        cutlineWKT:
          config.options.geospatial.cropToAOI &&
          config.options.geospatial.cutlineWKT
            ? config.options.geospatial.cutlineWKT
            : '',
        minimalCommand: config.options.environment.minimalCommand,
        os: config.options.environment.os,
        outputFilename: !this.multiVariableExport()
          ? config.options.output.filename
          : this.gdalService.resolveOutputFilename({
              product: this.data.product,
              datasetPath: selectedDataset,
            }),
        gdalVersion: config.options.environment.gdalVersion,
        nisarDriver: config.options.environment.nisarDriver,
      };
    });
  });
  gdalCommands = computed(() =>
    this.gdalOptions().map((gdalOptions) =>
      this.gdalService.generateGDALCommand(gdalOptions),
    ),
  );
  gdalCommand = computed(() => this.gdalCommands().join('\n'));
  gdalRC = computed(() =>
    this.gdalConfigForm.selectedDatasets().value()
      ? this.gdalService.generateGdalrc(this.gdalOptions()[0])
      : '',
  );
  homeDirectory = computed(() => (this.isWindows() ? '%USERPROFILE%' : '~'));
  isWindows = computed(
    () => this.gdalConfigForm.options.environment.os().value() === 'Windows',
  );
  datasetSelected = computed(
    () => this.gdalConfigForm.selectedDatasets().value()?.length > 0,
  );

  netrcContent = `\
machine urs.earthdata.nasa.gov
    login <YOUR USERNAME>
    password <YOUR PASSWORD>\
  `;

  getOS(): GdalOs {
    const userAgent = window.navigator.userAgent;

    if (userAgent.includes('Windows')) {
      return 'Windows';
    }

    return 'Unix';
  }

  constructor() {
    effect(() => {
      if (
        !this.gdalConfigForm.options.output.filename().dirty() &&
        this.datasetSelected()
      ) {
        this.gdalConfigForm.options.output.filename().value.set(
          this.gdalService.resolveOutputFilename({
            product: this.data.product,
            datasetPath: this.gdalConfigForm.selectedDatasets().value()[0],
          }),
        );
      }
    });
  }
}
