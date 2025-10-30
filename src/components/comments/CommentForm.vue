<template>
  <v-form @submit.prevent="submitComment">
    <div v-if="!isLoggedIn" class="d-flex mb-4">
      <v-text-field
        v-model="password"
        label="비밀번호"
        placeholder="수정/삭제 시 필요합니다."
        type="password"
        variant="outlined"
        density="compact"
        :rules="[v => !!v || '비밀번호를 입력해주세요.',
                v => /^[a-zA-Z0-9]*$/ .test(v) || '비밀번호는 영문과 숫자만 입력 가능합니다.',
                v => !(v && v.length >= 10) || '비밀번호는 최대 10자까지 입력할 수 있습니다.'
        ]"
      ></v-text-field>
    </div>
    <v-textarea
      v-model="commentContent"
      placeholder="댓글을 입력하세요"
      variant="outlined"
      rows="3"
      auto-grow
      required
      hide-details
    ></v-textarea>
    <v-row class="mt-2">
      <v-col class="d-flex justify-end">
        <v-btn type="submit" color="primary" variant="flat" :loading="loading">댓글 작성</v-btn>
      </v-col>
    </v-row>
  </v-form>
</template>

<script setup>
import { useUserStore } from '@/store/userStore';
import axiosInstance from '@/utils/axiosInstance';
import { computed, ref } from 'vue';

const props = defineProps({
    postId: {
        type: [String, Number],
        required: true
    }
})

const emit = defineEmits(['comment-submitted'])

const userStore = useUserStore()
const currentUser = computed(() => userStore.user)
const isLoggedIn = computed(() => !!currentUser.value)

const commentContent = ref('')
const password = ref(null)
const loading = ref(false)

const submitComment = async () => {
    if (!commentContent.value.trim()) return;

    if (!isLoggedIn.value && !password.value) {
      alert('익명 댓글은 비밀번호가 필요합니다.')
      return
    }

    loading.value = true;
    try {
        const commentData = {
          post_id: props.postId,
          content: commentContent.value
        }

        if (!isLoggedIn.value) {
          commentData.password = password.value
        }

        const response = await axiosInstance.post(`/api/comments/`, commentData);
        emit('comment-submitted', response.data);
        
        commentContent.value = '';
        if (!isLoggedIn.value) {
          password.value = null
        }
        
    } catch (error) {
        console.error('댓글 저장 중 에러 발생: ', error);
        alert('댓글 작성에 실패했습니다.');
    } finally {
        loading.value = false;
    }
}
</script>

