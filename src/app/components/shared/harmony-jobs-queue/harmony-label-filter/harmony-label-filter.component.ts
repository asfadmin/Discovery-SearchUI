import {
  Component,
  effect,
  inject,
  linkedSignal,
  untracked,
} from '@angular/core';
import { form, FormField } from '@angular/forms/signals';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { TranslatePipe } from '@ngx-translate/core';

import { HarmonyService } from '@services';

@Component({
  selector: 'app-harmony-label-filter',
  imports: [
    MatFormFieldModule,
    MatInputModule,
    FormField,
    TranslatePipe,
    MatButtonModule,
  ],
  template: `
    <mat-form-field appearance="outline">
      <mat-label>Job Label</mat-label>
      <input matInput [formField]="labelForm.text" />
      <mat-hint>Filter jobs by label</mat-hint>
    </mat-form-field>
    <button matButton (click)="setLabel()">{{ 'SEARCH' | translate }}</button>
  `,
})
export class HarmonyLabelFilterComponent {
  label = linkedSignal<string | null>(() => this.harmonyService.label());
  harmonyService = inject(HarmonyService);

  private state = linkedSignal(() => ({ text: this.label() ?? '' }));
  protected labelForm = form(this.state);

  setLabel() {
    this.harmonyService.label.set(this.label());
  }

  constructor() {
    effect(() => {
      const next = this.state().text.trim() || null;
      if (next !== untracked(this.label)) {
        this.label.set(next);
      }
    });
  }
}
