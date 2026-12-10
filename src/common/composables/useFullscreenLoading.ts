import { Spin } from "ant-design-vue"
import { createVNode, render } from "vue"

interface FullscreenLoadingOptions {
  /** 加载提示文字 */
  text?: string
  /** 是否锁定屏幕滚动（保持与原 API 兼容） */
  lock?: boolean
}

interface UseFullscreenLoading {
  <T extends (...args: Parameters<T>) => ReturnType<T>>(
    fn: T,
    options?: FullscreenLoadingOptions
  ): (...args: Parameters<T>) => Promise<ReturnType<T>>
}

interface LoadingInstance {
  close: () => void
}

const DEFAULT_OPTIONS = {
  lock: true,
  text: "加载中..."
}

/** 创建全屏 Loading 实例 */
function createLoadingInstance(options: FullscreenLoadingOptions): LoadingInstance {
  const container = document.createElement("div")
  container.className = "app-fullscreen-loading"
  document.body.appendChild(container)
  const text = options.text ?? DEFAULT_OPTIONS.text
  const vnode = createVNode("div", null, [
    createVNode(Spin, { size: "large", spinning: true }),
    text ? createVNode("div", { class: "app-fullscreen-loading__text" }, text) : null
  ])
  render(vnode, container)
  return {
    close() {
      render(null, container)
      container.remove()
    }
  }
}

/**
 * @name 全屏加载 Composable
 * @description 传入一个函数 fn，在它执行周期内，加上「全屏」Loading
 * @param fn 要执行的函数
 * @param options FullscreenLoadingOptions
 * @returns 返回一个新的函数，该函数返回一个 Promise
 */
export const useFullscreenLoading: UseFullscreenLoading = (fn, options = {}) => {
  let loadingInstance: LoadingInstance
  return async (...args) => {
    try {
      loadingInstance = createLoadingInstance({ ...DEFAULT_OPTIONS, ...options })
      return await fn(...args)
    } finally {
      loadingInstance.close()
    }
  }
}
