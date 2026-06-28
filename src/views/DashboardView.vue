<script setup lang="ts">
import { computed } from 'vue'
import { ArrowUpRight, Briefcase, CircleDollarSign, Users } from '@lucide/vue'
import StatTile from '../components/StatTile.vue'
import StatusBadge from '../components/StatusBadge.vue'
import { useCrmStore } from '../stores/crm'
import { formatCurrency, formatDate } from '../utils/format'

const crm = useCrmStore()

const stats = computed(() => [
  {
    label: 'Выручка под контролем',
    value: formatCurrency(crm.dashboardStats.totalRevenue),
    caption: `${crm.dashboardStats.totalCustomers} клиентских аккаунтов`,
    trend: '+12%',
    tone: 'green' as const,
    icon: CircleDollarSign,
  },
  {
    label: 'Сумма воронки',
    value: formatCurrency(crm.dashboardStats.pipelineValue),
    caption: `${formatCurrency(crm.dashboardStats.weightedPipeline)} с учетом вероятности`,
    trend: '+8%',
    tone: 'blue' as const,
    icon: Briefcase,
  },
  {
    label: 'Активные клиенты',
    value: crm.dashboardStats.activeCustomers,
    caption: 'Стабильные аккаунты в этом месяце',
    trend: '+4',
    tone: 'amber' as const,
    icon: Users,
  },
  {
    label: 'В зоне риска',
    value: crm.dashboardStats.atRiskCustomers,
    caption: 'Требуют внимания на этой неделе',
    trend: '-2',
    tone: 'coral' as const,
    icon: ArrowUpRight,
  },
])

const maxPipelineValue = computed(() =>
  Math.max(...crm.pipelineByStage.map((stage) => stage.value), 1),
)

function customerCompany(id: string): string {
  return crm.getCustomerById(id)?.company ?? 'Неизвестный аккаунт'
}
</script>

<template>
  <section class="page-grid">
    <div class="stats-grid">
      <StatTile
        v-for="item in stats"
        :key="item.label"
        :label="item.label"
        :value="item.value"
        :caption="item.caption"
        :trend="item.trend"
        :tone="item.tone"
      >
        <template #icon>
          <component :is="item.icon" :size="20" />
        </template>
      </StatTile>
    </div>

    <section class="panel wide-panel">
      <div class="panel-header">
        <div>
          <span class="eyebrow">Состояние воронки</span>
          <h2>Покрытие по стадиям</h2>
        </div>
      </div>

      <div class="pipeline-chart">
        <article v-for="stage in crm.pipelineByStage" :key="stage.stage" class="stage-row">
          <div>
            <strong>{{ stage.label }}</strong>
            <span>{{ stage.count }} сделок</span>
          </div>
          <div class="stage-bar">
            <span :style="{ width: `${(stage.value / maxPipelineValue) * 100}%` }" />
          </div>
          <strong>{{ formatCurrency(stage.value) }}</strong>
        </article>
      </div>
    </section>

    <section class="panel">
      <div class="panel-header">
        <div>
          <span class="eyebrow">Фокус-лист</span>
          <h2>Приоритетные аккаунты</h2>
        </div>
      </div>

      <div class="account-list">
        <article v-for="customer in crm.priorityCustomers" :key="customer.id" class="account-row">
          <span class="avatar">{{ customer.name.slice(0, 1) }}</span>
          <div>
            <strong>{{ customer.company }}</strong>
            <small>{{ customer.nextStep }}</small>
          </div>
          <StatusBadge :status="customer.status" />
        </article>
      </div>
    </section>

    <section class="panel">
      <div class="panel-header">
        <div>
          <span class="eyebrow">Активность</span>
          <h2>Последние касания</h2>
        </div>
      </div>

      <div class="activity-feed">
        <article v-for="activity in crm.recentActivities" :key="activity.id" class="activity-item">
          <span class="activity-dot" :class="{ done: activity.done }" />
          <div>
            <strong>{{ activity.title }}</strong>
            <small>{{ customerCompany(activity.customerId) }} / {{ formatDate(activity.date) }}</small>
          </div>
        </article>
      </div>
    </section>
  </section>
</template>
