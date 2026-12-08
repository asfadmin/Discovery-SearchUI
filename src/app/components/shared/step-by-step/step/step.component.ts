import { Component, computed, input } from '@angular/core';
import { FieldTree } from '@angular/forms/signals';
import { MatIconModule } from '@angular/material/icon';
import { MatTooltipModule } from '@angular/material/tooltip';
import { TranslatePipe } from '@ngx-translate/core';

@Component({
  selector: 'app-step',
  imports: [MatTooltipModule, TranslatePipe, MatIconModule],
  templateUrl: './step.component.html',
  styleUrl: './step.component.scss',
  host: {
    '[class.expanded]': 'expanded()',
  },
})
export class StepComponent<T = any> {
  public expanded = computed(() => {
    if (!this.expand()) {
      return false;
    }

    if (this.predecessor() === null) {
      return true;
    }

    if (!this.predecessor().expanded()) {
      return false;
    }

    if (this.predecessor().fieldTree() === null) {
      return true;
    }

    return this.predecessor().fieldTree()().valid();
  });

  public fieldTree = input<FieldTree<T> | null>(null);

  expand = input<boolean>(true);
  predecessor = input<StepComponent | null>(null);
  errorType = input<string>('error');
  collapseIcon = input<string>('keyboard_arrow_up');
  expandIcon = input<string>('keyboard_arrow_down');
  successIcon = input<string>('check');
  errorIcon = input<string>('error');

  configureIcon = computed(() => {
    if (this.fieldTree()?.().invalid()) {
      return this.errorIcon();
    }

    if (this.expanded()) {
      if (this.fieldTree()?.().dirty()) {
        return this.successIcon();
      }

      return this.expandIcon();
    }

    return this.collapseIcon();
  });

  public tooltip = computed<string>(
    () =>
      this.predecessor()?.fieldTree()?.().errorSummary().filter(Boolean)[0]
        ?.message ?? this.predecessor()?.tooltip(),
  );
}
