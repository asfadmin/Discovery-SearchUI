import { HarnessLoader } from '@angular/cdk/testing';
import { TestbedHarnessEnvironment } from '@angular/cdk/testing/testbed';
import { outputBinding, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MatMenuHarness } from '@angular/material/menu/testing';
import { provideTranslateService } from '@ngx-translate/core';
import { ClipboardService } from 'ngx-clipboard';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { AsfApiOutputFormat } from '@models';
import { NotificationService } from '@services';
import { DownloadQueueItem } from '@store/queue';
import { buildCMRProduct, productFactory } from '@testing/product-factory';

import {
  DownloadActionFormats,
  DownloadQueueExportOptionsComponent,
} from './download-queue-export-options.component';

describe('DownloadQueueExportOptionsComponent', () => {
  let fixture: ComponentFixture<DownloadQueueExportOptionsComponent>;
  let loader: HarnessLoader;

  const download = signal<DownloadActionFormats>(null);
  const copy = signal<string | null>(null);

  let el: HTMLElement;

  const render = (products: DownloadQueueItem[]) => {
    fixture.componentRef.setInput('products', products);
    fixture.detectChanges();
  };

  const dataMenu = (triggerText: string | RegExp) =>
    loader.getHarness(MatMenuHarness.with({ triggerText: triggerText }));

  beforeEach(() => {
    download.set(null);

    TestBed.configureTestingModule({
      imports: [DownloadQueueExportOptionsComponent],
      providers: [
        {
          provide: NotificationService,
          useValue: { clipboardCopyQueue: vi.fn() },
        },
        {
          provide: ClipboardService,
          useValue: {
            copyFromContent: vi.fn((clipboard) => copy.set(clipboard)),
          },
        },

        provideTranslateService(),
      ],
    });

    fixture = TestBed.createComponent(DownloadQueueExportOptionsComponent, {
      bindings: [
        outputBinding<DownloadActionFormats>('download', (format) =>
          download.set(format),
        ),
      ],
    });
    loader = TestbedHarnessEnvironment.loader(fixture);
    el = fixture.nativeElement;
  });

  it('work if no products are provided', () => {
    render([]);
    expect(fixture.componentInstance).toBeTruthy();
    expect(fixture.componentInstance.isMobile()).toBe(false);
  });

  describe('Download products with different formats', () => {
    const dataFormats = [
      ['DOWNLOAD_PYTHON_SCRIPT_PY', 'download-script'],
      ['METADATA_METALINK', AsfApiOutputFormat.METALINK],
    ];
    const metadataFormats = [
      ['METADATA_CSV', AsfApiOutputFormat.CSV],
      ['METADATA_KML', AsfApiOutputFormat.KML],
      ['METADATA_GEOJSON', AsfApiOutputFormat.GEOJSON],
    ];

    it.for(dataFormats)('data download format: %s', async ([label, format]) => {
      const product = productFactory.withBasicInfo('gcov').build();
      render([product]);

      const downloadMenu = await dataMenu(/\bDATA_DOWNLOAD/);

      await downloadMenu.clickItem({ text: label });
      expect(download()).toEqual(format);
    });

    it.for(metadataFormats)(
      'metadata download: %s',
      async ([label, format]) => {
        const product = productFactory.withBasicInfo('gcov').build();
        render([product]);

        const downloadMenu = await dataMenu(/\bMETADATA_DOWNLOAD/);

        await downloadMenu.clickItem({ text: label });
        expect(download()).toEqual(format);
      },
    );
  });

  describe('Can file ids even with different types of products in queue', () => {
    const cmrProducts = ['id1', 'id2', 'id3'].map((id) =>
      buildCMRProduct({ id }),
    );

    it('Copy works with an empty queue', async () => {
      render([]);
      const button = el.querySelector<HTMLButtonElement>(
        'button[aria-label="COPY_FILE_IDS"]',
      );

      button.click();
      expect(copy()).toEqual('');
    });

    it('Works with CMR products', async () => {
      render(cmrProducts);
      const button = el.querySelector<HTMLButtonElement>(
        'button[aria-label="COPY_FILE_IDS"]',
      );

      button.click();
      expect(copy()).toEqual('id1\nid2\nid3');
    });

    it('File ids ignore non cmr products', async () => {
      // TODO
    });
  });
});
