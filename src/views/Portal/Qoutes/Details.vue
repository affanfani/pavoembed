<script setup>
import ApplicationDetails from "@/components/Qoutes/ApplicationDetails.vue";
import { useApplicationStore } from "@/stores/applicationStore";
import { useAuthStore } from "@/stores/authStore";
import { computed, onBeforeMount } from "vue";
import { useRoute } from "vue-router";
import MainLoading from "@/components/Loaders/MainLoading.vue";

// Loading Stores
const applicationStore = useApplicationStore();
const authStore = useAuthStore();
const applicationIsLoading = computed(() => applicationStore.getIsLoadingApplication);
// load route data
const route = useRoute();

onBeforeMount(async () => {
  authStore.setAuthToken(route.query.authToken);
  // reset the application details
  applicationStore.resetApplicationDetailsData();
  console.log("Route params", route.query);
  // get uid from param and load application data
  applicationStore.getApplication(route.query.applicationId, route.query.authToken);
});
</script>

<template>
  <MainLoading v-if="applicationIsLoading" />
  <div class="container">
    <div class="row">
      <div class="col">
        <ApplicationDetails />
      </div>
    </div>
  </div>
</template>
