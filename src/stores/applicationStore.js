import { defineStore } from "pinia";
import { useAuthStore } from "@/stores/authStore";
import { useAlertStore } from "@/stores/alertStore";
import axios from "axios";

export const useApplicationStore = defineStore("application", {
  state: () => ({
    isLoadingApplication: false,
    allApplicationsData: null,
    allApplicationsSearch: null,
    applicationDetailsData: null,

    applicationSchema: {
      agencyUid: "",
      brokerSignatureEmail: "",
      type: "Commercial",
      insured: {},
      policies: [],
    },

    endorsementSchema: {
      uid: "",
      isEndorsement: true,
      policies: [],
    },
  }),

  actions: {

    // GET Application
    async getApplication(applicationUID, authToken) {
      this.isLoadingApplication = true;
      await axios
        .get(
          import.meta.env.VITE_PAVO_PHOENIX_URL +
            "/api/v1/embed/applications/" +
            applicationUID,
          {
            headers: {
              Authorization: "Bearer " + authToken,
            },
          }
        )
        .then((res) => {
          if (res.status === 200) {
            this.applicationDetailsData = res.data;
          }
          this.isLoadingApplication = false;
        })
        .catch((e) => {
          console.log("Error", e);
          const alertStore = useAlertStore();
          alertStore.showAlertNotification(
            "Error",
            e.response.data.detail
          );
          this.checkSessionAndErrors(e);
          this.isLoadingApplication = false;
        });
      return;
    },

    // Send Quotes to Insured
    async sendQuotes(applicationUID, email) {
      // get Auth Variables
      const authStore = useAuthStore();
      const authToken = authStore.getAuthToken;

      // Call endpoint to send quotes
      await axios
        .post(
          import.meta.env.VITE_PAVO_API_URL +
            "/api/v1/applications/" +
            applicationUID +
            "/quotes/send",
          {
            email: email,
          },
          {
            headers: {
              Authorization: "Bearer " + authToken,
            },
          }
        )
        .then((res) => {
          if (res.status === 200) {
            const alertStore = useAlertStore();
            alertStore.showAlertNotification(
              "Quotes Sent",
              "The quotes for this application have been sent to the Insured!"
            );
          }
        })
        .catch((e) => {
          this.checkSessionAndErrors(e);
        });
      return;
    },

    // Accept Quote
    async acceptQuote(applicationUid, quoteUID) {
      // get Auth Variables
      const authStore = useAuthStore();
      const authToken = authStore.getAuthToken;

      // Call endpoint to accept the quote
      await axios
        .post(
          import.meta.env.VITE_PAVO_API_URL +
            "/api/v1/applications/"+applicationUid+"/quote/" +
            quoteUID +
            "/accept",
          {},
          {
            headers: {
              Authorization: "Bearer " + authToken,
            },
          }
        )
        .then((res) => {
          if (res.status === 200) {
            const alertStore = useAlertStore();
            alertStore.showAlertNotification(
              "Quote Accepted",
              "Please choose the one of the following options to send the finance agreement to your insured."
            );
          }
        })
        .catch((e) => {
          this.checkSessionAndErrors(e);
        });
      return;
    },

    // Saves insured data
    async saveInsuredData(insuredData) {
      this.applicationSchema.insured = insuredData;
    },

    // saves policy array
    async savePolicyData(policyData) {
      this.applicationSchema.policies = policyData;
    },

    // Buids the application data
    async buildSubmitData() {
      this.applicationSchema = {
        agencyUid: this.applicationDetailsData.agencyUid,
        brokerSignatureEmail: this.applicationDetailsData.brokerSignatureEmail,
        type: "Commercial",
        insured: this.applicationDetailsData.insured,
        policies: this.applicationDetailsData.policies,
        uid: this.applicationDetailsData.uid,
      };
    },

    // Reset the details data to null
    async resetApplicationDetailsData(policyData) {
      this.applicationDetailsData = null;
    },

    // Reset the application schema
    async resetApplicationSchema() {
      this.applicationSchema = {
        agencyUid: "",
        brokerSignatureEmail: "",
        type: "Commercial",
        insured: {},
        policies: [],
      };
    },

    // Reset the endorsement schema
    async resetEndorsementSchema() {
      this.endorsementSchema = {
        uid: "",
        isEndorsement: true,
        policies: [],
      };
    },

    async checkSessionAndErrors(e) {
      // Catch Unauthorized and sign out user
      if (e.response && e.response.status && e.response.status === 401) {
        const alertStore = useAlertStore();
        alertStore.showAlertNotification(
          "",
          `Hi, Your case requires a closer look to get you the world's best premium financing solution. The PAVO team is ready to assist, so contact us at <a href='mailto:hello@pavoinsure.com'>hello@pavoinsure.com</a>`
        );
      }
      console.log(e);
    },
  },

  getters: {
    getAllApplicationsData(state) {
      return state.allApplicationsData;
    },

    getCurrentApplicationData(state) {
      return state.applicationSchema;
    },

    getApplicationsSearch(state) {
      return state.allApplicationsSearch;
    },

    getApplicationDetailsData(state) {
      return state.applicationDetailsData;
    },

    getApplicationResponseUID(state) {
      return state.applicationDetailsData.uid;
    },

    getIsLoadingApplication(state) {
      return state.isLoadingApplication;
    },
  },

  // persist: {
  //   storage: sessionStorage,
  //   key: "pavoApplications",
  // },
});
