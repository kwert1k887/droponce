<template>
  <div class="page">
    <div class="card">
      <div class="card-header">
        <div class="logo">
          <span class="logo-dot" />
          droponce
        </div>
      </div>

      <div v-if="loading" class="state-block">
        <div class="spinner" />
        <span class="state-text">Загружаю...</span>
      </div>

      <div v-else-if="notFound" class="state-block">
        <div class="not-found-icon">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
            <circle cx="12" cy="12" r="10" />
            <line x1="15" y1="9" x2="9" y2="15" />
            <line x1="9" y1="9" x2="15" y2="15" />
          </svg>
        </div>
        <span class="state-title">Файл недоступен</span>
        <span class="state-sub">Уже скачан или ссылка истекла</span>
        <RouterLink to="/" class="btn-home">На главную</RouterLink>
      </div>

      <div v-else-if="downloaded" class="state-block">
        <div class="done-icon">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
            <polyline points="20 6 9 17 4 12" />
          </svg>
        </div>
        <span class="state-title">Файл скачан</span>
        <span class="state-sub">Ссылка больше не работает</span>
        <RouterLink to="/" class="btn-home">На главную</RouterLink>
      </div>

      <div v-else-if="meta" class="file-block">
        <div class="file-card">
          <div class="file-icon">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
              <polyline points="14 2 14 8 20 8" />
            </svg>
          </div>
          <div class="file-details">
            <span class="file-name">{{ meta.filename }}</span>
            <span class="file-size">{{ formatBytes(meta.size) }}</span>
          </div>
        </div>

        <div class="warning-row" v-if="meta.mode === 'once'">
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
            <line x1="12" y1="9" x2="12" y2="13" />
            <line x1="12" y1="17" x2="12.01" y2="17" />
          </svg>
          Ссылка одноразовая — скачается и исчезнет навсегда
        </div>

        <div class="timer-row">
          <span class="timer-label">Истекает через</span>
          <span class="timer-val" :class="{ urgent: secondsLeft < 300 }">
            {{ formatSeconds(secondsLeft) }}
          </span>
        </div>
        <div class="timer-bar">
          <div class="timer-progress" :style="{ width: timerPercent + '%' }" />
        </div>

        <button class="btn-download" :disabled="secondsLeft <= 0" @click="doDownload">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
            <polyline points="7 10 12 15 17 10" />
            <line x1="12" y1="15" x2="12" y2="3" />
          </svg>
          Скачать файл
        </button>

        <RouterLink to="/" class="link-upload">
          Загрузить свой файл →
        </RouterLink>
      </div>
    </div>

    <div class="footer">
      Файлы удаляются автоматически · Никакой БД · Никаких логов
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue';
import { useRoute, RouterLink } from 'vue-router';
import { getFileMeta, getDownloadUrl, formatBytes, formatSeconds, type FileMeta } from '@/api';

const route = useRoute();
const token = route.params.token as string;

const loading = ref(true);
const notFound = ref(false);
const downloaded = ref(false);
const meta = ref<FileMeta | null>(null);
const secondsLeft = ref(0);
const initialSeconds = ref(0);

let ticker: ReturnType<typeof setInterval> | null = null;

const timerPercent = computed(() => {
  if (initialSeconds.value === 0) return 0;
  return Math.max(0, Math.min(100, (secondsLeft.value / initialSeconds.value) * 100));
})

async function load() {
  try {
    const data = await getFileMeta(token);
    meta.value = data;
    secondsLeft.value = data.secondsLeft;
    initialSeconds.value = data.secondsLeft;

    ticker = setInterval(() => {
      if (secondsLeft.value > 0) {
        secondsLeft.value--;
      } else {
        notFound.value = true;
        meta.value = null;
        stopTicker();
      }
    }, 1000)
  } catch {
    notFound.value = true;
  } finally {
    loading.value = false;
  }
}

function doDownload() {
  window.location.href = getDownloadUrl(token);

  setTimeout(() => {
    downloaded.value = true;
    meta.value = null;
    stopTicker();
  }, 1000)
}

