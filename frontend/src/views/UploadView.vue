<template>
  <div class="page">
    <div class="card">
      <div class="card-header">
        <div class="logo">
          <span class="logo-dot" />
          droponce
        </div>
        <p class="tagline">Файл отправлен — файл исчез</p>
      </div>

      <Transition name="fade" mode="out-in">

        <div v-if="store.result" class="result-block" key="result">
          <div class="result-icon">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
              <polyline points="20 6 9 17 4 12" />
            </svg>
          </div>
          <div class="result-info">
            <span class="result-filename">{{ store.result.filename }}</span>
            <span class="result-meta">
              {{ store.result.mode === 'once' ? 'Одноразовая ссылка' : 'Ссылка с таймером' }}
              · истекает {{ formatExpiry(store.result.expiresAt) }}
            </span>
          </div>

          <div class="result-url-row">
            <input
              ref="urlInput"
              class="result-url"
              :value="store.result.url"
              readonly
              @click="selectAll"
            />
            <button class="copy-btn" :class="{ copied }" @click="copyUrl">
              <Transition name="fade" mode="out-in">
                <svg v-if="!copied" key="copy" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
                  <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
                </svg>
                <svg v-else key="check" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
                  <polyline points="20 6 9 17 4 12" />
                </svg>
              </Transition>
            </button>
          </div>

          <button class="btn-new" @click="store.reset()">
            Загрузить ещё
          </button>
        </div>

        <div v-else key="upload">
          <div
            class="dropzone"
            :class="{
              'drag-over': isDragging,
              'has-file': selectedFile,
              'uploading': store.uploading
            }"
            @dragenter.prevent="isDragging = true"
            @dragleave.prevent="isDragging = false"
            @dragover.prevent
            @drop.prevent="onDrop"
            @click="!store.uploading && triggerFileInput()"
          >
            <input
              ref="fileInput"
              type="file"
              style="display:none"
              @change="onFileChange"
            />

            <div v-if="store.uploading" class="upload-progress">
              <div class="progress-ring">
                <svg width="48" height="48" viewBox="0 0 48 48">
                  <circle cx="24" cy="24" r="20" fill="none" stroke="#1e1e1e" stroke-width="2" />
                  <circle
                    cx="24" cy="24" r="20"
                    fill="none"
                    stroke="#2c80ef"
                    stroke-width="2"
                    stroke-linecap="round"
                    :stroke-dasharray="`${2 * Math.PI * 20}`"
                    :stroke-dashoffset="`${2 * Math.PI * 20 * (1 - store.progress / 100)}`"
                    style="transform: rotate(-90deg); transform-origin: center; transition: stroke-dashoffset 0.3s ease"
                  />
                </svg>
                <span class="progress-num">{{ store.progress }}%</span>
              </div>
              <span class="progress-label">Загружаю...</span>
            </div>

            <div v-else-if="selectedFile" class="zone-file">
              <div class="file-icon">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                  <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                  <polyline points="14 2 14 8 20 8" />
                </svg>
              </div>
              <span class="zone-filename">{{ selectedFile.name }}</span>
              <span class="zone-size">{{ formatBytes(selectedFile.size) }}</span>
            </div>

            <div v-else class="zone-empty">
              <div class="zone-icon" :class="{ 'drag-over': isDragging }">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                  <polyline points="16 16 12 12 8 16" />
                  <line x1="12" y1="12" x2="12" y2="21" />
                  <path d="M20.39 18.39A5 5 0 0 0 18 9h-1.26A8 8 0 1 0 3 16.3" />
                </svg>
              </div>
              <span class="zone-hint">
                {{ isDragging ? 'Отпускай' : 'Перетащи файл или кликни' }}
              </span>
              <span class="zone-sub">до 500MB · любой формат</span>
            </div>
          </div>

          <Transition name="fade">
            <div v-if="store.error" class="error-msg" @click="store.error = null">
              {{ store.error }}
            </div>
          </Transition>

          <div class="mode-row">
            <button
              class="mode-btn"
              :class="{ active: mode === 'once' }"
              @click="mode = 'once'"
            >
              <span class="mode-icon">
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path d="M18 8h1a4 4 0 0 1 0 8h-1" />
                  <path d="M2 8h16v9a4 4 0 0 1-4 4H6a4 4 0 0 1-4-4V8z" />
                  <line x1="6" y1="1" x2="6" y2="4" />
                  <line x1="10" y1="1" x2="10" y2="4" />
                  <line x1="14" y1="1" x2="14" y2="4" />
                </svg>
              </span>
              Одноразовая
            </button>
            <button
              class="mode-btn"
              :class="{ active: mode === 'timed' }"
              @click="mode = 'timed'"
            >
              <span class="mode-icon">
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <circle cx="12" cy="12" r="10" />
                  <polyline points="12 6 12 12 16 14" />
                </svg>
              </span>
              По времени
            </button>
          </div>

          <Transition name="fade">
            <div v-if="mode === 'timed'" class="ttl-row">
              <div class="ttl-label">
                <span>Время жизни</span>
                <span class="ttl-val">{{ ttlLabel }}</span>
              </div>
              <input
                type="range"
                class="slider"
                :min="1"
                :max="1440"
                :step="1"
                v-model.number="ttl"
              />
              <div class="ttl-marks">
                <span @click="ttl = 5">5м</span>
                <span @click="ttl = 60">1ч</span>
                <span @click="ttl = 360">6ч</span>
                <span @click="ttl = 1440">24ч</span>
              </div>
            </div>
          </Transition>

          <div class="actions">
            <button
              class="btn-upload"
              :disabled="!selectedFile || store.uploading"
              @click="doUpload"
            >
              {{ store.uploading ? 'Загружаю...' : 'Загрузить' }}
            </button>
          </div>
        </div>

      </Transition>
    </div>

    <div class="footer">
      Файлы удаляются автоматически · Никакой БД · Никаких логов
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue';
import { useUploadStore } from '@/stores/upload';
import { formatBytes } from '@/api';

