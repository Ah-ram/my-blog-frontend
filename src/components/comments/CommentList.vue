<template>
  <div>
    <v-skeleton-loader v-if="loading" type="list-item-two-line@3"></v-skeleton-loader>

    <div v-else-if="error">
      <v-alert type="error" variant="tonal">댓글을 불러올 수 없습니다.</v-alert>
    </div>

    <div v-else-if="comments.length > 0">
      <div v-for="(comment, index) in comments" :key="comment.id" class="comment-item">
          <div class="d-flex align-center">
            <div class="comment-meta">
              <span class="font-weight-bold">{{ comment.author_nickname }}</span>
              <span class="text-caption text-grey-darken-1 ml-3">{{ new Date(comment.created_at).toLocaleDateString() }}</span>
            </div>
            
            <v-spacer></v-spacer>
            
            <div class="d-flex align-center">
             <v-btn 
                v-if="isCommentAuthor(comment) || !comment.author" 
                variant="text" 
                size="small" 
                color="primary"
                @click="editComment(comment)"
                class="ml-2"
              >수정
              </v-btn>
              <v-btn
                  v-if="isCommentAuthor(comment) || isStaff || !comment.author"
                  variant="text" 
                  size="small" 
                  color="error" 
                  @click="startDeleting(comment)"
                  class="ml-2"
              >삭제
              </v-btn>
            </div>
          </div>

        <p v-if="editingCommentId !== comment.id" class="comment-content text-body-1 mt-2">
          {{ comment.content }}
        </p>

        <div v-if="editingCommentId === comment.id">
          <v-text-field
            v-if="!comment.author"
            v-model="password"
            label="비밀번호"
            type="password"
            variant="outlined"
            density="compact"
            class="mt-2"
          ></v-text-field>
          <v-text-field
            v-model="editingContent"
            placeholder="댓글을 수정하세요"
            variant="outlined"
            rows="3"
            auto-grow
            class="mt-2"
          ></v-text-field>
        </div>

        <div v-if="editingCommentId === comment.id" class="d-flex justify-end mt-2">
          <v-btn color="primary" variant="flat" size="small" @click="updateComment(comment)">저장</v-btn>
          <v-btn color="grey-darken-2" variant="text" size="small" @click="cancelEditing" class="ml-2">취소</v-btn>
        </div>
        <v-divider v-if="index < comments.length - 1" class="my-4"></v-divider>
      </div>
    </div>

    <v-row v-if="totalPages > 1" class="mt-8">
      <v-col cols="12" class="d-flex justify-center">
        <v-pagination
          v-model="currentPage"
          :length="totalPages"
          :total-visible="7"
        ></v-pagination>
      </v-col>
    </v-row>

    <v-alert v-else type="info" variant="tonal" class="mt-4">
      작성된 댓글이 없습니다.
    </v-alert>
  </div>
</template>

<script setup>
import { ref, onMounted, watch, computed } from 'vue';
import axiosInstance from '@/utils/axiosInstance';
import { useUserStore } from '@/store/userStore';

const props = defineProps({
  postId: {
    type: [String, Number],
    required: true
  }
});

const emit = defineEmits(['update-count']);

const comments = ref([]);
const loading = ref(true);
const error = ref(null);
const currentPage = ref(1);
const totalPages = ref(1);
const pageSize = 9; 

const editingCommentId = ref(null)
const editingContent = ref('')
const password = ref(null)

const userStore = useUserStore()
const currentUser = computed(() => userStore.user)
const isLoggedIn = computed(() => !!currentUser.value)
const isStaff = computed(() => currentUser.value?.is_staff)

const isCommentAuthor = (comment) => {
  return currentUser.value && comment.author && (currentUser.value.username === comment.author_nickname)
}


const fetchComments = async (page = 1) => {
  loading.value = true;
  error.value = null;
  try {
    const response = await axiosInstance.get(`/api/posts/${props.postId}/comments/`, {
      params: { page: page }
    });
    comments.value = response.data.results;
    console.log('댓글 데이터: ', comments.value)
    totalPages.value = Math.ceil(response.data.count / pageSize);
    emit('update-count', response.data.count); 
  } catch (err) {
    console.error('댓글 불러오는 중 에러 발생: ', err);
    error.value = err;
  } finally {
    loading.value = false;
  }
};

const editComment = (comment) => {
  if (isCommentAuthor(comment) || !comment.author) {
    editingCommentId.value = comment.id
    editingContent.value = comment.content
    password.value = null
  } else {
    alert('댓글 수정 권한이 없습니다.')
  }
}

const cancelEditing = () => {
  editingCommentId.value = null
  editingContent.value = ''
  password.value = null
}

const updateComment = async (comment) => {
  try {
    if (!editingContent.value.trim()) return

    const commentData = {
      content: editingContent.value,
    }

    if (!comment.author) {
      if (!password.value) {
        alert('비밀번호를 입력해주세요.')
        return
      }
      commentData.password = password.value
    }

    let config = {}
    if (!comment.author) {
      config.headers = {
        'Authorization': ''
      }
    }

    await axiosInstance.put(`/api/comments/${comment.id}/`, commentData, config)

    cancelEditing()
    await fetchComments(currentPage.value)
    alert('댓글이 수정되었습니다.')
  } catch (err) {
    console.error('댓글 수정 중 에러 발생:', err)
  }
}

const startDeleting = async(comment) => {
  if (!confirm('댓글을 삭제하시겠습니까?')) return

  if (isCommentAuthor(comment) || isStaff.value) {
    await deleteComment(comment)
  } else if (!comment.author) {
    const anonPassword = prompt('익명 댓글 비밀번호를 입력하세요.')
    
    if (anonPassword) {
      await deleteComment(comment, anonPassword)
    }
  } else {
    alert('댓글 삭제 권한이 없습니다.')
  }
}

const deleteComment = async(comment, password = null) => {
  try {
    const config = password ? { data: { password: password } } : {}

    await axiosInstance.delete(`api/comments/${comment.id}/`, config)
    await fetchComments(currentPage.value)
    alert('댓글이 삭제되었습니다.')
  } catch (err) {
    console.error('댓글 삭제 중 에러 발생:', err)
  }
}

watch(currentPage, (newPage) => {
  fetchComments(newPage);
});

onMounted(() => {
  fetchComments(currentPage.value);
});

defineExpose({
  fetchComments
});
</script>

<style scoped>
.comment-item {
  padding: 0.5rem 0;
}
.comment-content {
  color: #212529;
  line-height: 1.7;
}
</style>



