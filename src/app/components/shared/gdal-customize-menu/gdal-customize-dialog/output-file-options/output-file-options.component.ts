import { Component, inject, input } from '@angular/core';
import { FieldTree, FormField } from '@angular/forms/signals';
import { MatOptionModule } from '@angular/material/core';
import { MatFormFieldModule, MatLabel } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatTooltipModule } from '@angular/material/tooltip';
import { TranslatePipe } from '@ngx-translate/core';

import {
  GDAL_FORMATS,
  GdalFormats,
  GdalService,
} from '@services/gdal/gdal.service';

export interface OutputFileOptions {
  format: GdalFormats;
  filename: string;
  type: string;
}

@Component({
  selector: 'app-output-file-options',
  imports: [
    MatSelectModule,
    MatFormFieldModule,
    MatLabel,
    MatTooltipModule,
    MatTooltipModule,
    MatInputModule,
    TranslatePipe,
    FormField,
    MatOptionModule,
  ],
  templateUrl: './output-file-options.component.html',
  styleUrl: './output-file-options.component.scss',
})
export class OutputFileOptionsComponent {
  outputFormats = GDAL_FORMATS;

  gdalService = inject(GdalService);

  output = input.required<FieldTree<OutputFileOptions>>();
}
