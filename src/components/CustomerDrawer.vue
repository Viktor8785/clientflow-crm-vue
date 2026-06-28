<script setup lang="ts">
import { computed, reactive, watch } from 'vue'
import { Save, X } from '@lucide/vue'
import {
  CUSTOMER_SEGMENTS,
  CUSTOMER_STATUSES,
  type Customer,
  type CustomerPayload,
} from '../types/crm'

const props = defineProps<{
  open: boolean
  customer: Customer | null
  saving: boolean
}>()

const emit = defineEmits<{
  close: []
  save: [payload: CustomerPayload]
}>()

const availableTags = ['Расширение', 'Продление', 'Внедрение', 'VIP', 'Апсейл', 'Безопасность', 'Партнер']
const statusLabels = {
  active: 'Активен',
  'at-risk': 'Риск',
  onboarding: 'Внедрение',
  paused: 'Пауза',
}

const blankPayload: CustomerPayload = {
  name: '',
  company: '',
  role: '',
  email: '',
  phone: '',
  segment: 'Малый бизнес',
  status: 'onboarding',
  owner: 'Алекс Ким',
  value: 25000,
  health: 70,
  lastContact: new Date().toISOString().slice(0, 10),
  nextStep: '',
  city: '',
  tags: [],
}

const form = reactive<CustomerPayload>({ ...blankPayload, tags: [] })

const title = computed(() => (props.customer ? 'Редактировать клиента' : 'Новый клиент'))
const isValid = computed(
  () =>
    form.name.trim().length > 1 &&
    form.company.trim().length > 1 &&
    form.email.includes('@') &&
    form.nextStep.trim().length > 1,
)

watch(
  () => [props.customer, props.open] as const,
  () => {
    const source = props.customer ?? blankPayload

    form.name = source.name
    form.company = source.company
    form.role = source.role
    form.email = source.email
    form.phone = source.phone
    form.segment = source.segment
    form.status = source.status
    form.owner = source.owner
    form.value = source.value
    form.health = source.health
    form.lastContact = source.lastContact
    form.nextStep = source.nextStep
    form.city = source.city
    form.tags = [...source.tags]
  },
  { immediate: true },
)

function toggleTag(tag: string): void {
  form.tags = form.tags.includes(tag)
    ? form.tags.filter((item) => item !== tag)
    : [...form.tags, tag]
}

function submit(): void {
  if (!isValid.value) {
    return
  }

  emit('save', {
    ...form,
    name: form.name.trim(),
    company: form.company.trim(),
    role: form.role.trim(),
    email: form.email.trim(),
    phone: form.phone.trim(),
    city: form.city.trim(),
    nextStep: form.nextStep.trim(),
    tags: [...form.tags],
  })
}
</script>

<template>
  <Teleport to="body">
    <div v-if="open" class="drawer-layer">
      <button class="drawer-backdrop" type="button" aria-label="Закрыть форму клиента" @click="emit('close')" />

      <aside class="drawer-panel" aria-modal="true" role="dialog">
        <header class="drawer-header">
          <div>
            <span class="eyebrow">Данные аккаунта</span>
            <h2>{{ title }}</h2>
          </div>
          <button class="icon-button" type="button" aria-label="Закрыть" @click="emit('close')">
            <X :size="18" />
          </button>
        </header>

        <form class="drawer-form" @submit.prevent="submit">
          <label>
            <span>Имя</span>
            <input v-model="form.name" type="text" required />
          </label>

          <label>
            <span>Компания</span>
            <input v-model="form.company" type="text" required />
          </label>

          <label>
            <span>Должность</span>
            <input v-model="form.role" type="text" />
          </label>

          <label>
            <span>Эл. почта</span>
            <input v-model="form.email" type="email" required />
          </label>

          <label>
            <span>Телефон</span>
            <input v-model="form.phone" type="tel" />
          </label>

          <label>
            <span>Город</span>
            <input v-model="form.city" type="text" />
          </label>

          <div class="form-grid">
            <label>
              <span>Сегмент</span>
              <select v-model="form.segment">
                <option v-for="segment in CUSTOMER_SEGMENTS" :key="segment" :value="segment">
                  {{ segment }}
                </option>
              </select>
            </label>

            <label>
              <span>Статус</span>
              <select v-model="form.status">
                <option v-for="status in CUSTOMER_STATUSES" :key="status" :value="status">
                  {{ statusLabels[status] }}
                </option>
              </select>
            </label>
          </div>

          <div class="form-grid">
            <label>
              <span>Сумма</span>
              <input v-model.number="form.value" type="number" min="0" step="500" />
            </label>

            <label>
              <span>Здоровье</span>
              <input v-model.number="form.health" type="number" min="0" max="100" />
            </label>
          </div>

          <label>
            <span>Ответственный</span>
            <select v-model="form.owner">
              <option>Алекс Ким</option>
              <option>Елена Морозова</option>
              <option>Нина Петрова</option>
            </select>
          </label>

          <label>
            <span>Последний контакт</span>
            <input v-model="form.lastContact" type="date" />
          </label>

          <label>
            <span>Следующий шаг</span>
            <textarea v-model="form.nextStep" rows="3" required />
          </label>

          <fieldset class="tag-fieldset">
            <legend>Теги</legend>
            <button
              v-for="tag in availableTags"
              :key="tag"
              class="tag-toggle"
              :class="{ active: form.tags.includes(tag) }"
              type="button"
              @click="toggleTag(tag)"
            >
              {{ tag }}
            </button>
          </fieldset>

          <footer class="drawer-actions">
            <button class="secondary-button" type="button" @click="emit('close')">Отмена</button>
            <button class="primary-button" type="submit" :disabled="saving || !isValid">
              <Save :size="17" />
              <span>{{ saving ? 'Сохранение' : 'Сохранить клиента' }}</span>
            </button>
          </footer>
        </form>
      </aside>
    </div>
  </Teleport>
</template>
