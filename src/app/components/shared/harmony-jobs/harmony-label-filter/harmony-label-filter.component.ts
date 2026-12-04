import {
  Component,
  effect,
  linkedSignal,
  model,
  untracked,
} from '@angular/core';
import { form, FormField } from '@angular/forms/signals';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';

@Component({
  selector: 'app-harmony-label-filter',
  imports: [MatFormFieldModule, MatInputModule, FormField],
  template: `
    <mat-form-field appearance="outline">
      <mat-label>Label</mat-label>
      <input matInput [formField]="labelForm.text" placeholder="My Label" />
      <mat-hint>Comma-separated list</mat-hint>
    </mat-form-field>
  `,
})
export class HarmonyLabelFilterComponent {
  label = model.required<string>();

  private state = linkedSignal(() => ({ text: this.label() }));
  protected labelForm = form(this.state);

  constructor() {
    effect(() => {
      const text = this.state().text;
      if (!text) {
        return;
      }

      const next = text.trim();
      if (next !== untracked(this.label)) {
        this.label.set(next);
      }
    });
  }
}
