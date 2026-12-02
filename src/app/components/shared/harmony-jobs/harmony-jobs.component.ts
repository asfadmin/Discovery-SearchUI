import { Component } from '@angular/core';

import { HarmonyJobsListComponent } from './harmony-jobs-list/harmony-jobs-list.component';
import { HarmonyJobsPaginatorComponent } from './harmony-jobs-paginator/harmony-jobs-paginator.component';

@Component({
  selector: 'app-harmony-jobs',
  imports: [HarmonyJobsListComponent, HarmonyJobsPaginatorComponent],
  templateUrl: './harmony-jobs.component.html',
  styleUrl: './harmony-jobs.component.scss',
})
export class HarmonyJobsComponent {}
