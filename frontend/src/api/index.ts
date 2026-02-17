import axios from 'axios';

export const api = axios.create({
  baseURL: '/api',
  timeout: 60_000,
});

export interface UploadResult {
  token: string;
  url: string;
  mode: 'once' | 'timed';
  expiresAt: string;
  filename: string;
  size: number;
}

export interface FileMeta {
  filename: string;
  size: number;
  mimetype: string;
  mode: 'once' | 'timed';
  expiresAt: string;
  secondsLeft: number;
}

export async function uploadFile(
  file: File,
  mode: 'once' | 'timed',
  ttl: number,
  onProgress?: (percent: number) => void
): Promise<UploadResult> {
  const form = new FormData();
  form.append('file', file);
  form.append('mode', mode);
  form.append('ttl', String(ttl));

  const { data } = await api.post<UploadResult>('/upload', form, {
    onUploadProgress: (e) => {
      if (onProgress && e.total) {
        onProgress(Math.round((e.loaded / e.total) * 100));
      }
    },
  })

  return data;
}

export async function getFileMeta(token: string): Promise<FileMeta> {
  const { data } = await api.get<FileMeta>(`/file/${token}`);
  return data;
}

export function getDownloadUrl(token: string) {
  return `/api/file/download/${token}`;
}

export function formatBytes(bytes: number) {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(1))} ${sizes[i]}`;
}

export function formatSeconds(seconds: number) {
  if (seconds <= 0) return 'истёк';
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;
  if (h > 0) return `${h}ч ${m}м`;
  if (m > 0) return `${m}м ${s}с`;
  return `${s}с`;
}
