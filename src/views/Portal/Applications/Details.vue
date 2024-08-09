<script setup>
import ApplicationDetails from "@/components/Applications/ApplicationDetails.vue";
import AllEndorsements from "@/components/Endorsements/AllEndorsements.vue";
import MainLoading from "@/components/Loaders/MainLoading.vue";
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
  if (event.data.hasOwnProperty('application_uid') && event.data.hasOwnProperty('access_token')) {
    tokenStore.setApplicationUIDAndToken(event.data.application_uid, event.data.access_token)
    applicationStore.getApplication(tokenStore.getApplicationUID)
  }
}


onBeforeMount(async () => {
  // reset the application details
  applicationStore.resetApplicationDetailsData();

  // replace the two from the iframe on postMessage event

  window.addEventListener('message', handleApplicationUIDAndToken)

  // get uid from param and load application data when present

  if (route.params.hasOwnProperty('uid')) {
    tokenStore.setApplicationUIDAndToken(route.params.uid, import.meta.env.VITE_PAVO_ACCESS_TOKEN)
    applicationStore.getApplication(route.params.uid);
  }

});
</script>

<template>
  <MainLoading v-if="isLoading" />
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
