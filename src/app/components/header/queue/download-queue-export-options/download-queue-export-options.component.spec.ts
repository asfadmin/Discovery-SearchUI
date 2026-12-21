import { HarnessLoader } from '@angular/cdk/testing';
import { TestbedHarnessEnvironment } from '@angular/cdk/testing/testbed';
import { outputBinding } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MatMenuHarness } from '@angular/material/menu/testing';
import { provideTranslateService } from '@ngx-translate/core';
import { beforeEach, describe, expect, it, Mock, vi } from 'vitest';

import { AsfApiOutputFormat } from '@models';
import { NotificationService } from '@services';
import { DownloadQueueItem } from '@store/queue';
import { productFactory } from '@testing/product-factory';

import {
  DownloadActionFormats,
  DownloadQueueExportOptionsComponent,
} from './download-queue-export-options.component';

describe('DownloadQueueExportOptionsComponent', () => {
  let fixture: ComponentFixture<DownloadQueueExportOptionsComponent>;
  let loader: HarnessLoader;
  let downloadSpy: Mock<(format: DownloadActionFormats) => void>;
  // let el: HTMLElement;

  const render = (products: DownloadQueueItem[]) => {
    fixture.componentRef.setInput('products', products);
    fixture.detectChanges();
  };

  const dataMenu = (triggerText: string | RegExp) =>
    loader.getHarness(MatMenuHarness.with({ triggerText: triggerText }));

  beforeEach(() => {
    downloadSpy = vi.fn();

    TestBed.configureTestingModule({
      imports: [DownloadQueueExportOptionsComponent],
      providers: [
        {
          provide: NotificationService,
          useValue: { clipboardCopyQueue: vi.fn() },
        },

        provideTranslateService(),
      ],
    });

    fixture = TestBed.createComponent(DownloadQueueExportOptionsComponent, {
      bindings: [outputBinding('download', downloadSpy)],
    });
    loader = TestbedHarnessEnvironment.loader(fixture);
    // el = fixture.nativeElement;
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
      expect(downloadSpy).toHaveBeenCalledWith(format);
    });

    it.for(metadataFormats)(
      'metadata download: %s',
      async ([label, format]) => {
        const product = productFactory.withBasicInfo('gcov').build();
        render([product]);

        const downloadMenu = await dataMenu(/\bMETADATA_DOWNLOAD/);

        await downloadMenu.clickItem({ text: label });
        expect(downloadSpy).toHaveBeenCalledWith(format);
      },
    );
  });
});
