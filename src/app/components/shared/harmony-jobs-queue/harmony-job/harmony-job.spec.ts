import { inputBinding, signal, twoWayBinding } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MatListItem } from '@angular/material/list';
import { By } from '@angular/platform-browser';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { HarmonyJob } from '@models';
import { HarmonyService } from '@services';
import {
  buildExpiredHarmonyJob,
  buildHarmonyJob,
  buildLinks,
} from '@testing/harmony-factory';

import { HarmonyJobComponent } from './harmony-job.component';

describe('HarmonyJobComponent', () => {
  let fixture: ComponentFixture<HarmonyJobComponent>;
  let el: HTMLElement;

  const job = signal<HarmonyJob>(null);
  const selectedJobs = signal<string[]>([]);
  const jobsById = signal<Map<string, HarmonyJob>>(new Map());
  const getJob = vi.fn();

  const render = (newJob: HarmonyJob) => {
    job.set(newJob);
    jobsById.update((old) => new Map(old).set(newJob.jobID, newJob));
    fixture.detectChanges();
  };

  const listItem = () =>
    fixture.debugElement.query(By.directive(MatListItem))
      .componentInstance as MatListItem;

  const listItemEl = () =>
    fixture.debugElement.query(By.directive(MatListItem))
      .nativeElement as HTMLElement;

  const jobDetail = () => el.querySelector('app-harmony-job-detail');

  beforeEach(() => {
    selectedJobs.set([]);
    jobsById.set(new Map());
    getJob.mockReset();

    TestBed.configureTestingModule({
      imports: [HarmonyJobComponent],
      providers: [
        {
          provide: HarmonyService,
          useValue: { getJob: getJob, jobsById: jobsById },
        },
      ],
    });
    fixture = TestBed.createComponent(HarmonyJobComponent, {
      bindings: [
        twoWayBinding('selectedJobs', selectedJobs),
        inputBinding('job', job),
      ],
    });
    el = fixture.nativeElement;
  });

  it('should be created', () => {
    render(buildHarmonyJob());
    expect(fixture.componentInstance).toBeTruthy();
  });

  describe('expired', () => {
    it('be disabled if expired', () => {
      render(buildExpiredHarmonyJob());
      expect(listItem().disabled).toBe(true);
    });

    it('not disabled if valid', () => {
      render(buildHarmonyJob());
      expect(listItem().disabled).toBe(false);
    });

    it('does not toggle job if expired', () => {
      render(buildExpiredHarmonyJob());

      listItemEl().click();
      expect(selectedJobs()).toEqual([]);
    });

    it('toggle job if valid', () => {
      const job = buildHarmonyJob({ jobID: 'my-job-id' });
      render(job);

      listItemEl().click();
      expect(selectedJobs()).toEqual([job.jobID]);
    });
  });

  describe('loaded job', () => {
    it('shows number of data files if loaded', () => {
      render(buildHarmonyJob({ state: 'loaded', links: buildLinks(5) }));

      expect(el.querySelector('.num-links')?.textContent?.trim()).toBe(
        '5 Data Files',
      );
    });

    it('uses the singular for one data file', () => {
      render(buildHarmonyJob({ state: 'loaded', links: buildLinks(1) }));

      expect(el.querySelector('.num-links')?.textContent?.trim()).toBe(
        '1 Data File',
      );
    });

    it('does not show the count while the job is not loaded', () => {
      render(buildHarmonyJob({ links: buildLinks(5) }));

      expect(el.querySelector('.num-links')).toBeNull();
    });
  });

  describe('selected job', () => {
    it('show details if selected', () => {
      const job = buildHarmonyJob({ jobID: 'my-job-id' });
      selectedJobs.set([job.jobID]);
      render(job);

      expect(jobDetail()).not.toBeNull();
    });

    it('hide if not selected', () => {
      const job = buildHarmonyJob({ jobID: 'my-job-id' });
      selectedJobs.set(['my-other-job-id']);
      render(job);

      expect(jobDetail()).toBeNull();
    });

    it('hide if no job selected', () => {
      render(buildHarmonyJob({ jobID: 'my-job-id' }));
      selectedJobs.set([]);

      expect(jobDetail()).toBeNull();
    });
  });
});
