import { signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MatListItem } from '@angular/material/list';
import { By } from '@angular/platform-browser';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { HarmonyJobsQueueStore } from '@components/shared/harmony-jobs-queue/harmony-jobs-queue.store';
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

  const selectedJobId = signal<string | null>(null);
  const toggleSelected = vi.fn();
  const getJob = vi.fn();

  const render = (job: HarmonyJob) => {
    fixture.componentRef.setInput('job', job);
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
    selectedJobId.set(null);
    toggleSelected.mockReset();
    getJob.mockReset();

    TestBed.configureTestingModule({
      imports: [HarmonyJobComponent],
      providers: [
        {
          provide: HarmonyJobsQueueStore,
          useValue: { selectedJobId, toggleSelected },
        },
        {
          provide: HarmonyService,
          useValue: { getJob },
        },
      ],
    });
    fixture = TestBed.createComponent(HarmonyJobComponent);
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
      expect(toggleSelected).not.toHaveBeenCalled();
    });

    it('toggle job if valid', () => {
      const job = buildHarmonyJob({ jobID: 'my-job-id' });
      render(job);

      listItemEl().click();
      expect(toggleSelected).toHaveBeenCalledExactlyOnceWith(job.jobID);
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
      selectedJobId.set(job.jobID);
      render(job);

      expect(jobDetail()).not.toBeNull();
    });

    it('hide if not selected', () => {
      const job = buildHarmonyJob({ jobID: 'my-job-id' });
      selectedJobId.set('my-other-job-id');
      render(job);

      expect(jobDetail()).toBeNull();
    });

    it('hide if no job selected', () => {
      render(buildHarmonyJob({ jobID: 'my-job-id' }));
      selectedJobId.set(null);

      expect(jobDetail()).toBeNull();
    });
  });
});
