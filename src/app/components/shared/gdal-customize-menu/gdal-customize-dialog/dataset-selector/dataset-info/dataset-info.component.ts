import { Component, input } from '@angular/core';

import { GDALDataset } from '@models';

@Component({
  selector: 'app-dataset-info',
  imports: [],
  templateUrl: './dataset-info.component.html',
  styleUrl: './dataset-info.component.scss',
})
export class DatasetInfoComponent {
  dataset = input.required<GDALDataset>();
}
