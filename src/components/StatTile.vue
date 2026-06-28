<script setup lang="ts">
withDefaults(
  defineProps<{
    label: string
    value: string | number
    caption: string
    trend?: string
    tone?: 'green' | 'blue' | 'amber' | 'coral'
  }>(),
  {
    trend: '',
    tone: 'blue',
  },
)
</script>

<template>
  <article class="stat-tile" :class="`tone-${tone}`">
    <div class="stat-icon">
      <slot name="icon" />
    </div>
    <div>
      <span>{{ label }}</span>
      <strong>{{ value }}</strong>
      <small>{{ caption }}</small>
    </div>
    <em v-if="trend">{{ trend }}</em>
  </article>
</template>
