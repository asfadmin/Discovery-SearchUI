import { Component, input, signal } from '@angular/core';
import { DatasetInfoComponent } from '../dataset-info/dataset-info.component';
import { CategoryType, DatasetNode } from '@models';
import { TranslatePipe } from '@ngx-translate/core';
import { FieldTree, FormField } from '@angular/forms/signals';
import { PolarizationGraphicComponent } from '@components/shared/polarization-graphic/polarization-graphic.component';
import { CovarianceGraphicComponent } from '@components/shared/covariance-graphic/covariance-graphic.component';
import { KeyValuePipe } from '@angular/common';
import { DatasetToggleComponent } from '../dataset-toggle/dataset-toggle.component';
import { MatFormFieldModule } from '@angular/material/form-field';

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
