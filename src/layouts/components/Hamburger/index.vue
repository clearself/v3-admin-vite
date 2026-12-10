<script lang="ts" setup>
import { MenuFoldOutlined, MenuUnfoldOutlined } from "@ant-design/icons-vue"

interface Props {
  isActive?: boolean
}

const { isActive = false } = defineProps<Props>()

const emit = defineEmits<{
  toggleClick: []
}>()

function toggleClick() {
  emit("toggleClick")
}
</script>

<template>
  <div @click="toggleClick">
    <MenuFoldOutlined v-if="isActive" class="icon" />
    <MenuUnfoldOutlined v-else class="icon" />
  </div>
</template>

<style lang="scss" scoped>
.icon {
  color: var(--v3-hamburger-text-color);
  font-size: 20px;
}
</style>
