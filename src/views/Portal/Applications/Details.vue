<script setup>
import ApplicationDetails from "@/components/Applications/ApplicationDetails.vue";
import AllEndorsements from "@/components/Endorsements/AllEndorsements.vue";
import LoadingApplication from "@/components/Loaders/UpdateLoading.vue";
import { useApplicationStore } from "@/stores/applicationStore";
import { computed, onBeforeMount } from "vue";
import { useRoute } from "vue-router";
import {useTokenStore} from "@/stores/tokenStore.js";

// Loading Stores
const applicationStore = useApplicationStore();

// load route data
const route = useRoute();

const isLoading = computed(() => applicationStore.getIsLoadingApplication);

const tokenStore = useTokenStore();

const handleApplicationUIDAndToken = (event) => {
      tokenStore.setApplicationUIDAndToken(event.data.application_uid, event.data.access_token)
}


onBeforeMount(async () => {
  // reset the application details
  applicationStore.resetApplicationDetailsData();

  // use route and env variable for debug

  tokenStore.setApplicationUIDAndToken(route.params.uid, import.meta.env.VITE_PAVO_ACCESS_TOKEN)

  // replace the two from the iframe on postMessage event

  window.addEventListener('message', handleApplicationUIDAndToken)

  // get uid from param and load application data
  applicationStore.getApplication(route.params.uid);
});
</script>

<template>
  <LoadingApplication v-if="isLoading" />
  <div class="container" v-else>
    <div class="row">
      <div class="col">
        <ApplicationDetails />
      </div>
    </div>
    <div class="row">
      <div class="col">
        <AllEndorsements />
      </div>
    </div>
  </div>
</template>
