import { KeyValuePipe } from '@angular/common';
import { Component, computed, input, signal } from '@angular/core';
import { FieldTree, FormField } from '@angular/forms/signals';
import { MatIconButton } from '@angular/material/button';
import { MatButtonToggleModule } from '@angular/material/button-toggle';
import { MatPseudoCheckbox } from '@angular/material/core';
import { MatIcon } from '@angular/material/icon';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatTreeModule } from '@angular/material/tree';
import { TranslatePipe } from '@ngx-translate/core';

import { CovarianceGraphicComponent } from '@components/shared/covariance-graphic/covariance-graphic.component';
import { PolarizationGraphicComponent } from '@components/shared/polarization-graphic/polarization-graphic.component';
import { CategoryType, DatasetNode, GDALCategory } from '@models';

import { TypeSafeMatTreeNodeDefDirective } from './angular-material-tree-typing.directive';
import { DatasetInfoComponent } from './dataset-info/dataset-info.component';

@Component({
  selector: 'app-dataset-selector',
  imports: [
    MatButtonToggleModule,
    MatTreeModule,
    MatPseudoCheckbox,
    PolarizationGraphicComponent,
    CovarianceGraphicComponent,
    MatTooltipModule,
    TranslatePipe,
    KeyValuePipe,
    MatIcon,
    TypeSafeMatTreeNodeDefDirective,
    FormField,
    MatIconButton,
    DatasetInfoComponent,
  ],
  templateUrl: './dataset-selector.component.html',
  styleUrl: './dataset-selector.component.scss',
})
export class DatasetSelectorComponent {
  datasetField = input.required<FieldTree<string[]>>();
  datasets = input.required<GDALCategory>();

  datasetDisplayTree = computed(() =>
    this.toAngularMaterialTree(this.datasets()),
  );

  childrenAccessor = (node: DatasetNode) =>
    node.kind === 'category' ? node.children : [];

  hasChild = (_: number, node: DatasetNode) =>
    node.kind === 'category' && node.children.length > 0;

  enforceDatasetNode(node: any): DatasetNode {
    return node as DatasetNode;
  }

  toAngularMaterialTree(datasets: GDALCategory): DatasetNode[] {
    return datasets
      .pruneEmptyCategories()
      .toDisplayTree()
      .removeFrivolousNodes()
      .removeTopLevelCategories()
      .getNodes();
  }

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
