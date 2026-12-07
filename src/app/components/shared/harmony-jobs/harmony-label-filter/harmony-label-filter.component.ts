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
      <mat-label>Job Label</mat-label>
      <input matInput [formField]="labelForm.text" placeholder="My Label" />
      <mat-hint>Comma-separated list</mat-hint>
    </mat-form-field>
  `,
})
export class HarmonyLabelFilterComponent {
  label = model<string | null>(null);

  private state = linkedSignal(() => ({ text: this.label() ?? '' }));
  protected labelForm = form(this.state);

  constructor() {
    effect(() => {
      const next = this.state().text.trim() || null;
      if (next !== untracked(this.label)) {
        this.label.set(next);
      }
    });
  }
}
