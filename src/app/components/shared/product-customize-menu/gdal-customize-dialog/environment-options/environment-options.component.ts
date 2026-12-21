import { Component, computed, effect, input } from '@angular/core';
import { FieldTree, FormField } from '@angular/forms/signals';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatOptionModule } from '@angular/material/core';
import { MatFormFieldModule, MatLabel } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { MatTooltipModule } from '@angular/material/tooltip';
import { TranslatePipe } from '@ngx-translate/core';

import {
  GDAL_OS,
  GDAL_VERSIONS,
  GdalOs,
  GdalVersion,
} from '@services/gdal/gdal.service';

export interface EnvironmentOptions {
  nisarDriver: boolean;
  minimalCommand: boolean;
  os: GdalOs;
  gdalVersion: GdalVersion;
}

@Component({
  selector: 'app-environment-options',
  imports: [
    MatFormFieldModule,
    MatLabel,
    MatSelectModule,
    MatOptionModule,
    MatCheckboxModule,
    TranslatePipe,
    FormField,
    MatTooltipModule,
  ],
  templateUrl: './environment-options.component.html',
  styleUrl: './environment-options.component.scss',
})
export class EnvironmentOptionsComponent {
  readonly outputOSList = GDAL_OS;
  readonly gdalVersions = GDAL_VERSIONS;
  environment = input.required<FieldTree<EnvironmentOptions>>();
  isWindows = computed(() => this.environment().os().value() === 'Windows');

  constructor() {
    effect(() => {
      if (this.isWindows()) {
        this.environment().minimalCommand().value.set(false);
        this.environment().nisarDriver().value.set(false);
      }
    });
  }
}
