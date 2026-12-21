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
