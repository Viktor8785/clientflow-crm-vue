<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { RouterLink, RouterView, useRoute } from 'vue-router'
import {
  Bell,
  Briefcase,
  LayoutDashboard,
  Menu,
  RefreshCw,
  Users,
  X,
} from '@lucide/vue'
import { useCrmStore } from '../stores/crm'

const crm = useCrmStore()
const route = useRoute()
const sidebarOpen = ref(false)

const navItems = [
  { to: '/', label: 'Дашборд', icon: LayoutDashboard },
  { to: '/customers', label: 'Клиенты', icon: Users },
  { to: '/deals', label: 'Воронка', icon: Briefcase },
]

const pageTitle = computed(() => String(route.meta.title ?? 'Дашборд'))

onMounted(() => {
  void crm.initialize()
})
</script>

<template>
  <div class="app-shell" :class="{ 'is-sidebar-open': sidebarOpen }">
    <aside class="sidebar">
      <div class="sidebar-head">
        <RouterLink class="brand" to="/" @click="sidebarOpen = false">
          <span class="brand-mark">CF</span>
          <span>
            <strong>ClientFlow</strong>
            <small>CRM продаж</small>
          </span>
        </RouterLink>
        <button class="icon-button mobile-only" type="button" aria-label="Закрыть меню" @click="sidebarOpen = false">
          <X :size="18" />
        </button>
      </div>

      <nav class="nav-list" aria-label="Primary navigation">
        <RouterLink
          v-for="item in navItems"
          :key="item.to"
          class="nav-item"
          :to="item.to"
          @click="sidebarOpen = false"
        >
          <component :is="item.icon" :size="18" />
          <span>{{ item.label }}</span>
        </RouterLink>
      </nav>

      <div class="sidebar-foot">
        <span class="mini-label">Портфолио-проект</span>
        <strong>Vue 3 + TypeScript</strong>
        <small>Pinia, Router, мок API</small>
      </div>
    </aside>

    <button
      v-if="sidebarOpen"
      class="sidebar-scrim"
      type="button"
      aria-label="Закрыть навигацию"
      @click="sidebarOpen = false"
    />

    <main class="workspace">
      <header class="topbar">
        <button class="icon-button mobile-only" type="button" aria-label="Открыть меню" @click="sidebarOpen = true">
          <Menu :size="20" />
        </button>

        <div class="title-block">
          <span class="eyebrow">Рабочая область клиентов</span>
          <h1>{{ pageTitle }}</h1>
        </div>

        <div class="topbar-actions">
          <button class="icon-button" type="button" aria-label="Обновить данные" :disabled="crm.loading" @click="crm.refreshAll">
            <RefreshCw :size="18" />
          </button>
          <button class="icon-button notification-button" type="button" aria-label="Уведомления">
            <Bell :size="18" />
            <span aria-hidden="true" />
          </button>
        </div>
      </header>

      <section v-if="crm.error" class="alert-banner" role="alert">
        <span>{{ crm.error }}</span>
        <button type="button" @click="crm.refreshAll">Повторить</button>
      </section>

      <RouterView />
    </main>
  </div>
</template>
