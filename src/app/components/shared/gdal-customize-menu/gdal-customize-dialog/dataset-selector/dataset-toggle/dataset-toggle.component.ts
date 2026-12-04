import { Component, computed, input, model } from '@angular/core';
import { FormValueControl } from '@angular/forms/signals';
import { MatButtonModule } from '@angular/material/button';
import { MatPseudoCheckbox } from '@angular/material/core';

@Component({
  selector: 'app-dataset-toggle',
  imports: [MatPseudoCheckbox, MatButtonModule],
  templateUrl: './dataset-toggle.component.html',
  styleUrl: './dataset-toggle.component.scss',
})
export class DatasetToggleComponent implements FormValueControl<string[]> {
  readonly value = model.required<string[]>();
  datasetPath = input.required<string>();
  isChecked = computed(() => this.value().includes(this.datasetPath()));
  isDisabled = computed(() => this.datasetPath() === null);

  toggle() {
    if (this.isDisabled()) {
      return;
    }

    if (this.isChecked()) {
      this.value.update((value) =>
        value.filter((path) => path !== this.datasetPath()),
      );
      return;
    }

    this.value.update((value) => [...value, this.datasetPath()]);
  }
}
