import { Component, effect, model, signal } from '@angular/core';
import { form, FormField } from '@angular/forms/signals';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';

@Component({
  selector: 'app-harmony-label-filter',
  imports: [MatFormFieldModule, MatInputModule, FormField],
  template: `
    <mat-form-field appearance="outline">
      <mat-label>Labels</mat-label>
      <input
        matInput
        [formField]="labelForm.text"
        placeholder="my-label, other-label"
      />
      <mat-hint>Comma-separated list</mat-hint>
    </mat-form-field>
  `,
})
export class HarmonyLabelFilterComponent {
  labels = model<string[]>([]);

  private state = signal({ text: this.labels().join(', ') });
  protected labelForm = form(this.state);

  constructor() {
    effect(() => {
      const next = this.state()
        .text.split(',')
        .map((l) => l.trim())
        .filter(Boolean);

      const curr = this.labels();
      const unchanged = this.sameLabels(curr, next);

      if (!unchanged) {
        this.labels.set(next);
      }
    });
  }

  sameLabels = (a: string[], b: string[]) => {
    const sa = new Set(a);
    const sb = new Set(b);
    return sa.size === sb.size && [...sa].every((l) => sb.has(l));
  };
}
