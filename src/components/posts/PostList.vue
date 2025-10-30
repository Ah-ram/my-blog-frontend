<template>
  <div>
    <v-row class="mb-4">
      <v-col>
        <v-text-field
          v-model="searchQuery"
          label="검색어를 입력하세요. (제목, 작성자, 태그)"
          prepend-inner-icon="mdi-magnify"
          clearable
          variant="outlined"
          hide-details
        ></v-text-field>
      </v-col>
      <v-col cols="12" sm="4">
        <v-select
          v-model="sortOrder"
          :items="sortOptions"
          label="정렬"
          variant="outlined"
          hide-details
        ></v-select>
      </v-col>
    </v-row>

    <v-row v-if="loading">
      <v-col v-for="n in 9" :key="n" cols="12" sm="6" md="4">
        <v-skeleton-loader type="card, article"></v-skeleton-loader>
      </v-col>
    </v-row>

    <v-row v-else-if="posts.length">
      <v-col v-for="post in posts" :key="post.id" cols="12" sm="6" md="4">
        <v-card
          variant="flat"
          class="post-card bg-surface d-flex flex-column"
          height="400"
          :to="{ name: 'PostDetail', params: { id: post.id } }"
        >
          <div style="height: 200px; flex-shrink: 0; overflow: hidden;">
            <v-img
              :src="getThumbnail(post.content)"
              class="h-100"
              cover
            ></v-img>
          </div>

          <div class="post-card-content">
            <v-card-title class="post-title">{{ post.title }}</v-card-title>
            <v-card-text class="post-snippet">
              <p class="snippet-text">{{ generateSnippet(post.content) }}</p>
            </v-card-text>

            <v-spacer></v-spacer>

            <div class="post-tags">
              <v-chip
                v-for="tag in post.tags"
                :key="tag"
                class="mr-2 mb-1"
                size="x-small"
              >
                {{ tag }}
              </v-chip>
            </div>

            <v-divider class="mt-1"></v-divider>

            <v-card-actions class="post-meta px-0">
              <span class="text-caption">{{ new Date(post.created_at).toLocaleDateString() }}</span>
              <v-spacer></v-spacer>
              <span class="text-caption">by <strong>{{ post.author_nickname }}</strong></span>
            </v-card-actions>
          </div>
        </v-card>
      </v-col>
    </v-row>

    <v-alert v-else type="info" variant="tonal">
      작성된 게시글이 없습니다.
    </v-alert>

    <v-row v-if="totalPages > 1" class="mt-8">
      <v-col cols="12" class="d-flex justify-center">
        <v-pagination
          v-model="currentPage"
          :length="totalPages"
          :total-visible="7"
        ></v-pagination>
      </v-col>
    </v-row>
  </div>
</template>

<script setup>
import { ref, onMounted, watch } from 'vue';
import axiosInstance from '@/utils/axiosInstance';

const posts = ref([])
const loading = ref(true)
const error = ref(null)

const currentPage = ref(1);
const totalPages = ref(1);
const pageSize = 9; 

const searchQuery = ref('');
const sortOrder = ref('-created_at');
const sortOptions = [
  { title: '최신순', value: '-created_at' },
  { title: '오래된순', value: 'created_at' },
  { title: '제목순', value: 'title' },

]

let debounceTimeout = null;

watch(searchQuery, (newQuery) => {
  // 이전 타이머가 있다면 취소
  clearTimeout(debounceTimeout)

  // 300ms 후 fetchPosts 호출
  debounceTimeout = setTimeout(() => {
    // 검색 시에는 1페이지로 돌아가도록 설정
    currentPage.value = 1
    fetchPosts(currentPage.value, newQuery)
  }, 300)
})

watch(sortOrder, (newOrder) => {
  currentPage.value = 1
  fetchPosts(currentPage.value, searchQuery.value, newOrder)
})

const getThumbnail = (content) => {
  if (!content) return 'https://cdn.vuetifyjs.com/images/cards/docks.jpg';
  const match = content.match(/<img.*?src="(.*?)"/);
  return match ? match[1] : 'https://cdn.vuetifyjs.com/images/cards/docks.jpg';
};

const generateSnippet = (htmlContent) => {
  if (!htmlContent) return '';
  const text = htmlContent.replace(/<[^>]*>/g, '');
  return text.length > 120 ? text.substring(0, 120) + '...' : text;
};

const fetchPosts = async (page = 1, searchQuery = '', sortOrder = '-created_at') => {
  loading.value = true;
  error.value = null;
  try {
    const response = await axiosInstance.get('/api/posts/', {
      params: { 
        page: page,
        search: searchQuery,
        ordering: sortOrder
       }
    })
    posts.value = response.data.results
    console.log(posts.value)
    totalPages.value = Math.ceil(response.data.count / pageSize)
  } catch (err) {
    console.error('게시글 불러오는 중 에러 발생: ', err)
    error.value = err;
  } finally {
    loading.value = false;
  }
};

watch(currentPage, (newPage) => {
  fetchPosts(newPage, searchQuery.value, sortOrder.value)
})

onMounted(() => {
  fetchPosts(currentPage.value, searchQuery.value, sortOrder.value);
});
</script>

<style scoped>
.post-card {
  border: 1px solid #e9ecef;
  transition: transform 0.2s ease-in-out, box-shadow 0.2s ease-in-out;
}

.post-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 4px 16px rgba(0,0,0,0.04);
}

.post-card-content {
  display: flex;
  flex-direction: column;
  flex-grow: 1;
  padding: 1rem;
  overflow: hidden; /* Prevents content from overflowing card */
}

.post-title {
  font-size: 1.125rem;
  font-weight: 600;
  line-height: 1.5;
  word-break: keep-all;
  white-space: normal;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  text-overflow: ellipsis;
  margin-bottom: 0.25rem;
}

.post-snippet {
  /* This class is now just a container */
  margin-bottom: 0.75rem;
  min-height: 45px; /* Reserve space for 2 lines of snippet */
  flex-shrink: 0;
}

.snippet-text {
  margin: 0; /* Remove default p margin */
  font-size: 0.875rem;
  color: #495057;
  line-height: 1.6;
  display: -webkit-box;
  -webkit-line-clamp: 2; /* Clamp to 2 lines */
  -webkit-box-orient: vertical;
  overflow: hidden;
  text-overflow: ellipsis;
}

.post-tags {
  min-height: 32px; /* Reserve space for 1 row of chips */
  overflow: hidden;
  flex-shrink: 0;
  margin-left: 0.25rem;
}

.post-meta {
  margin-left: 0.25rem;
  margin-right: 0.25rem;
  padding-top: 0.5rem;
  font-size: 0.75rem;
  color: #868e96;
}
</style>





