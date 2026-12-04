import { Component, inject } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatDialogRef } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { TranslatePipe } from '@ngx-translate/core';

@Component({
  selector: 'app-step-by-step',
  imports: [MatIconModule, TranslatePipe, MatButtonModule],
  templateUrl: './step-by-step.component.html',
  styleUrl: './step-by-step.component.scss',
})
export class StepByStepComponent {
  readonly dialogRef = inject(MatDialogRef<unknown>);
}