const store = useUploadStore();

const fileInput = ref<HTMLInputElement | null>(null);
const urlInput = ref<HTMLInputElement | null>(null);
const selectedFile = ref<File | null>(null);
const isDragging = ref(false);
const mode = ref<'once' | 'timed'>('once');
const ttl = ref(60);
const copied = ref(false);

const ttlLabel = computed(() => {
  const v = ttl.value;
  if (v < 60) return `${v} мин`;
  const h = Math.floor(v / 60);
  const m = v % 60;
  if (m === 0) return `${h} ч`;
  return `${h}ч ${m}м`;
})

function triggerFileInput() {
  fileInput.value?.click();
}

function onFileChange(e: Event) {
  const target = e.target as HTMLInputElement;
  const file = target.files?.[0];
  if (file) selectedFile.value = file;
}

function onDrop(e: DragEvent) {
  isDragging.value = false;
  const file = e.dataTransfer?.files[0];
  if (file) selectedFile.value = file;
}

async function doUpload() {
  if (!selectedFile.value) return;
  await store.upload(selectedFile.value, mode.value, ttl.value);
}

async function copyUrl() {
  if (!store.result) return;
  try {
    await navigator.clipboard.writeText(store.result.url);
    copied.value = true;
    setTimeout(() => { copied.value = false }, 2000);
  } catch {
    urlInput.value?.select();
  }
}

function selectAll() {
  urlInput.value?.select();
}

function formatExpiry(iso: string): string {
  const d = new Date(iso);
  const now = new Date();
  const diffMs = d.getTime() - now.getTime();
  const diffMin = Math.floor(diffMs / 60000);
  if (diffMin < 60) return `через ${diffMin}м`;
  const h = Math.floor(diffMin / 60);
  const m = diffMin % 60;
  if (m === 0) return `через ${h}ч`;
  return `через ${h}ч ${m}м`;
}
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
  overflow: hidden;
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

.tagline {
  font-size: 12px;
  color: var(--text-4);
  letter-spacing: 0.01em;
}

.dropzone {
  border: 1px solid var(--border);
  border-radius: var(--radius-sm);
  padding: 32px 20px;
  cursor: pointer;
  transition: all 0.2s ease;
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 140px;
  position: relative;
  overflow: hidden;
}

.dropzone::before {
  content: '';
  position: absolute;
  inset: 0;
  background: transparent;
  transition: background 0.2s;
}

.dropzone:hover,
.dropzone.drag-over {
  border-color: #333;
  background: rgba(255,255,255,0.02);
}

.dropzone.drag-over {
  border-color: var(--accent-border);
  background: var(--accent-bg);
}

.dropzone.has-file {
  border-color: #2a2a2a;
  background: rgba(255,255,255,0.01);
}

.dropzone.uploading {
  cursor: default;
}

.zone-empty, .zone-file, .upload-progress {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  text-align: center;
}

.zone-icon {
  width: 44px;
  height: 44px;
  border-radius: 10px;
  background: #161616;
  border: 1px solid var(--border);
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--text-4);
  transition: all 0.2s;
  margin-bottom: 4px;
}

.dropzone:hover .zone-icon,
.zone-icon.drag-over {
  border-color: var(--accent-border);
  background: var(--accent-bg);
  color: var(--accent);
}

.zone-hint {
  font-size: 13px;
  color: var(--text-3);
  font-weight: 450;
}

.zone-sub {
  font-size: 11px;
  color: var(--text-5);
}

.file-icon {
  width: 40px;
  height: 40px;
  border-radius: 8px;
  background: #161616;
  border: 1px solid var(--border);
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--accent);
  margin-bottom: 4px;
}

