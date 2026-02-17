import { defineStore } from 'pinia';
import { ref } from 'vue';
import { uploadFile, type UploadResult } from '@/api';

export const useUploadStore = defineStore('upload', () => {
  const progress = ref(0);
  const uploading = ref(false);
  const result = ref<UploadResult | null>(null);
  const error = ref<string | null>(null);

  async function upload(
    file: File,
    mode: 'once' | 'timed',
    ttl: number
  ) {
    uploading.value = true;
    progress.value = 0;
    error.value = null;
    result.value = null;

    try {
      result.value = await uploadFile(file, mode, ttl, (p) => {
        progress.value = p;
      });
    } catch (e: any) {
      const msg = e?.response?.data?.error;
      if (msg === 'FILE_TOO_LARGE') error.value = 'Файл слишком большой (макс. 500MB)';
      else if (msg === 'FILE_EMPTY') error.value = 'Файл пустой';
      else error.value = 'Ошибка загрузки. Попробуй ещё раз.';
    } finally {
      uploading.value = false;
    }
  }

  function reset() {
    progress.value = 0;
    uploading.value = false;
    result.value = null;
    error.value = null;
  }

  return { progress, uploading, result, error, upload, reset }
})
