<template>
  <div v-if="post.id" class="post-container">
    <h1 class="post-title-main">{{ post.title }}</h1>
    
    <div class="post-meta-main">
      <span class="font-weight-bold">{{ post.author_nickname }}</span>
      <span class="mx-2">·</span>
      <span>{{ new Date(post.created_at).toLocaleDateString() }}</span>
      <v-spacer></v-spacer>
      <v-btn 
        v-if="isLoggedIn && isAuthor" 
        variant="text" 
        size="small" 
        :to="{ name: 'PostEdit', params: { id: post.id } }"
        >수정
      </v-btn>
      <v-btn
        v-if="isLoggedIn && (isAuthor || isStaffuser)"
        variant="text" 
        size="small" 
        color="error" 
        @click="deletePost"
      >삭제
      </v-btn>
    </div>

    <div class="tags-container mb-10">
      <v-chip v-for="tag in post.tags" :key="tag" class="mr-2 mb-2" size="small" variant="tonal">
        {{ tag }}
      </v-chip>
    </div>

    <div class="post-body" v-html="sanitizedContent"></div>

    <v-divider class="my-15"></v-divider>

    <div class="comments-section">
      <h2 class="text-h5 mb-5 font-weight-bold">{{ commentsCount }}개의 댓글</h2>
      <comment-form @comment-submitted="handleCommentSubmitted" :post-id="postId" class="mb-8" />
      <comment-list ref="commentListRef" :post-id="postId" @update-count="updateCommentCount" />
    </div>
  </div>

  <v-skeleton-loader v-else type="article, article, actions"></v-skeleton-loader>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useUserStore } from '@/store/userStore';
import hljs from 'highlight.js';
import 'highlight.js/styles/stackoverflow-light.css'; // Velog-like light theme
import DOMPurify from 'dompurify';
import axiosInstance from '@/utils/axiosInstance';
import CommentList from '../comments/CommentList.vue';
import CommentForm from '../comments/CommentForm.vue';

const route = useRoute();
const router = useRouter();

const userStore = useUserStore();
const currentUser = computed(() => userStore.user);

const commentListRef = ref(null);
const post = ref({});
const postId = route.params.id;
const commentsCount = ref(0);

const updateCommentCount = (count) => {
  commentsCount.value = count;
};

const isLoggedIn = computed(() => !!currentUser.value);

const isAuthor = computed(() => {
  if (!post.value.author_nickname) {
    return false
  }

  if (!isLoggedIn.value) {
    return false
  }

  return currentUser.value.username === post.value.author_nickname

})

const isStaffuser = computed(() => {
  return isLoggedIn.value && currentUser.value.is_staff
})


const sanitizedContent = computed(() => {
  if (post.value && post.value.content) {
    const cleanHTML = DOMPurify.sanitize(post.value.content, {
      USE_PROFILES: { html: true },
      ADD_TAGS: ['iframe', 'pre', 'code'],
      ADD_ATTR: ['allow', 'allowfullscreen', 'frameborder', 'scrolling', 'class']
    });

    const tempDiv = document.createElement('div');
    tempDiv.innerHTML = cleanHTML;

    tempDiv.querySelectorAll('pre code').forEach((block) => {
      hljs.highlightElement(block);
    });

    return tempDiv.innerHTML;
  }
  return "";
});

const fetchPostDetail = async () => {
  try {
    const response = await axiosInstance.get(`api/posts/${postId}/`);
    post.value = response.data;
    console.log(post.value)
  } catch (error) {
    console.error('Error fetching post detail:', error);
    if (error.response && error.response.status === 404) {
      // router.push({ name: 'NotFound' }); 
    }
  }
};

const deletePost = async () => {
  const accessToken = localStorage.getItem('access_token');
  if (confirm('정말로 삭제하시겠습니까?')) {
    try {
      await axiosInstance.delete(`api/posts/${postId}/`, { 
        headers: { Authorization: 'Bearer ' + accessToken }
      });
      alert('게시글이 삭제되었습니다.');
      router.push('/');
    } catch (error) {
      console.error('Error deleting post:', error);
      alert('게시글 삭제에 실패했습니다.');
    }
  }
};

const handleCommentSubmitted = (newComment) => {
  if (commentListRef.value) {
    commentListRef.value.fetchComments()
  }
};

onMounted(() => {
  fetchPostDetail();
});
</script>

<style>
.post-container {
  max-width: 768px;
  margin: 0 auto;
}

.post-title-main {
  font-size: 3rem;
  font-weight: 800;
  line-height: 1.3;
  margin-bottom: 2rem;
  word-break: keep-all;
}

.post-meta-main {
  display: flex;
  align-items: center;
  font-size: 0.875rem;
  color: #495057;
}

.tags-container {
  margin-top: 0.5rem;
}

/* Typography styles for rendered HTML */
.post-body {
  font-size: 1.125rem;
  line-height: 1.7;
  color: #212529;
}

.post-body h1, .post-body h2, .post-body h3, .post-body h4 {
  font-weight: 700;
  margin-top: 2.5rem;
  margin-bottom: 1rem;
  line-height: 1.5;
}

.post-body p {
  margin-bottom: 1.25rem;
}

.post-body a {
  color: #20c997;
  text-decoration: none;
}
.post-body a:hover {
  text-decoration: underline;
}

.post-body img {
  max-width: 100%;
  height: auto;
  margin: 2rem 0;
}

.post-body blockquote {
  border-left: 4px solid #20c997;
  margin: 2rem 0;
  padding: 0.5rem 0 0.5rem 1.5rem;
  background-color: #f8f9fa;
  color: #495057;
}

/* Code block styles for stackoverflow-light */
.post-body pre code.hljs {
  padding: 1.5rem;
  border-radius: 4px;
  font-size: 0.9rem;
  line-height: 1.6;
  font-family: 'Fira Code', monospace;
}
</style>