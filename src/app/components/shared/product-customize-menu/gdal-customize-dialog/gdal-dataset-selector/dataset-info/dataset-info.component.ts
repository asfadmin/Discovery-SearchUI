import { Component, input } from '@angular/core';

import { GDALDataset } from '@models';

import { DatasetChipComponent } from './dataset-chip/dataset-chip.component';

@Component({
  selector: 'app-dataset-info',
  imports: [DatasetChipComponent],
  templateUrl: './dataset-info.component.html',
  styleUrl: './dataset-info.component.scss',
})
export class DatasetInfoComponent {
  dataset = input.required<GDALDataset>();
}
