import { Component, computed, inject, input } from '@angular/core';
import { FieldTree, FormField } from '@angular/forms/signals';
import { MatCheckbox } from '@angular/material/checkbox';
import { MatFormField, MatLabel, MatError } from '@angular/material/form-field';
import { MatInput } from '@angular/material/input';
import { MatTooltip, MatTooltipModule } from '@angular/material/tooltip';
import { TranslatePipe } from '@ngx-translate/core';

import { GdalService } from '@services/gdal/gdal.service';

export interface GeospatialOptions {
  selectedProjection: string;
  cropToAOI: boolean;
  cutlineWKT: string;
}

@Component({
  selector: 'app-spatial-options',
  imports: [
    MatFormField,
    MatLabel,
    MatError,
    MatCheckbox,
    MatTooltipModule,
    MatTooltip,
    MatInput,
    TranslatePipe,
    FormField,
  ],
  templateUrl: './spatial-options.component.html',
  styleUrl: './spatial-options.component.scss',
})
export class SpatialOptionsComponent {
  gdalService = inject(GdalService);

  geospatial = input.required<FieldTree<GeospatialOptions>>();

  enableCutlineWKTString = computed(() => {
    if (this.geospatial().cutlineWKT().disabled()) {
      return 'CROP_TO_AOI_IS_DISABLED';
    }

    if (this.gdalService.isCropToAOIAvailable()) {
      return 'CROP_TO_AOI_TOOLTIP';
    }

    return 'CROP_TO_WKT_POLYGON_STRING';
  });
}
