import {
  HttpClient,
  HttpHeaders,
  HttpParameterCodec,
  HttpParams,
} from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';

import { HarmonyJob, HarmonyJobsResp } from '@models';

const HARMONY_JOBS_URL = 'https://harmony.earthdata.nasa.gov/jobs';

// Angular's default codec leaves characters like , + & = unescaped in values and get jobs escapes commas.
// https://harmony.earthdata.nasa.gov/docs#getting-the-list-of-jobs-for-a-user
const strictCodec: HttpParameterCodec = {
  encodeKey: (k) => encodeURIComponent(k),
  encodeValue: (v) => encodeURIComponent(v),
  decodeKey: (k) => decodeURIComponent(k),
  decodeValue: (v) => decodeURIComponent(v),
};

@Injectable({ providedIn: 'root' })
export class HarmonyService {
  private http = inject(HttpClient);

  getJobs$(token: string, label?: string): Observable<HarmonyJobsResp> {
    const params = label
      ? new HttpParams({ encoder: strictCodec }).set('label', label)
      : new HttpParams({ encoder: strictCodec });

    return this.get<HarmonyJobsResp>(HARMONY_JOBS_URL, token, params);
  }

  getPage$(pageUrl: string, token: string): Observable<HarmonyJobsResp> {
    return this.get<HarmonyJobsResp>(pageUrl, token);
  }

  getJob$(jobId: string, token: string): Observable<HarmonyJob> {
    return this.get<HarmonyJob>(`${HARMONY_JOBS_URL}/${jobId}`, token);
  }

  private get<T>(
    url: string,
    token: string,
    params?: HttpParams,
  ): Observable<T> {
    return this.http.get<T>(url, {
      headers: new HttpHeaders({
        Accept: 'application/json',
        Authorization: `Bearer ${token}`,
      }),
      params,
      withCredentials: false,
    });
  }
}
