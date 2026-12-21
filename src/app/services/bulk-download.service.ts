import { HttpClient, HttpResponse } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';

import { EnvironmentService } from '@services/environment.service';
import { DownloadQueueItem } from '@store/queue';

@Injectable({
  providedIn: 'root',
})
export class BulkDownloadService {
  private http = inject(HttpClient);
  private env = inject(EnvironmentService);

  private get url(): string {
    return this.env.currentEnv.bulk_download;
  }

  public downloadScript$(
    products: DownloadQueueItem[],
  ): Observable<HttpResponse<Blob>> {
    const productsStr = products
      .map((product) => product.downloadUrl)
      .join(',');

    const formData = new FormData();
    formData.append('products', productsStr);

    return this.http.post<Blob>(this.url, formData, {
      responseType: 'blob' as 'json',
      observe: 'response',
    });
  }
}
