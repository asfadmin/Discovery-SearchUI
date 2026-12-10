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

  const chip = () => el.querySelector('app-dataset-chip');
  const icon = () => el.querySelector('mat-icon');

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HarmonyJobStatusComponent],
    });
    fixture = TestBed.createComponent(HarmonyJobStatusComponent);
    el = fixture.nativeElement;
  });

  it('should be created', () => {
    render(buildHarmonyJob({ status: 'ready' }));
    expect(fixture.componentInstance).toBeTruthy();
  });

  describe('loading', () => {
    beforeEach(() =>
      render(buildHarmonyJob({ status: 'running', state: 'loading' })),
    );

    it('shows the loading text', () => {
      expect(el.textContent).toContain('Loading...');
    });

    it('shows the spinning progress icon', () => {
      expect(icon()?.textContent?.trim()).toBe('autorenew');
      expect(icon()?.classList).toContain('spinning');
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

    it.each(statuses)(
      'renders text, icon, and chip class for "%s"',
      (status) => {
        render(buildHarmonyJob({ status }));

        expect(el.textContent).toContain(status);
        expect(icon()?.textContent?.trim()).toBeTruthy();
        expect(chip()?.classList).toContain(`chip-${status}`);
      },
    );

    it('spins the icon only while running', () => {
      render(buildHarmonyJob({ status: 'running' }));
      expect(icon()?.classList).toContain('spinning');

      render(buildHarmonyJob({ status: 'successful' }));
      expect(icon()?.classList).not.toContain('spinning');
    });

    it('does not show the loading text', () => {
      render(buildHarmonyJob({ status: 'successful' }));
      expect(el.textContent).not.toContain('Loading...');
    });
  });

  describe('input changes', () => {
    it('updates the icon and chip class when status changes', () => {
      render(buildHarmonyJob({ status: 'queued' }));

      render(buildHarmonyJob({ status: 'failed' }));

      expect(icon()?.textContent?.trim()).toBe('error');
      expect(chip()?.classList).toContain('chip-failed');
      expect(chip()?.classList).not.toContain('chip-queued');
    });

    it('swaps from loading to loaded', () => {
      render(buildHarmonyJob({ status: 'running', state: 'loading' }));
      expect(el.textContent).toContain('Loading...');

      render(buildHarmonyJob({ status: 'running', state: 'loaded' }));

      expect(el.textContent).not.toContain('Loading...');
      expect(el.textContent).toContain('running');
    });
  });
});
