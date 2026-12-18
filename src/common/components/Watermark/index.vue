<script setup lang="ts">
import { storeToRefs } from "pinia"
import { useUserStoreOutside } from "@/pinia/stores/user"

const userStore = useUserStoreOutside()
const { username } = storeToRefs(userStore)
</script>

<template>
  <a-watermark :content="[username]" :font="{ color: 'rgba(0, 0, 0, 0.1)' }">
    <slot />
  </a-watermark>
</template>

<style lang="scss" scoped></style>
