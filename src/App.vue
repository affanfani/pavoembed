<script setup>
import { RouterView } from "vue-router";
import { computed } from "vue";
// import { useAuthStore } from "@/stores/authStore";
import MainLoading from "@/components/Loaders/MainLoading.vue";
import TopNavbar from "@/components/TopNavbar.vue";
import IdleTimer from "@/components/IdleTimer.vue";
import AlertNotifications from "./components/AlertNotifications.vue";

// Loading Stores
// const authStore = useAuthStore();

// Check if user is loggedIn
// const authIsLoading = computed(() => authStore.getAuthIsLoading);
</script>

<template>
  <!-- <MainLoading v-if="authIsLoading" /> -->
  <AlertNotifications />
  <IdleTimer />
  <TopNavbar />
  <RouterView />
</template>
