import { seedActivities, seedCustomers, seedDeals } from '../data/seed'
import type { Activity, Customer, CustomerPayload, Deal, DealStage } from '../types/crm'

let customers = clone(seedCustomers)
let deals = clone(seedDeals)
let activities = clone(seedActivities)
let failNextRequest = false

function clone<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T
}

function wait(ms = 260): Promise<void> {
  return new Promise((resolve) => window.setTimeout(resolve, ms))
}

async function request<T>(producer: () => T): Promise<T> {
  await wait()

  if (failNextRequest) {
    failNextRequest = false
    throw new Error('Запрос к мок API не удался. Попробуйте обновить данные.')
  }

  return clone(producer())
}

export function failNextMockRequest(): void {
  failNextRequest = true
}

export const crmApi = {
  listCustomers(): Promise<Customer[]> {
    return request(() => customers)
  },

  listDeals(): Promise<Deal[]> {
    return request(() => deals)
  },

  listActivities(): Promise<Activity[]> {
    return request(() => activities)
  },

  createCustomer(payload: CustomerPayload): Promise<Customer> {
    return request(() => {
      const customer: Customer = {
        id: `cus-${Date.now()}`,
        joinedAt: new Date().toISOString().slice(0, 10),
        ...payload,
        tags: [...payload.tags],
      }

      customers = [customer, ...customers]
      activities = [
        {
          id: `act-${Date.now()}`,
          customerId: customer.id,
          type: 'task',
          title: 'Создан новый аккаунт',
          date: new Date().toISOString().slice(0, 10),
          owner: customer.owner,
          done: false,
        },
        ...activities,
      ]

      return customer
    })
  },

  updateCustomer(id: string, payload: CustomerPayload): Promise<Customer> {
    return request(() => {
      const index = customers.findIndex((customer) => customer.id === id)

      if (index === -1) {
        throw new Error('Клиент не найден.')
      }

      const updated: Customer = {
        ...customers[index],
        ...payload,
        tags: [...payload.tags],
      }

      customers = customers.map((customer) => (customer.id === id ? updated : customer))
      return updated
    })
  },

  updateDealStage(id: string, stage: DealStage): Promise<Deal> {
    return request(() => {
      const deal = deals.find((item) => item.id === id)

      if (!deal) {
        throw new Error('Сделка не найдена.')
      }

      const updated: Deal = { ...deal, stage }
      deals = deals.map((item) => (item.id === id ? updated : item))

      return updated
    })
  },
}
