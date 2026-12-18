<template>
  <div
    id="text-ellipsis-container"
    class="text-ellipsis-container"
    :style="containerStyle"
    :class="{ 'custom-ellipsis': !!customClass }"
  >
    <div class="text-ellipsis-content" :style="contentStyle">
      <!-- 支持插槽和默认文本 -->
      <slot>
        {{ text }}
      </slot>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'

import { debounce } from 'lodash-es'
// 定义组件 props
const props = defineProps({
  // 要显示的文本（优先级低于插槽）
  text: {
    type: String,
    default: ''
  },
  // 显示的行数
  line: {
    type: Number,
    default: 2,
    validator: (value) => value >= 1 // 确保行数≥1
  },
  // 自定义省略符（默认...）
  ellipsisChar: {
    type: String,
    default: '...'
  },
  // 容器宽度（默认100%）
  width: {
    type: [String, Number],
    default: '100%'
  },
  // 自定义样式（对象形式）
  customStyle: {
    type: Object,
    default: () => ({})
  },
  // 自定义类名
  customClass: {
    type: String,
    default: ''
  },
  // 是否允许换行（默认true，false则单行）
  wrap: {
    type: Boolean,
    default: true
  }
})

// 计算容器样式
const containerStyle = computed(() => {
  const baseStyle = {
    width: typeof props.width === 'number' ? `${props.width}px` : props.width,
    overflow: 'hidden', // 隐藏溢出内容
    ...props.customStyle
  }
  return baseStyle
})

// 计算内容样式（核心多行省略样式）
const contentStyle = computed(() => {
  const baseStyle = {
    display: '-webkit-box', // 弹性盒模型（webkit内核）
    '-webkit-box-orient': 'vertical', // 垂直排列
    '-webkit-line-clamp': props.line, // 核心：显示行数
    lineClamp: props.line, // 非webkit内核兼容（部分浏览器支持）
    overflow: 'hidden',
    textAlign: 'justify',
    textOverflow: 'ellipsis', // 省略符
    whiteSpace: props.wrap ? 'normal' : 'nowrap', // 是否换行
    wordBreak: 'break-all', // 防止长单词溢出
    '-webkit-text-overflow': 'ellipsis'
    // 自定义省略符（注：原生CSS无法直接改省略符，如需自定义需用JS方案，这里预留扩展）
  }

  // 单行时简化样式
  if (props.line === 1 && !props.wrap) {
    delete baseStyle['display']
    delete baseStyle['-webkit-box-orient']
    delete baseStyle['-webkit-line-clamp']
    delete baseStyle['lineClamp']
  }

  return baseStyle
})
// const initPage = () => {
//   nextTick(() => {
//     const el = document.getElementById('text-ellipsis-container')
//     const elPresent = el.parentNode
//     console.log(el.style, 'elelelel')
//     console.log(elPresent.offsetWidth, 'elPresent')
//     const width = el.offsetWidth > 488 ? 488 : el.offsetWidth
//     el.style.width = `${width}px`
//   })
// }
// onMounted(() => {
//   initPage()
// })
// window.onresize = debounce(() => {
//   initPage()
// }, 500)
</script>

<style scoped>
/* 基础样式重置 */
.text-ellipsis-container {
  box-sizing: border-box;
}

.text-ellipsis-content {
  width: 100%;
  font-size: 14px;
  line-height: 1.5; /* 行高可通过customStyle覆盖 */
}

/* 自定义类名的样式穿透（如需全局样式可使用） */
:deep(.custom-ellipsis) {
  /* 可在这里写全局自定义样式，或留空 */
}
</style>
