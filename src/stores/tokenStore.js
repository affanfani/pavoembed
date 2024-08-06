import { defineStore } from "pinia";

export const useTokenStore = defineStore("token", {
  state: () => ({
    applicationUID: null,
    accessToken: null
  }),

  actions: {
    async setApplicationUIDAndToken(application_uid, access_token) {
      this.applicationUID = application_uid
      this.accessToken = access_token
    },

  },

  getters: {
    getApplicationUID(state) {
      return state.applicationUID
    },
    getAccessToken(state){
      return state.accessToken
    }
  },

});
