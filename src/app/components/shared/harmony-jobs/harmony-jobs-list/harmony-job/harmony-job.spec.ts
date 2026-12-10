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

    it('Not disabled if valid', () => {
      render(buildHarmonyJob());
      expect(listItem().disabled).toBe(false);
    });
  });
});
