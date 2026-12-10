import { ComponentFixture, TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it } from 'vitest';

import { HarmonyJob, HarmonyJobStatus } from '@models';
import { buildHarmonyJob } from '@testing/harmony-factory';

import { HarmonyJobStatusComponent } from './harmony-job-status.component';

describe('HarmonyJobStatusComponent', () => {
  let fixture: ComponentFixture<HarmonyJobStatusComponent>;
  let el: HTMLElement;

  const render = (job: HarmonyJob) => {
    fixture.componentRef.setInput('job', job);
    fixture.detectChanges();
  };

  const icon = () => el.querySelector('mat-icon');

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HarmonyJobStatusComponent],
    });
    fixture = TestBed.createComponent(HarmonyJobStatusComponent);
    el = fixture.nativeElement;
  });

  it('should be created', () => {
    const job = buildHarmonyJob({ status: 'ready' });
    render(job);
    expect(fixture.componentInstance).toBeTruthy();
  });

  describe('loading', () => {
    const loadingJob = buildHarmonyJob({ status: 'running', state: 'loading' });
    beforeEach(() => render(loadingJob));

    it('shows the loading text', () => {
      expect(el.textContent).toContain('Loading...');
    });

    it('shows the spinning progress icon', () => {
      expect(icon()?.textContent?.trim()).toBe('autorenew');
      expect(icon()?.classList).toContain('status-running');
    });
  });

  describe('loaded', () => {
    const statuses: HarmonyJobStatus[] = [
      'ready',
      'queued',
      'running',
      'successful',
      'failed',
      'canceled',
      'warning',
    ];

    it.each(statuses)('renders text, icon, and class for "%s"', (status) => {
      render(buildHarmonyJob({ status }));

      expect(el.textContent).toContain(status);
      expect(icon()?.textContent?.trim()).toBeTruthy();
      expect(icon()?.classList).toContain(`status-${status}`);
    });

    it('does not show the loading text', () => {
      const job = buildHarmonyJob({ status: 'successful' });
      render(job);
      expect(el.textContent).not.toContain('Loading...');
    });
  });

  describe('input changes', () => {
    it('updates the icon and class when status changes', () => {
      const queued = buildHarmonyJob({ status: 'queued' });
      render(queued);

      const failed = buildHarmonyJob({ status: 'failed' });
      fixture.componentRef.setInput('job', failed);
      fixture.detectChanges();

      expect(icon()?.textContent?.trim()).toBe('error');
      expect(icon()?.classList).toContain('status-failed');
      expect(icon()?.classList).not.toContain('status-queued');
    });

    it('swaps from loading to loaded', () => {
      const loadingJob = buildHarmonyJob({
        status: 'running',
        state: 'loading',
      });
      render(loadingJob);
      expect(el.textContent).toContain('Loading...');

      const loadedJob = buildHarmonyJob({
        status: 'running',
        state: 'loaded',
      });
      fixture.componentRef.setInput('job', loadedJob);
      fixture.detectChanges();

      expect(el.textContent).not.toContain('Loading...');
      expect(el.textContent).toContain('running');
    });
  });
});
