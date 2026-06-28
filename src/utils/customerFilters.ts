import type { Customer, CustomerFilters } from '../types/crm'

export function filterCustomers(customers: Customer[], filters: CustomerFilters): Customer[] {
  const query = filters.search.trim().toLowerCase()

  return customers.filter((customer) => {
    const matchesQuery =
      query.length === 0 ||
      [
        customer.name,
        customer.company,
        customer.role,
        customer.email,
        customer.city,
        customer.owner,
        ...customer.tags,
      ]
        .join(' ')
        .toLowerCase()
        .includes(query)

    const matchesStatus = filters.status === 'all' || customer.status === filters.status
    const matchesSegment = filters.segment === 'all' || customer.segment === filters.segment
    const matchesOwner = filters.owner === 'all' || customer.owner === filters.owner

    return matchesQuery && matchesStatus && matchesSegment && matchesOwner
  })
}
