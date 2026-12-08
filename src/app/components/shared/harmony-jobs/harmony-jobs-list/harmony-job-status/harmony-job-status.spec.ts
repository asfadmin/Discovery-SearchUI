import { ComponentFixture, TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it } from 'vitest';

import { HarmonyJobStatus } from '@models';

import { HarmonyJobStatusComponent } from './harmony-job-status.component';

describe('HarmonyJobStatusComponent', () => {
  let fixture: ComponentFixture<HarmonyJobStatusComponent>;
  let el: HTMLElement;

  const render = (status: HarmonyJobStatus, isLoading = false) => {
    fixture.componentRef.setInput('status', status);
    fixture.componentRef.setInput('isLoading', isLoading);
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
    render('ready');
    expect(fixture.componentInstance).toBeTruthy();
  });

  describe('loading', () => {
    beforeEach(() => render('running', true));

    it('shows the loading text', () => {
      expect(el.textContent).toContain('Loading...');
    });

    it('shows the spinning progress icon', () => {
      expect(icon()?.textContent?.trim()).toBe('autorenew');
      expect(icon()?.classList).toContain('status-running');
    });
  });

  describe('loaded', () => {
    it.each<[HarmonyJobStatus, string]>([
      ['ready', 'play_circle_outline'],
      ['queued', 'schedule'],
      ['running', 'sync'],
      ['successful', 'check_circle'],
      ['failed', 'error'],
      ['canceled', 'block'],
      ['warning', 'warning'],
    ])('renders text, icon, and class for "%s"', (status, expectedIcon) => {
      render(status);

      expect(el.textContent).toContain(status);
      expect(icon()?.textContent?.trim()).toBe(expectedIcon);
      expect(icon()?.classList).toContain(`status-${status}`);
    });

    it('does not show the loading text', () => {
      render('successful');
      expect(el.textContent).not.toContain('Loading...');
    });
  });

  describe('input changes', () => {
    it('updates the icon and class when status changes', () => {
      render('queued');

      fixture.componentRef.setInput('status', 'failed');
      fixture.detectChanges();

      expect(icon()?.textContent?.trim()).toBe('error');
      expect(icon()?.classList).toContain('status-failed');
      expect(icon()?.classList).not.toContain('status-queued');
    });

    it('swaps from loading to loaded', () => {
      render('running', true);
      expect(el.textContent).toContain('Loading...');

      fixture.componentRef.setInput('isLoading', false);
      fixture.detectChanges();

      expect(el.textContent).not.toContain('Loading...');
      expect(el.textContent).toContain('running');
    });
  });
});
