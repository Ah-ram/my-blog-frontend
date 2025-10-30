import { createRouter, createWebHistory, RouteRecordRaw } from 'vue-router'
import HomeView from '../views/HomeView.vue'
import PostList from '@/components/posts/PostList.vue'
import PostForm from '@/components/posts/PostForm.vue'
import LoginButton from '@/components/authentication/LoginButton.vue'
import GithubRedirection from '@/components/authentication/GithubRedirection.vue'
import PostDetail from '@/components/posts/PostDetail.vue'

const routes: Array<RouteRecordRaw> = [
  {
    path: '/',
    name: 'home',
    component: HomeView
  },
  {
    path: '/posts/:id',
    name: 'PostDetail',
    component: PostDetail
  },
  {
    path: '/posts/new',
    name: 'PostForm',
    component: PostForm,
    props: { isNew: true }
  },
  {
    path: '/posts/:id/edit',
    name: 'PostEdit',
    component: PostForm,
    props: true
  },
  {
    path: '/login',
    name: 'LoginButton',
    component: LoginButton
  },
  {
    path: '/github-redirect-uri',
    name: 'GithubRedirection',
    component: GithubRedirection
  }

]

const router = createRouter({
  history: createWebHistory(process.env.BASE_URL),
  routes
})

export default router
