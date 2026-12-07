import { Component, computed, input, signal } from '@angular/core';
import { FieldTree, FormField } from '@angular/forms/signals';
import { TranslatePipe } from '@ngx-translate/core';

import { CovarianceGraphicComponent } from '@components/shared/covariance-graphic/covariance-graphic.component';
import { PolarizationGraphicComponent } from '@components/shared/polarization-graphic/polarization-graphic.component';
import { PolarizationNode } from '@models';

import { DatasetInfoComponent } from '../dataset-info/dataset-info.component';
import { DatasetToggleComponent } from '../dataset-toggle/dataset-toggle.component';

@Component({
  selector: 'app-polarization-selector',
  imports: [
    DatasetInfoComponent,
    TranslatePipe,
    PolarizationGraphicComponent,
    CovarianceGraphicComponent,
    DatasetToggleComponent,
    FormField,
  ],
  templateUrl: './polarization-selector.component.html',
  styleUrl: './polarization-selector.component.scss',
})
export class PolarizationSelectorComponent {
  node = input.required<PolarizationNode>();
  dataset = computed(() => this.node().value.dataset);
  datasetField = input.required<FieldTree<string[]>>();

  polarizations = computed(() => this.node().value.polarizations);
  isCovarianceGrid = computed(() => this.node().kind === 'covariance_grid');

  grid = computed(() => {
    if (this.node().kind === 'covariance_grid') {
      return [
        ['HHHH', 'HHHV', 'HHVH', 'HHVV'],
        ['', 'HVHV', 'HVVH', 'HVVV'],
        ['', '', 'VHVH', 'VHVV'],
        ['', '', '', 'VVVV'],
      ];
    }

    return [
      ['HH', 'HV'],
      ['VH', 'VV'],
    ];
  });

  gridLegend = computed(() => {
    if (this.node().kind === 'covariance_grid') {
      return ['HH', 'HV', 'VH', 'VV'];
    }

    return ['H', 'V'];
  });

  hoverPolarizations = signal<string[]>([]);

  activePolarizations = computed(() =>
    Object.values(this.node().value.polarizations).filter((polarization) =>
      this.datasetField()().value().includes(polarization.path),
    ),
  );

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
        (hoverPolarization) => hoverPolarization !== polarization,
      ),
    );
  }
}
