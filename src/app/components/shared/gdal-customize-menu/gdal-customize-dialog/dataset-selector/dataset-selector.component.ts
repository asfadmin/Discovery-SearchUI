import { Component, computed, input } from '@angular/core';
import { FieldTree, FormField } from '@angular/forms/signals';
import { MatIconButton } from '@angular/material/button';
import { MatButtonToggleModule } from '@angular/material/button-toggle';
import { MatIcon } from '@angular/material/icon';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatTreeModule } from '@angular/material/tree';
import { TranslatePipe } from '@ngx-translate/core';

import { DatasetNode, GDALCategory } from '@models';

import { TypeSafeMatTreeNodeDefDirective } from './angular-material-tree-typing.directive';
import { DatasetInfoComponent } from './dataset-info/dataset-info.component';
import { DatasetToggleComponent } from './dataset-toggle/dataset-toggle.component';
import { PolarizationSelectorComponent } from './polarization-selector/polarization-selector.component';

@Component({
  selector: 'app-gdal-dataset-selector',
  imports: [
    MatButtonToggleModule,
    MatTreeModule,
    MatTooltipModule,
    TranslatePipe,
    MatIcon,
    TypeSafeMatTreeNodeDefDirective,
    FormField,
    MatIconButton,
    DatasetInfoComponent,
    PolarizationSelectorComponent,
    DatasetToggleComponent,
  ],
  templateUrl: './dataset-selector.component.html',
  styleUrl: './dataset-selector.component.scss',
})
export class GDALDatasetSelectorComponent {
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
}
