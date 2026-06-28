<script setup lang="ts">
import type { CustomerStatus } from '../types/crm'

defineProps<{
  status: CustomerStatus
}>()

const labels: Record<CustomerStatus, string> = {
  active: 'Активен',
  'at-risk': 'Риск',
  onboarding: 'Внедрение',
  paused: 'Пауза',
}
</script>

<template>
  <span class="status-badge" :class="`status-${status}`">{{ labels[status] }}</span>
</template>
