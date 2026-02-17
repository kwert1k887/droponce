<template>
  <div class="page">
    <div class="card">
      <div class="logo">
        <span class="logo-dot" />
        droponce
      </div>
      <div class="content">
        <span class="code">404</span>
        <span class="title">Страница не найдена</span>
        <RouterLink to="/" class="btn-home">На главную</RouterLink>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { RouterLink } from 'vue-router';
</script>

<style scoped>
.page {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24px;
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
  gap: 28px;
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

.content {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.code {
  font-size: 48px;
  font-weight: 300;
  color: var(--text-5);
  letter-spacing: -0.04em;
  line-height: 1;
}

.title {
  font-size: 14px;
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
  display: inline-flex;
  align-items: center;
  width: fit-content;
  transition: all 0.15s;
}

.btn-home:hover {
  background: #222;
  border-color: #444;
  color: var(--text);
}
</style>
