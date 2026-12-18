import { storeToRefs } from "pinia"
// import { ref } from "vue";
import { useUserStoreOutside } from "@/pinia/stores/user"

function usePermission() {
  const hasPermission = (list: string[]) => {
    const userStore = useUserStoreOutside()
    const { permissions } = storeToRefs(userStore)
    const isPermission = permissions.value.some((btn: string) => list.includes(btn))
    return isPermission
  }
  return { hasPermission }
}
export default usePermission
