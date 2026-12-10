import { signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MatListItem } from '@angular/material/list';
import { By } from '@angular/platform-browser';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { HarmonyJob } from '@models';
import { HarmonyStore } from '@store';
import {
  buildExpiredHarmonyJob,
  buildHarmonyJob,
} from '@testing/harmony-factory';

import { HarmonyJobComponent } from './harmony-job.component';

describe('HarmonyJobComponent', () => {
  let fixture: ComponentFixture<HarmonyJobComponent>;

  const selectedJobId = signal<string | null>(null);
  const toggleSelected = vi.fn();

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

  beforeEach(() => {
    selectedJobId.set(null);
    toggleSelected.mockReset();

    TestBed.configureTestingModule({
      imports: [HarmonyJobComponent],
      providers: [
        { provide: HarmonyStore, useValue: { selectedJobId, toggleSelected } },
      ],
    });
    fixture = TestBed.createComponent(HarmonyJobComponent);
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
});
