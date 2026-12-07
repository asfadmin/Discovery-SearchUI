import { KeyValuePipe } from '@angular/common';
import { Component, input, signal } from '@angular/core';
import { FieldTree, FormField } from '@angular/forms/signals';
import { MatFormFieldModule } from '@angular/material/form-field';
import { TranslatePipe } from '@ngx-translate/core';

import { CovarianceGraphicComponent } from '@components/shared/covariance-graphic/covariance-graphic.component';
import { PolarizationGraphicComponent } from '@components/shared/polarization-graphic/polarization-graphic.component';
import { CategoryType, DatasetNode } from '@models';

import { DatasetInfoComponent } from '../dataset-info/dataset-info.component';
import { DatasetToggleComponent } from '../dataset-toggle/dataset-toggle.component';

@Component({
  selector: 'app-polarization-selector',
  imports: [
    DatasetInfoComponent,
    TranslatePipe,
    KeyValuePipe,
    PolarizationGraphicComponent,
    CovarianceGraphicComponent,
    DatasetToggleComponent,
    MatFormFieldModule,
    FormField,
  ],
  templateUrl: './polarization-selector.component.html',
  styleUrl: './polarization-selector.component.scss',
})
export class PolarizationSelectorComponent {
  node =
    input.required<
      Extract<DatasetNode, { kind: 'covariance_grid' | 'polarization_grid' }>
    >();
  datasetField = input.required<FieldTree<string[]>>();

  categoryTypeToGrid(type: CategoryType): string[][] {
    if (type === 'covariance_grid') {
      return [
        ['HHHH', 'HHHV', 'HHVH', 'HHVV'],
        ['', 'HVHV', 'HVVH', 'HVVV'],
        ['', '', 'VHVH', 'VHVV'],
        ['', '', '', 'VVVV'],
      ];
    }

    if (type === 'polarization_grid') {
      return [
        ['HH', 'HV'],
        ['VH', 'VV'],
      ];
    }

    throw new TypeError(
      "categoryTypeToGrid received a type string which is not 'polarization_grid' or 'covariance_grid'.",
    );
  }

  hoverPolarizations = signal<string[]>([]);

  registerHoverPolarization(polarization: string) {
    if (!(polarization in this.node().value.polarizations)) {
      return;
    }

    this.hoverPolarizations.update((currentHoverPolarizations) => [
      ...currentHoverPolarizations,
      polarization,
    ]);
  }

  deregisterHoverPolarization(polarization: string) {
    this.hoverPolarizations.update((currentHoverPolarizations) =>
      currentHoverPolarizations.filter(
        (hoverPolarization) => hoverPolarization != polarization,
      ),
    );
  }
}
