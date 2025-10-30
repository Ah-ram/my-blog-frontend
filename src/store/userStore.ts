import { defineStore } from 'pinia';
import { ref } from 'vue';

interface User {
    username: string
    email: string
    is_staff: boolean
    nickname: string
}

export const useUserStore = defineStore('user', () => {
    const user = ref<User | null>(null)
    const setUser = (userData: User) => {
        user.value = userData
    }
    const clearUser = () => {
        user.value = null
    }

    return { user, setUser, clearUser }
},
{
    // 상태를 localStoage에 저장하고 복원하도록 설정
    persist: true,
})