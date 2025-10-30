<template>
  <v-btn @click="githubLogin" color="black" large>
    <v-icon left>mdi-github</v-icon>
    Login with GitHub
  </v-btn>
</template>

<script setup>
import axiosInstance from '@/utils/axiosInstance';

const githubLogin = async () => {
  try {
    const response = await axiosInstance.get('/api/auth/github/');
    window.location.href = response.data.github_auth_url;
  } catch (error) {
    console.error('Failed to get Github auth URL:', error);
    alert('Could not initiate GitHub login.');
  }
};
</script>