<script setup>
import { useAlertStore } from "@/stores/alertStore";
import { watch, ref } from "vue";

// Loading Stores
const alertStore = useAlertStore();

// Reactive properties to hold the latest notification
const latestNotification = ref(null);

// Watch for changes in alert notifications
watch(alertStore.alertNotifications, () => {
  const notification = alertStore.alertNotifications.slice(-1).pop();
  if (notification) {
    latestNotification.value = {
      severity: notification.severity || "warning",
      header: notification.header,
      body: notification.body,
    };

  }
});
</script>

<template>
  <div class="container">
    <div class="row">
      <div class="col">
        <div v-if="latestNotification" :class="`my-4 p-3 border-#ffe281 rounded-md alert alert-${latestNotification.severity}`">
          <strong>{{ latestNotification.header }}</strong>
          <p v-html="latestNotification.body"></p>
        </div>
      </div>
    </div>
  </div>
</template>
