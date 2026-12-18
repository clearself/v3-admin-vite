<template>
  <div class="error">
    <div class="error-svg">
      <slot />
    </div>
    <div>
      <router-link to="/">
        <a-button type="primary" style="width: 200px">回到首页</a-button>
      </router-link>
    </div>
  </div>
</template>

<style lang="scss" scoped>
.error {
  height: 100%;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  &-svg {
    margin-bottom: 50px;
  }
}
</style>
