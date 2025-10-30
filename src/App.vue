<template>
  <v-app>
    <v-app-bar app color="surface" flat border>
      <v-container class="d-flex align-center">
        <v-toolbar-title class="font-weight-bold text-h5" @click="$router.push('/')" style="cursor: pointer;">
          Ah-ram._blog
        </v-toolbar-title>
        <v-spacer></v-spacer>
        
        <login-button v-if="!isLoggedIn" />
        
        <div v-if="isLoggedIn">
          <v-btn to="/posts/new" color="primary" variant="flat">New Post</v-btn>
          <v-menu offset-y>
            <template v-slot:activator="{ props }">
              <v-btn icon v-bind="props" class="ml-2">
                <v-avatar color="grey-lighten-2" size="32">
                  <!-- Placeholder for user avatar -->
                  <v-icon>mdi-account</v-icon>
                </v-avatar>
              </v-btn>
            </template>
            <v-list>
              <v-list-item @click="logout">
                <v-list-item-title>Logout</v-list-item-title>
              </v-list-item>
            </v-list>
          </v-menu>
        </div>

      </v-container>
    </v-app-bar>

    <v-main>
      <v-container>
        <router-view />
      </v-container>
    </v-main>
  </v-app>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { useRouter } from 'vue-router';
import LoginButton from '@/components/authentication/LoginButton.vue';
import { useUserStore } from './store/userStore';

const router = useRouter();
const userStore = useUserStore()

const isLoggedIn = computed(() => !!userStore.user);

const logout = () => {
  localStorage.removeItem('access_token')
  localStorage.removeItem('refresh_token')
  
  userStore.clearUser()
  router.push('/')
};

</script>

<style>
body {
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, 'Open Sans', 'Helvetica Neue', sans-serif;
}

.v-container {
  max-width: 1200px !important;
}
</style>


