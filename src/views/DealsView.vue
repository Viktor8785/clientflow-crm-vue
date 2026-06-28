<script setup lang="ts">
import { computed } from 'vue'
import { CheckCircle2, CircleDollarSign } from '@lucide/vue'
import { DEAL_STAGE_LABELS, useCrmStore } from '../stores/crm'
import { DEAL_STAGES, type Deal, type DealStage } from '../types/crm'
import { formatCurrency, formatDate, formatPercent } from '../utils/format'

const crm = useCrmStore()

const stages = computed(() =>
  crm.pipelineByStage.map((summary) => ({
    ...summary,
    deals: crm.deals.filter((deal) => deal.stage === summary.stage),
  })),
)

function customerCompany(deal: Deal): string {
  return crm.getCustomerById(deal.customerId)?.company ?? 'Неизвестный аккаунт'
}

function stageTone(stage: DealStage): string {
  return `deal-${stage}`
}

async function moveDeal(deal: Deal, stage: DealStage): Promise<void> {
  await crm.updateDealStage(deal.id, stage)
}
</script>

<template>
  <section class="deals-page">
    <div class="pipeline-summary">
      <article v-for="stage in crm.pipelineByStage" :key="stage.stage" class="summary-chip">
        <span>{{ stage.label }}</span>
        <strong>{{ formatCurrency(stage.value) }}</strong>
      </article>
    </div>

    <div class="kanban-board">
      <section v-for="stage in stages" :key="stage.stage" class="kanban-column">
        <header>
          <div>
            <strong>{{ stage.label }}</strong>
            <small>{{ stage.count }} сделок / {{ formatCurrency(stage.weighted) }} с учетом вероятности</small>
          </div>
          <span>{{ stage.count }}</span>
        </header>

        <article v-for="deal in stage.deals" :key="deal.id" class="deal-card" :class="stageTone(deal.stage)">
          <div class="deal-topline">
            <span><CircleDollarSign :size="16" /> {{ formatCurrency(deal.value) }}</span>
            <span>{{ formatPercent(deal.probability) }}</span>
          </div>
          <h3>{{ deal.title }}</h3>
          <p>{{ customerCompany(deal) }}</p>
          <div class="deal-meta">
            <span>{{ deal.owner }}</span>
            <span>{{ formatDate(deal.closeDate) }}</span>
          </div>
          <label class="stage-select">
            <CheckCircle2 :size="16" />
            <select :value="deal.stage" @change="moveDeal(deal, ($event.target as HTMLSelectElement).value as DealStage)">
              <option v-for="dealStage in DEAL_STAGES" :key="dealStage" :value="dealStage">
                {{ DEAL_STAGE_LABELS[dealStage] }}
              </option>
            </select>
          </label>
        </article>

        <div v-if="stage.deals.length === 0" class="empty-column">Нет сделок</div>
      </section>
    </div>
  </section>
</template>
