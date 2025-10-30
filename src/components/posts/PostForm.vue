<template>
  <div class="post-form-container">
    <v-text-field
      v-model="post.title"
      placeholder="제목을 입력하세요"
      variant="solo-filled"
      flat
      hide-details
      class="post-title-input"
    ></v-text-field>

    <v-text-field
      v-model="tagsInput"
      placeholder="태그를 입력하세요 (쉼표로 구분)"
      variant="solo-filled"
      flat
      hide-details
      class="post-tags-input"
    ></v-text-field>

    <div class="quill-editor-wrapper">
      <QuillEditor
        theme="snow"
        :modules="modules"
        toolbar="full"
        v-model:content="post.content"
        contentType="html"
      />
            </div>

    <v-footer app class="post-form-footer" color="surface">
      <v-btn variant="text" @click="router.go(-1)">나가기</v-btn>
      <v-spacer></v-spacer>
      <v-btn color="primary" variant="flat" :loading="loading" @click="savePost">
        {{ isNew ? '저장하기' : '수정하기' }}
      </v-btn>
    </v-footer>

    <v-alert v-if="error" type="error" dense class="error-alert">
      An error occurred: {{ error.message }}
    </v-alert>
    </div>
</template>

<script setup>
import { useRouter } from 'vue-router';
import { ref, onMounted, reactive } from 'vue';
import axiosInstance from '@/utils/axiosInstance';
import { QuillEditor } from '@vueup/vue-quill';
import '@vueup/vue-quill/dist/vue-quill.snow.css';
import ImageUploader from 'quill-image-uploader';

const props = defineProps({
    id: { type: [String, Number], required: false },
    isNew: { type: Boolean, default: false }
})

const post = reactive({ 
    title: '',
     content: '', 
     tags: [] 
    })
const tagsInput = ref('')
const loading = ref(false)
const error = ref(null)
const router = useRouter()

const modules = {
    name: 'imageUploader',
    module: ImageUploader,
    options: { 
        upload: file => handleImageUpload(file) 
    }
}

const handleImageUpload = async (file) => {
    if (!file) return;

    if (file.size > 10 * 1024 * 1024) {
        alert('파일 크기는 10MB 이하만 가능합니다.');
        return;
    }

    try {
        const presignedUrlResponse = await axiosInstance.post('/api/s3-presigned-url/', { 
            file_name: file.name, 
            file_type: file.type, 
            file_size: file.size })

        const { presigned_url, s3_key } = presignedUrlResponse.data;

        await axiosInstance.put(presigned_url, file, {
             headers: { 'Content-Type': file.type } })

        const resizedImageResponse = await axiosInstance.post('/api/image-upload/', { 
            s3_key: s3_key 
        })

        return resizedImageResponse.data
    } catch (err) {
        console.error('이미지 파일 업로드 중 에러 발생: ', err)
        alert('이미지 업로드 실패.')
    }
}

const fetchPost = async () => {
    loading.value = true;
    try {
        const response = await axiosInstance.get(`api/posts/${props.id}/`);
        post.title = response.data.title;
        post.content = response.data.content;
        tagsInput.value = response.data.tags ? response.data.tags.join(', ') : '';
    } catch (err) {
        console.error('게시글 불러오는 중 에러 발생: ', err)
        error.value = err
    } finally {
        loading.value = false
    }
}

const savePost = async () => {
    loading.value = true;
    error.value = null;
    const access_token = localStorage.getItem('access_token');
    if (!access_token) {
        alert('로그인 해주세요!');
        router.push('/');
        return;
    }
    try {
        post.tags = tagsInput.value ? tagsInput.value.split(',').map(tag => tag.trim()) : [];
        const response = props.isNew
            ? await axiosInstance.post('/api/posts/', post, { 
                headers: { Authorization: 'Bearer ' + access_token } 
            })
            : await axiosInstance.put(`api/posts/${props.id}/`, post, { 
                headers: { Authorization: 'Bearer ' + access_token } 
            });

        router.push({ name: 'PostDetail', params: { id: response.data.id } });
    } catch (err) {
        console.error('게시글 저장 중 에러 발생: ', err);
        error.value = err;
    } finally {
        loading.value = false;
    }
}

onMounted(() => {
   if (!props.isNew && props.id) {
    fetchPost();
   }
});
</script>

<style>
.post-form-container .v-text-field__field .v-field__input {
    font-size: 2.5rem;
    font-weight: 800;
    line-height: 1.3;
}

.post-tags-input .v-text-field__field .v-field__input {
    font-size: 1rem;
}

.quill-editor-wrapper .ql-editor {
    min-height: 50vh;
    font-size: 1.125rem;
    line-height: 1.7;
}

.quill-editor-wrapper .ql-container.ql-snow {
    border: none !important;
}
.quill-editor-wrapper .ql-toolbar.ql-snow {
    border: none !important;
    border-bottom: 1px solid #e0e0e0 !important;
}

.post-form-footer {
  left: 0 !important; /* Override v-footer's default left positioning */
}

.error-alert {
  position: fixed;
  bottom: 80px;
  right: 20px;
  z-index: 1000;
}
</style>