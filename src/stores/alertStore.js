import { defineStore } from "pinia";

export const useAlertStore = defineStore("toast", {
  state: () => ({
    // Alerts Notifications
    alertNotifications: [],
  }),

  actions: {
    removeNotification(index) {
      delete this.alertNotifications[index];
    },
    showAlertNotification(header, body) {
      const currentTimestamp = new Date().getTime();
      const newAlertNotification = {
        header: header,
        body: body,
        timestamp: currentTimestamp,
      };
      this.alertNotifications.push(newAlertNotification);
    },
  },

  getters: {
    getAlertNotifications(state) {
      return state.alertNotifications;
    },
  },
});
