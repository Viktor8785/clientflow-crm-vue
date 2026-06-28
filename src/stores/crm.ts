import { computed, ref } from 'vue'
import { defineStore } from 'pinia'
import { crmApi, failNextMockRequest } from '../services/mockApi'
import { filterCustomers } from '../utils/customerFilters'
import {
  DEAL_STAGES,
  type Activity,
  type Customer,
  type CustomerFilters,
  type CustomerPayload,
  type Deal,
  type DealStage,
  type PipelineStageSummary,
} from '../types/crm'

export const DEFAULT_FILTERS: CustomerFilters = {
  search: '',
  status: 'all',
  segment: 'all',
  owner: 'all',
}

export const DEAL_STAGE_LABELS: Record<DealStage, string> = {
  lead: 'Лид',
  qualified: 'Квалификация',
  proposal: 'Предложение',
  negotiation: 'Переговоры',
  won: 'Выиграно',
}

function toErrorMessage(error: unknown): string {
  return error instanceof Error ? error.message : 'Что-то пошло не так.'
}

export const useCrmStore = defineStore('crm', () => {
  const customers = ref<Customer[]>([])
  const deals = ref<Deal[]>([])
  const activities = ref<Activity[]>([])
  const filters = ref<CustomerFilters>({ ...DEFAULT_FILTERS })
  const loading = ref(false)
  const saving = ref(false)
  const initialized = ref(false)
  const error = ref('')

  const filteredCustomers = computed(() => filterCustomers(customers.value, filters.value))

  const owners = computed(() =>
    Array.from(new Set(customers.value.map((customer) => customer.owner))).sort(),
  )

  const dashboardStats = computed(() => {
    const totalRevenue = customers.value.reduce((sum, customer) => sum + customer.value, 0)
    const activeCustomers = customers.value.filter((customer) => customer.status === 'active').length
    const atRiskCustomers = customers.value.filter((customer) => customer.status === 'at-risk').length
    const pipelineValue = deals.value.reduce((sum, deal) => sum + deal.value, 0)
    const weightedPipeline = deals.value.reduce(
      (sum, deal) => sum + deal.value * (deal.probability / 100),
      0,
    )

    return {
      totalCustomers: customers.value.length,
      totalRevenue,
      activeCustomers,
      atRiskCustomers,
      pipelineValue,
      weightedPipeline,
    }
  })

  const pipelineByStage = computed<PipelineStageSummary[]>(() =>
    DEAL_STAGES.map((stage) => {
      const stageDeals = deals.value.filter((deal) => deal.stage === stage)
      const value = stageDeals.reduce((sum, deal) => sum + deal.value, 0)
      const weighted = stageDeals.reduce(
        (sum, deal) => sum + deal.value * (deal.probability / 100),
        0,
      )

      return {
        stage,
        label: DEAL_STAGE_LABELS[stage],
        value,
        weighted,
        count: stageDeals.length,
      }
    }),
  )

  const recentActivities = computed(() =>
    [...activities.value]
      .sort((first, second) => second.date.localeCompare(first.date))
      .slice(0, 6),
  )

  const priorityCustomers = computed(() =>
    [...customers.value]
      .filter((customer) => customer.status === 'at-risk' || customer.health < 65)
      .sort((first, second) => first.health - second.health)
      .slice(0, 5),
  )

  async function refreshAll(): Promise<void> {
    loading.value = true
    error.value = ''

    try {
      const [customerList, dealList, activityList] = await Promise.all([
        crmApi.listCustomers(),
        crmApi.listDeals(),
        crmApi.listActivities(),
      ])

      customers.value = customerList
      deals.value = dealList
      activities.value = activityList
      initialized.value = true
    } catch (requestError) {
      error.value = toErrorMessage(requestError)
    } finally {
      loading.value = false
    }
  }

  async function initialize(): Promise<void> {
    if (!initialized.value) {
      await refreshAll()
    }
  }

  function resetFilters(): void {
    filters.value = { ...DEFAULT_FILTERS }
  }

  async function createCustomer(payload: CustomerPayload): Promise<void> {
    saving.value = true
    error.value = ''

    try {
      const customer = await crmApi.createCustomer(payload)
      customers.value = [customer, ...customers.value]
    } catch (requestError) {
      error.value = toErrorMessage(requestError)
      throw requestError
    } finally {
      saving.value = false
    }
  }

  async function updateCustomer(id: string, payload: CustomerPayload): Promise<void> {
    saving.value = true
    error.value = ''

    try {
      const customer = await crmApi.updateCustomer(id, payload)
      customers.value = customers.value.map((item) => (item.id === id ? customer : item))
    } catch (requestError) {
      error.value = toErrorMessage(requestError)
      throw requestError
    } finally {
      saving.value = false
    }
  }

  async function updateDealStage(id: string, stage: DealStage): Promise<void> {
    saving.value = true
    error.value = ''

    try {
      const deal = await crmApi.updateDealStage(id, stage)
      deals.value = deals.value.map((item) => (item.id === id ? deal : item))
    } catch (requestError) {
      error.value = toErrorMessage(requestError)
    } finally {
      saving.value = false
    }
  }

  async function simulateApiError(): Promise<void> {
    failNextMockRequest()
    await refreshAll()
  }

  function getCustomerById(id: string): Customer | undefined {
    return customers.value.find((customer) => customer.id === id)
  }

  return {
    activities,
    customers,
    dashboardStats,
    deals,
    error,
    filteredCustomers,
    filters,
    getCustomerById,
    initialize,
    loading,
    owners,
    pipelineByStage,
    priorityCustomers,
    recentActivities,
    refreshAll,
    resetFilters,
    saving,
    simulateApiError,
    updateCustomer,
    updateDealStage,
    createCustomer,
  }
})
