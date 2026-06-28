import { describe, expect, it } from 'vitest'
import { seedCustomers } from '../data/seed'
import { filterCustomers } from '../utils/customerFilters'
import type { CustomerFilters } from '../types/crm'

const baseFilters: CustomerFilters = {
  search: '',
  status: 'all',
  segment: 'all',
  owner: 'all',
}

describe('filterCustomers', () => {
  it('matches accounts by company, contact, owner, city, or tags', () => {
    const result = filterCustomers(seedCustomers, {
      ...baseFilters,
      search: 'безопасность',
    })

    expect(result.map((customer) => customer.company)).toEqual(['BrightCart', 'Cobalt Health'])
  })

  it('combines status and segment filters', () => {
    const result = filterCustomers(seedCustomers, {
      ...baseFilters,
      status: 'active',
      segment: 'Корпоративный',
    })

    expect(result.map((customer) => customer.company)).toEqual(['Northstar Labs', 'Cobalt Health'])
  })
})
