import { DatePipe } from '@angular/common';
import { Component, computed, inject } from '@angular/core';
import { MatChipsModule } from '@angular/material/chips';
import { MatListModule } from '@angular/material/list';

import { HarmonyJob } from '../harmony.model';
import { HarmonyService } from '../harmony.service';
import { HarmonyStore } from '../harmony.store';

@Component({
  selector: 'app-harmony-jobs-list',
  imports: [DatePipe, MatListModule, MatChipsModule],
  template: `
    @if (loadingJobs()) {
      <div class="loading-message">Loading Jobs...</div>
    }

    <mat-nav-list>
      @for (job of jobs(); track job.jobID) {
        <mat-list-item (click)="getJob(job)">
          <span class="job">
            <span class="job-info">
              <span matListItemTitle>
                <b>{{ job.createdAt | date }}</b>
              </span>
              <span matListItemLine>
                {{ job.serviceName }} ({{ job.labels }})
              </span>
            </span>

            <span class="job-actions">
              @if (job?.state === 'loading') {
                <mat-chip>Loading...</mat-chip>
              } @else {
                <mat-chip>{{ job.status }}</mat-chip>
              }
            </span>
          </span>
        </mat-list-item>

        @if (job.links.length > 1) {
          <ul class="job-links">
            @for (link of job.links; track link.href) {
              <li>
                <a [href]="link.href" target="_blank" rel="noopener">
                  <span class="link-title">{{ link.title }}</span>
                  <span class="link-type">{{ link.type }}</span>
                </a>
              </li>
            }
          </ul>
        }
      }
    </mat-nav-list>
  `,
  styles: `
    .loading-message {
      padding: 0.5em 0;
    }

    .job {
      display: flex;
      flex-direction: row;
      justify-content: space-between;
      align-items: center;
      width: 100%;
    }

    .job-info {
      min-width: 0;
      overflow-wrap: anywhere;
    }

    .job-actions {
      flex: none;
    }

    .job-links {
      list-style: none;
      margin: 0 0 0.75em 1em;
      padding: 0 0 0 1em;
      display: flex;
      flex-direction: column;
      gap: 0.35em;
    }

    .job-links a {
      display: flex;
      justify-content: space-between;
      gap: 1em;
      text-decoration: none;
      overflow-wrap: anywhere;
    }

    .job-links a:hover {
      text-decoration: underline;
    }

    .link-type {
      flex: none;
      font-size: 0.85em;
    }
  `,
})
export class HarmonyJobsListComponent {
  harmony = inject(HarmonyService);
  store = inject(HarmonyStore);

  jobs = computed(() => this.store.jobs());
  loadingJobs = computed(() => this.store.areJobsLoading());

  async getJob(job: HarmonyJob) {
    await this.store.getJob(job.jobID);
  }
}
