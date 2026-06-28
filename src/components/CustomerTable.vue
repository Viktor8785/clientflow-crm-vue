<script setup lang="ts">
import { ChevronRight } from '@lucide/vue'
import StatusBadge from './StatusBadge.vue'
import type { Customer } from '../types/crm'
import { formatCurrency, formatDate } from '../utils/format'

defineProps<{
  customers: Customer[]
  loading: boolean
}>()

defineEmits<{
  edit: [customer: Customer]
}>()
</script>

<template>
  <div class="table-wrap">
    <table class="data-table">
      <thead>
        <tr>
          <th>Клиент</th>
          <th>Сегмент</th>
          <th>Статус</th>
          <th>Ответственный</th>
          <th>Сумма</th>
          <th>Здоровье</th>
          <th>Последний контакт</th>
          <th aria-label="Действия" />
        </tr>
      </thead>
      <tbody v-if="loading">
        <tr v-for="item in 5" :key="item">
          <td colspan="8">
            <span class="skeleton-line" />
          </td>
        </tr>
      </tbody>
      <tbody v-else-if="customers.length > 0">
        <tr v-for="customer in customers" :key="customer.id">
          <td>
            <div class="customer-cell">
              <span class="avatar">{{ customer.name.slice(0, 1) }}</span>
              <span>
                <strong>{{ customer.company }}</strong>
                <small>{{ customer.name }} / {{ customer.role }}</small>
              </span>
            </div>
          </td>
          <td>{{ customer.segment }}</td>
          <td><StatusBadge :status="customer.status" /></td>
          <td>{{ customer.owner }}</td>
          <td>{{ formatCurrency(customer.value) }}</td>
          <td>
            <div class="health-meter">
              <span :style="{ width: `${customer.health}%` }" />
            </div>
            <small>{{ customer.health }}%</small>
          </td>
          <td>{{ formatDate(customer.lastContact) }}</td>
          <td>
            <button class="icon-button compact" type="button" aria-label="Открыть клиента" @click="$emit('edit', customer)">
              <ChevronRight :size="17" />
            </button>
          </td>
        </tr>
      </tbody>
      <tbody v-else>
        <tr>
          <td colspan="8">
            <div class="empty-state">
              <strong>Клиенты не найдены</strong>
              <span>Измените фильтры или добавьте нового клиента.</span>
            </div>
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</template>
