import { Component, inject, linkedSignal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { TranslatePipe } from '@ngx-translate/core';

import { HarmonyService } from '@services/harmony/harmonyStore.service';

@Component({
  selector: 'app-harmony-label-filter',
  imports: [
    MatFormFieldModule,
    MatInputModule,
    FormsModule,
    TranslatePipe,
    MatButtonModule,
  ],
  template: `
    <mat-form-field appearance="outline">
      <mat-label>Job Label</mat-label>
      <input matInput [(ngModel)]="label" />
      <mat-hint>Filter jobs by label</mat-hint>
    </mat-form-field>
    <button matButton (click)="setLabel()">{{ 'SEARCH' | translate }}</button>
  `,
})
export class HarmonyLabelFilterComponent {
  label = linkedSignal<string | null>(() => this.harmonyService.filterLabel());
  harmonyService = inject(HarmonyService);

  private state = linkedSignal(() => ({ text: this.label() ?? '' }));

  setLabel() {
    this.harmonyService.setLabel(this.label());
  }
}
