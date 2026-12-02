import { Component, computed, inject } from '@angular/core';
import { MatIconButton } from '@angular/material/button';
import { MatIcon } from '@angular/material/icon';
import { MatTooltip } from '@angular/material/tooltip';

import { HarmonyLink } from '../harmony.model';
import { HarmonyStore } from '../harmony.store';

@Component({
  selector: 'app-harmony-jobs-paginator',
  imports: [MatIconButton, MatIcon, MatTooltip],
  template: `
    <div class="jobs-footer">
      @if (paginator(); as paginator) {
        <div>
          @if (paginator.first; as first) {
            <button
              mat-icon-button
              matTooltip="First page"
              aria-label="First page"
              (click)="loadPage(first)"
            >
              <mat-icon>first_page</mat-icon>
            </button>
          }
          @if (paginator.prev; as prev) {
            <button
              mat-icon-button
              matTooltip="Previous page"
              aria-label="Previous page"
              (click)="loadPage(prev)"
            >
              <mat-icon>chevron_left</mat-icon>
            </button>
          }
        </div>

        <div>
          {{ title() }}
        </div>

        <div>
          @if (paginator.next; as next) {
            <button
              mat-icon-button
              matTooltip="Next page"
              aria-label="Next page"
              (click)="loadPage(next)"
            >
              <mat-icon>chevron_right</mat-icon>
            </button>
          }

          @if (paginator.last; as last) {
            <button
              mat-icon-button
              matTooltip="Last page"
              aria-label="Last page"
              (click)="loadPage(last)"
            >
              <mat-icon>last_page</mat-icon>
            </button>
          }
        </div>
      }
    </div>
  `,
  styles: `
    .jobs-footer {
      flex: none;
      padding: 0.5em 1em;
      display: flex;
      flex-direction: row;
      align-items: center;
      justify-content: center;
      gap: 1em;
    }

    .jobs-footer > div {
      display: flex;
      flex-direction: row;
      align-items: center;
    }
  `,
})
export class HarmonyJobsPaginatorComponent {
  store = inject(HarmonyStore);

  loadingJobs = computed(() => this.store.areJobsLoading());
  paginator = computed(() => this.store.paginator());
  title = computed(() => {
    const title = this.paginator().self.title;

    const parts = title.split('(');
    if (parts) {
      console.log(parts);
      return `(${parts.at(-1)}`;
    } else {
      return title;
    }
  });

  async loadPage(page: HarmonyLink) {
    await this.store.loadPage(page);
  }
}
