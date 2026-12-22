import { CMRProduct } from '@models';

export type DownloadQueueItem = CMRProduct | HarmonyQueueItem;

export const isCMRProduct = (item: DownloadQueueItem): item is CMRProduct =>
  'metadata' in item;

export const isHarmonyQueueItem = (
  item: DownloadQueueItem,
): item is HarmonyQueueItem => !isCMRProduct(item);

export interface HarmonyQueueItem {
  id: string;
  downloadUrl: string;
  name: string;
  bytes?: number;
}

export interface SelectedItems {
  id: string;
  url: string;
}

export type Tab = 'downloads' | 'harmony';
export interface QueueTab {
  id: Tab;
  label: string;
}

export const QUEUE_TABS: QueueTab[] = [
  { id: 'downloads', label: 'Downloads' },
  { id: 'harmony', label: 'Harmony' },
];
