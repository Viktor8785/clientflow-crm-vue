<script setup lang="ts">
import { computed, ref } from 'vue'
import { Filter, Plus, RefreshCw, Search } from '@lucide/vue'
import CustomerDrawer from '../components/CustomerDrawer.vue'
import CustomerTable from '../components/CustomerTable.vue'
import { useCrmStore } from '../stores/crm'
import {
  CUSTOMER_SEGMENTS,
  CUSTOMER_STATUSES,
  type Customer,
  type CustomerPayload,
} from '../types/crm'

const crm = useCrmStore()
const drawerOpen = ref(false)
const editingCustomer = ref<Customer | null>(null)
const statusLabels = {
  active: 'Активен',
  'at-risk': 'Риск',
  onboarding: 'Внедрение',
  paused: 'Пауза',
}

const resultCount = computed(() => crm.filteredCustomers.length)
const resultLabel = computed(() => `${resultCount.value} клиентов`)

function openCreate(): void {
  editingCustomer.value = null
  drawerOpen.value = true
}

function openEdit(customer: Customer): void {
  editingCustomer.value = customer
  drawerOpen.value = true
}

async function saveCustomer(payload: CustomerPayload): Promise<void> {
  if (editingCustomer.value) {
    await crm.updateCustomer(editingCustomer.value.id, payload)
  } else {
    await crm.createCustomer(payload)
  }

  drawerOpen.value = false
}
</script>

<template>
  <section class="customers-page">
    <div class="toolbar">
      <div class="search-box">
        <Search :size="18" />
        <input v-model="crm.filters.search" type="search" placeholder="Поиск по аккаунтам, контактам, тегам" />
      </div>

      <div class="filter-group">
        <Filter :size="18" />
        <select v-model="crm.filters.status" aria-label="Фильтр по статусу">
          <option value="all">Все статусы</option>
          <option v-for="status in CUSTOMER_STATUSES" :key="status" :value="status">
            {{ statusLabels[status] }}
          </option>
        </select>

        <select v-model="crm.filters.segment" aria-label="Фильтр по сегменту">
          <option value="all">Все сегменты</option>
          <option v-for="segment in CUSTOMER_SEGMENTS" :key="segment" :value="segment">
            {{ segment }}
          </option>
        </select>

        <select v-model="crm.filters.owner" aria-label="Фильтр по ответственному">
          <option value="all">Все ответственные</option>
          <option v-for="owner in crm.owners" :key="owner" :value="owner">
            {{ owner }}
          </option>
        </select>
      </div>

      <button class="secondary-button" type="button" @click="crm.resetFilters">Сбросить</button>
      <button class="secondary-button" type="button" :disabled="crm.loading" @click="crm.refreshAll">
        <RefreshCw :size="17" />
        <span>Обновить</span>
      </button>
      <button class="primary-button" type="button" @click="openCreate">
        <Plus :size="17" />
        <span>Новый клиент</span>
      </button>
    </div>

    <div class="section-meta">
      <strong>{{ resultLabel }}</strong>
      <span>Отсортировано по текущему приоритету портфеля</span>
    </div>

    <CustomerTable :customers="crm.filteredCustomers" :loading="crm.loading" @edit="openEdit" />

    <CustomerDrawer
      :open="drawerOpen"
      :customer="editingCustomer"
      :saving="crm.saving"
      @close="drawerOpen = false"
      @save="saveCustomer"
    />
  </section>
</template>