function stopTicker() {
  if (ticker) {
    clearInterval(ticker);
    ticker = null;
  }
}

onMounted(load);
onUnmounted(stopTicker);
</script>

<style scoped>
.page {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 24px 16px;
  gap: 20px;
}

.card {
  width: 100%;
  max-width: 420px;
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: var(--radius);
  padding: 28px;
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.card-header {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.logo {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 18px;
  font-weight: 400;
  color: var(--text);
  letter-spacing: -0.02em;
}

.logo-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: var(--accent);
  animation: pulse-dot 2s ease infinite;
}

.state-block {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 8px;
  padding: 8px 0;
}

.spinner {
  width: 24px;
  height: 24px;
  border: 2px solid var(--border);
  border-top-color: var(--accent);
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}

.state-text {
  font-size: 13px;
  color: var(--text-4);
}

.not-found-icon {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background: var(--danger-bg);
  border: 1px solid var(--danger-border);
  display: flex;
  align-items: center;
  justify-content: center;
  color: #ff7777;
}

.done-icon {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background: rgba(60, 186, 111, 0.12);
  border: 1px solid rgba(60, 186, 111, 0.3);
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--success);
}

.state-title {
  font-size: 16px;
  color: var(--text);
  font-weight: 400;
}

.state-sub {
  font-size: 12px;
  color: var(--text-4);
}

.btn-home {
  margin-top: 8px;
  height: 38px;
  padding: 0 16px;
  background: #1a1a1a;
  border: 1px solid var(--border);
  border-radius: var(--radius-xs);
  color: var(--text-3);
  font-size: 13px;
  display: flex;
  align-items: center;
  transition: all 0.15s;
}

.btn-home:hover {
  background: #222;
  border-color: #444;
  color: var(--text);
}

.file-block {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.file-card {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 14px;
  background: #0d0d0d;
  border: 1px solid var(--border-2);
  border-radius: var(--radius-sm);
}

.file-icon {
  width: 38px;
  height: 38px;
  border-radius: 8px;
  background: #161616;
  border: 1px solid var(--border);
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--accent);
  flex-shrink: 0;
}

.file-details {
  display: flex;
  flex-direction: column;
  gap: 3px;
  overflow: hidden;
}

.file-name {
  font-size: 14px;
  color: var(--text-2);
  font-weight: 450;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.file-size {
  font-size: 11px;
  color: var(--text-4);
}

.warning-row {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 12px;
  background: rgba(255, 180, 0, 0.06);
  border: 1px solid rgba(255, 180, 0, 0.2);
  border-radius: var(--radius-xs);
  font-size: 12px;
  color: #ffb400;
}

.timer-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.timer-label {
  font-size: 11px;
  color: var(--text-4);
  text-transform: uppercase;
  letter-spacing: 0.05em;
  font-weight: 500;
}

.timer-val {
  font-size: 13px;
  font-weight: 500;
  color: var(--text-3);
  font-variant-numeric: tabular-nums;
  letter-spacing: 0.02em;
  transition: color 0.3s;
}

.timer-val.urgent {
  color: #ff7777;
}

.timer-bar {
  height: 2px;
  background: var(--border);
  border-radius: 2px;
  overflow: hidden;
  margin-top: -8px;
}

.timer-progress {
  height: 100%;
  background: var(--accent);
  border-radius: 2px;
  transition: width 1s linear;
}

.btn-download {
  height: 48px;
  background: #1a1a1a;
  border: 1px solid #444;
  border-radius: var(--radius-sm);
  color: var(--text);
  font-size: 14px;
  font-weight: 450;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  transition: all 0.2s ease;
}

.btn-download:hover:not(:disabled) {
  background: #222;
  border-color: #666;
}

.btn-download:active:not(:disabled) {
  transform: translateY(1px);
}

.btn-download:disabled {
  opacity: 0.35;
  cursor: not-allowed;
}

.link-upload {
  font-size: 12px;
  color: var(--text-5);
  text-align: center;
  transition: color 0.15s;
}

.link-upload:hover {
  color: var(--text-3);
}

.footer {
  font-size: 11px;
  color: var(--text-5);
  text-align: center;
}
</style>
