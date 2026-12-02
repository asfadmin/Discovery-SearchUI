import {
  Component,
  inject,
  signal,
  Signal,
  computed,
  effect,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import {
  disabled,
  form,
  FormField,
  minLength,
  pattern,
} from '@angular/forms/signals';
import { MatCheckbox } from '@angular/material/checkbox';
import { MAT_DIALOG_DATA } from '@angular/material/dialog';
import { MatExpansionModule } from '@angular/material/expansion';
import {
  MatFormField,
  MatLabel,
  MatInput,
  MatError,
} from '@angular/material/input';
import { MatSelect, MatOption } from '@angular/material/select';
import { MatTooltip } from '@angular/material/tooltip';
import { MatTreeModule } from '@angular/material/tree';
import { TranslateModule } from '@ngx-translate/core';

import { CodeBlockComponent } from '@components/shared/code-block/code-block.component';
import { CopyToClipboardComponent } from '@components/shared/copy-to-clipboard';
import { DocsModalComponent } from '@components/shared/docs-modal/docs-modal.component';
import {
  GdalFormats,
  GdalOptions,
  GdalOs,
  GdalService,
  GdalVersion,
  GDAL_FORMATS,
  GDAL_OS,
  GDAL_VERSIONS,
  GDAL_COMMAND_PLACEHOLDER,
} from '@services/gdal/gdal.service';

import { GdalCustomizeDialogData } from '../gdal-customize-menu.component';
import { DatasetSelectorComponent } from './dataset-selector/dataset-selector.component';
import { StepByStepComponent } from '@components/shared/step-by-step/step-by-step.component';
import { StepByStepHeaderComponent } from '@components/shared/step-by-step/step-by-step-header/step-by-step-header.component';
import { StepComponent } from '@components/shared/step-by-step/step/step.component';

interface GdalConfigModel {
  selectedDatasets: string[];

  configureOptions: {
    geospatial: {
      selectedProjection: string;
      cropToAOI: boolean;
      cutlineWKT: string;
    };
    output: {
      format: GdalFormats;
      filename: string;
      type: string;
    };
    environment: {
      nisarDriver: boolean;
      minimalCommand: boolean;
      os: GdalOs;
      gdalVersion: GdalVersion;
    };
  };
}

@Component({
  selector: 'app-gdal-customize-dialog',
  imports: [
    TranslateModule,
    MatExpansionModule,
    MatTooltip,
    MatCheckbox,
    MatFormField,
    MatLabel,
    MatSelect,
    MatOption,
    MatInput,
    MatError,
    MatExpansionModule,
    MatTreeModule,
    FormField,
    FormsModule,
    DocsModalComponent,
    CodeBlockComponent,
    CopyToClipboardComponent,
    DatasetSelectorComponent,
    StepByStepComponent,
    StepByStepHeaderComponent,
    StepComponent,
  ],
  templateUrl: './gdal-customize-dialog.component.html',
  styleUrl: './gdal-customize-dialog.component.scss',
})
export class GdalCustomizeDialogComponent {
  readonly data = inject<GdalCustomizeDialogData>(MAT_DIALOG_DATA);
  gdalService = inject(GdalService);
  outputFormats = GDAL_FORMATS;
  outputOSList = GDAL_OS;
  gdalVersions = GDAL_VERSIONS;

  gdalConfigModel = signal<GdalConfigModel>({
    selectedDatasets: [],
    configureOptions: {
      geospatial: {
        selectedProjection: '',
        cropToAOI: false,
        cutlineWKT: this.gdalService.searchPolygon(),
      },
      output: {
        format: 'GTiff',
        filename: '',
        type: 'gdal',
      },
      environment: {
        minimalCommand: false,
        nisarDriver: false,
        os: this.getOS(),
        gdalVersion: this.gdalVersions[0],
      },
    },
  });

  gdalConfigForm = form(this.gdalConfigModel, (schemaPath) => {
    disabled(
      schemaPath.configureOptions.geospatial.cutlineWKT,
      ({ valueOf }) =>
        !valueOf(schemaPath.configureOptions.geospatial.cropToAOI),
    );
    disabled(schemaPath.configureOptions.output.filename, () =>
      this.multiVariableExport(),
    );
    disabled(
      schemaPath.configureOptions.environment.minimalCommand,
      ({ valueOf }) =>
        valueOf(schemaPath.configureOptions.environment.os) == 'Windows',
    );
    disabled(
      schemaPath.configureOptions.environment.nisarDriver,
      ({ valueOf }) =>
        valueOf(schemaPath.configureOptions.environment.os) == 'Windows',
    );
    minLength(schemaPath.selectedDatasets, 1, {
      message: 'SELECT_A_DATASET_TO_CONTINUE',
    });
    pattern(
      schemaPath.configureOptions.geospatial.selectedProjection,
      /\b(?:EPSG:\d{4}|WGS84)\b/,
      { message: 'REPROJECT_ERROR' },
    );
    pattern(
      schemaPath.configureOptions.geospatial.cutlineWKT,
      /^POLYGON\s*\(\s*\(\s*([-+]?\d+(?:\.\d+)?\s+[-+]?\d+(?:\.\d+)?)(?:\s*,\s*[-+]?\d+(?:\.\d+)?\s+[-+]?\d+(?:\.\d+)?){2,}\s*,\s*\1\s*\)\s*\)$/,
      { message: 'CROP_TO_WKT_POLYGON_STRING_ERROR' },
    );
  });

  outputExtension = computed(() => {
    switch (this.gdalConfigForm.configureOptions.output.format().value()) {
      case 'GTiff':
      case 'COG': {
        return '.tif';
      }
      default: {
        return `.${this.gdalConfigForm.configureOptions.output.format().value().toLowerCase()}`;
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
        projection: config.configureOptions.geospatial.selectedProjection,
        outputType: {
          outputFormat: config.configureOptions.output.format,
          outputExtension: this.outputExtension(),
        },
        cutlineWKT:
          config.configureOptions.geospatial.cropToAOI &&
          config.configureOptions.geospatial.cutlineWKT
            ? config.configureOptions.geospatial.cutlineWKT
            : '',
        minimalCommand: config.configureOptions.environment.minimalCommand,
        os: config.configureOptions.environment.os,
        outputFilename: !this.multiVariableExport()
          ? config.configureOptions.output.filename
          : this.gdalService.resolveOutputFilename({
              product: this.data.product,
              datasetPath: selectedDataset,
            }),
        gdalVersion: config.configureOptions.environment.gdalVersion,
        nisarDriver: config.configureOptions.environment.nisarDriver,
      };
    });
  });
  gdalCommands = computed(() =>
    this.gdalConfigForm.selectedDatasets().value()
      ? this.gdalOptions().map((gdalOptions) =>
          this.gdalService.generateGDALCommand(gdalOptions),
        )
      : [GDAL_COMMAND_PLACEHOLDER],
  );
  gdalCommand = computed(() => this.gdalCommands().join('\n'));
  gdalRC = computed(() =>
    this.gdalConfigForm.selectedDatasets().value()
      ? this.gdalService.generateGdalrc(this.gdalOptions()[0])
      : '',
  );
  qgisCommands = computed(() =>
    this.gdalConfigForm.selectedDatasets().value()
      ? this.gdalOptions().map((gdalOptions) =>
          this.gdalService.generateQGISScript(gdalOptions),
        )
      : '',
  );
  homeDirectory = computed(() => (this.isWindows() ? '%USERPROFILE%' : '~'));
  isWindows = computed(
    () =>
      this.gdalConfigForm.configureOptions.environment.os().value() ===
      'Windows',
  );
  datasetSelected = computed(
    () => this.gdalConfigForm.selectedDatasets().value()?.length > 0,
  );
  datasetSelectedTooltip = computed(() => {
    if (this.datasetSelected()) {
      if (this.multiVariableExport()) {
        return 'DATASETS_SELECTED';
      }

      return 'DATASET_SELECTED';
    }

    return 'SELECT_A_DATASET_TO_CONTINUE';
  });
  cropToAOITooltip = computed(() => {
    if (!this.enableCutlineWKTString()) {
      return 'CROP_TO_AOI_DISABLED';
    }
    if (this.gdalService.isCropToAOIAvailable()) {
      return 'CROP_TO_AOI_TOOLTIP_ADMONITION';
    }
    return 'CROP_TO_AOI_TOOLTIP';
  });
  enableCutlineWKTString = computed(() => {
    if (
      this.gdalConfigForm.configureOptions.geospatial.cutlineWKT().disabled()
    ) {
      return 'CROP_TO_AOI_IS_DISABLED';
    }

    if (this.gdalService.isCropToAOIAvailable()) {
      return 'CROP_TO_AOI_TOOLTIP';
    }

    return 'CROP_TO_WKT_POLYGON_STRING';
  });
  configureErrorMessages = computed(() =>
    [...this.gdalConfigForm.configureOptions().errors()]
      .map((error) => error.message)
      .filter(
        (message) =>
          message !== null || message !== undefined || message !== '',
      ),
  );
  cardErrorTooltip = computed(() => {
    if (!this.datasetSelected()) {
      return 'SELECT_A_DATASET_TO_CONTINUE';
    }

    if (this.gdalConfigForm.configureOptions().invalid()) {
      return this.configureErrorMessages()[0];
    }

    return null;
  });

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
        !this.gdalConfigForm.configureOptions.output.filename().dirty() &&
        this.datasetSelected()
      ) {
        this.gdalConfigForm.configureOptions.output.filename().value.set(
          this.gdalService.resolveOutputFilename({
            product: this.data.product,
            datasetPath: this.gdalConfigForm.selectedDatasets().value()[0],
          }),
        );
      }
    });

    effect(() => {
      if (this.isWindows()) {
        this.gdalConfigForm.configureOptions.environment
          .minimalCommand()
          .value.set(false);
        this.gdalConfigForm.configureOptions.environment
          .nisarDriver()
          .value.set(false);
      }
    });
  }
}
