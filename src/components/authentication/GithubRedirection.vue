<template>
    <div>
        <p v-if="loading">로그인 중..</p>
        <p v-if="error">로그인 실패: {{ error }}</p>
        <p v-if="success">로그인 성공! 블로그로 이동합니다.</p>
    </div>
</template>

<script setup>
import axiosInstance from '@/utils/axiosInstance';
import { ref, onMounted } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import { useUserStore } from '@/store/userStore';

const loading = ref(true)
const error = ref(null)
const success = ref(false)

const router = useRouter()
const route = useRoute()
const userStore = useUserStore()

const handleGithubCallback = async() => {
    const code = route.query.code

    if (!code) {
        error.value = '인증 코드를 받지 못했습니다!'
        loading.value = false
        return
    }

    try {
        const response = await axiosInstance.post(`api/auth/github/login/`, { code: code })
        const { access_token, refresh_token, user_info } = response.data
        
        localStorage.setItem('access_token', access_token)
        localStorage.setItem('refresh_token', refresh_token)
        
        userStore.setUser(user_info)

        success.value = true
        loading.value = false

        router.push('/')

    } catch(err) {
        loading.value = false
        console.error('Github Callback Error:', err)
    }

}  

onMounted(async() => {
    await handleGithubCallback()
})

</script>