import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import StatusBadge from '../components/StatusBadge.vue'

describe('StatusBadge', () => {
  it('renders a readable label and status class', () => {
    const wrapper = mount(StatusBadge, {
      props: {
        status: 'at-risk',
      },
    })

    expect(wrapper.text()).toBe('Риск')
    expect(wrapper.classes()).toContain('status-at-risk')
  })
})
