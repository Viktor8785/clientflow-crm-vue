export const CUSTOMER_STATUSES = ['active', 'at-risk', 'onboarding', 'paused'] as const
export const CUSTOMER_SEGMENTS = ['Корпоративный', 'Малый бизнес', 'Стартап', 'Агентство'] as const
export const DEAL_STAGES = ['lead', 'qualified', 'proposal', 'negotiation', 'won'] as const

export type CustomerStatus = (typeof CUSTOMER_STATUSES)[number]
export type Segment = (typeof CUSTOMER_SEGMENTS)[number]
export type DealStage = (typeof DEAL_STAGES)[number]
export type ActivityType = 'call' | 'email' | 'meeting' | 'task'

export type CustomerStatusFilter = 'all' | CustomerStatus
export type SegmentFilter = 'all' | Segment
export type OwnerFilter = 'all' | string

export interface Customer {
  id: string
  name: string
  company: string
  role: string
  email: string
  phone: string
  segment: Segment
  status: CustomerStatus
  owner: string
  value: number
  health: number
  lastContact: string
  nextStep: string
  city: string
  joinedAt: string
  tags: string[]
}

export interface CustomerPayload {
  name: string
  company: string
  role: string
  email: string
  phone: string
  segment: Segment
  status: CustomerStatus
  owner: string
  value: number
  health: number
  lastContact: string
  nextStep: string
  city: string
  tags: string[]
}

export interface Deal {
  id: string
  customerId: string
  title: string
  stage: DealStage
  value: number
  probability: number
  closeDate: string
  owner: string
}

export interface Activity {
  id: string
  customerId: string
  type: ActivityType
  title: string
  date: string
  owner: string
  done: boolean
}

export interface CustomerFilters {
  search: string
  status: CustomerStatusFilter
  segment: SegmentFilter
  owner: OwnerFilter
}

export interface PipelineStageSummary {
  stage: DealStage
  label: string
  value: number
  weighted: number
  count: number
}