.zone-filename {
  font-size: 13px;
  color: var(--text-2);
  font-weight: 450;
  max-width: 280px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.zone-size {
  font-size: 11px;
  color: var(--text-4);
}

.progress-ring {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
}

.progress-num {
  position: absolute;
  font-size: 11px;
  font-weight: 500;
  color: var(--accent);
}

.progress-label {
  font-size: 12px;
  color: var(--text-4);
}

.error-msg {
  padding: 10px 12px;
  background: var(--danger-bg);
  border: 1px solid var(--danger-border);
  border-radius: var(--radius-xs);
  color: #ff7777;
  font-size: 12px;
  text-align: center;
  cursor: pointer;
  animation: shake 0.3s ease;
}

.mode-row {
  margin-top: 10px;
  display: flex;
  gap: 6px;
  margin-bottom: 10px;
}

.mode-btn {
  flex: 1;
  height: 38px;
  border-radius: var(--radius-xs);
  background: transparent;
  border: 1px solid var(--border);
  color: var(--text-4);
  font-size: 12px;
  font-weight: 500;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  transition: all 0.15s ease;
}

.mode-btn:hover {
  background: rgba(255,255,255,0.03);
  border-color: #333;
  color: var(--text-3);
}

.mode-btn.active {
  background: var(--accent-bg);
  border-color: var(--accent-border);
  color: var(--accent);
}

.mode-icon {
  display: flex;
  align-items: center;
  opacity: 0.8;
}

.ttl-row {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.ttl-label {
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 11px;
  font-weight: 500;
  color: var(--text-4);
  text-transform: uppercase;
  letter-spacing: 0.05em;
}

.ttl-val {
  font-size: 12px;
  color: var(--text-3);
  text-transform: none;
  letter-spacing: 0;
  font-weight: 400;
}

.slider {
  -webkit-appearance: none;
  width: 100%;
  height: 2px;
  background: var(--border);
  border-radius: 2px;
  outline: none;
  cursor: pointer;
}

.slider::-webkit-slider-thumb {
  -webkit-appearance: none;
  width: 14px;
  height: 14px;
  border-radius: 50%;
  background: var(--accent);
  cursor: pointer;
  box-shadow: 0 0 0 3px var(--accent-bg);
}

.slider::-moz-range-thumb {
  width: 14px;
  height: 14px;
  border-radius: 50%;
  background: var(--accent);
  cursor: pointer;
  border: none;
}

.ttl-marks {
  display: flex;
  justify-content: space-between;
  font-size: 10px;
  color: var(--text-5);
}

.ttl-marks span {
  cursor: pointer;
  transition: color 0.15s;
  padding: 2px 4px;
}

.ttl-marks span:hover {
  color: var(--text-3);
}

.actions {
  display: flex;
}

.btn-upload {
  flex: 1;
  height: 44px;
  background: #1a1a1a;
  border: 1px solid #444;
  border-radius: var(--radius-sm);
  color: var(--text);
  font-size: 14px;
  font-weight: 450;
  transition: all 0.2s ease;
}

.btn-upload:hover:not(:disabled) {
  background: #222;
  border-color: #666;
}

.btn-upload:active:not(:disabled) {
  transform: translateY(1px);
}

.btn-upload:disabled {
  opacity: 0.35;
  cursor: not-allowed;
}

.result-block {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.result-icon {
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

.result-info {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.result-filename {
  font-size: 14px;
  color: var(--text-2);
  font-weight: 450;
}

.result-meta {
  font-size: 11px;
  color: var(--text-4);
}

.result-url-row {
  display: flex;
  gap: 6px;
  align-items: center;
}

.result-url {
  flex: 1;
  background: transparent;
  border: none;
  border-bottom: 1px solid var(--border);
  color: var(--accent);
  font-size: 13px;
  padding: 8px 0;
  outline: none;
  cursor: text;
  font-family: 'SF Mono', 'Fira Code', monospace;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.copy-btn {
  width: 32px;
  height: 32px;
  border-radius: var(--radius-xs);
  background: #1a1a1a;
  border: 1px solid var(--border);
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--text-3);
  transition: all 0.15s;
  flex-shrink: 0;
}

.copy-btn:hover {
  background: #222;
  border-color: #444;
  color: var(--text);
}

.copy-btn.copied {
  background: rgba(60, 186, 111, 0.12);
  border-color: rgba(60, 186, 111, 0.3);
  color: var(--success);
}

.btn-new {
  height: 36px;
  background: transparent;
  border: 1px solid var(--border);
  border-radius: var(--radius-xs);
  color: var(--text-4);
  font-size: 12px;
  transition: all 0.15s;
}

.btn-new:hover {
  border-color: #333;
  color: var(--text-3);
  background: rgba(255,255,255,0.02);
}

.footer {
  font-size: 11px;
  color: var(--text-5);
  text-align: center;
  letter-spacing: 0.01em;
}
</style>
