<template>
  <v-container>
    <v-row>
      <v-col cols="12">
        <div class="d-flex justify-space-between align-center mb-5">
          <h1 class="display-1">Latest Posts</h1>
        </div>
        <post-list />
      </v-col>
    </v-row>
  </v-container>
</template>

<script setup lang="ts">
import PostList from '@/components/posts/PostList.vue';
</script>

<style scoped>
.display-1 {
  font-weight: 500;
}
</style>

