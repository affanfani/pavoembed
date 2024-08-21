<script setup>
import ApplicationQuotes from "@/components/Qoutes/ApplicationQuotes.vue";
import { useApplicationStore } from "@/stores/applicationStore";
import { useEmailStore } from "@/stores/emailStore";
import { computed, ref, watch } from "vue";
import router from "@/router";
import { useRoute } from "vue-router";

// Loading Stores
const applicationStore = useApplicationStore();
const emailStore = useEmailStore();

// load route data
const route = useRoute();

// Get env URL
const envURL = import.meta.env.VITE_PORTAL_URL;

// Copy Link Text
const copyLinktext = ref("Click to Copy Link");

// Send Email to Insured text
const sendEmailText = ref("Send Email to Insured");

const isSendingEmail = ref(false);

// Get application data
const applicationData = computed(
  () => applicationStore.getApplicationDetailsData
);

// policies non endorsements
const policiesNonEndorsement = computed(() => {
  return applicationData.value.policies.filter(
    (policy) => !policy.isEndorsement
  );
});

// Status Text depending on status
const statusText = computed(() => ({
  created: "Select Quote",
  quoteAccepted: "Waiting for Insured",
  pendingApproval: "Pending Approval",
  activated: "Active",
  latePayment: "Late Payment",
  intentToCancel: "Intent to Cancel",
  cancelled: "Canceled",
}));

// Warning Text depending on status
const warningText = computed(() => ({
  latePayment:
    "<span style='font-weight: 600;'>URGENT NOTICE: Account Payment Overdue! Take action now to avoid cancellation.</span> <br>Contact hello@pavoinsure.com for assistance or connect with the policyholder to resolve the outstanding balance.",
  intentToCancel:
    "<span style='font-weight: 600;'>URGENT NOTICE: Account Pending Cancellation! Take action now to avoid cancellation.</span> <br>Contact hello@pavoinsure.com for assistance or connect with the policyholder to resolve the outstanding balance.",
  cancelled:
    "<span style='font-weight: 600;'>URGENT NOTICE: Account Cancelled due to Non-Payment!</span> <br>Please contact hello@pavoinsure.com if in need of assistance.",
}));

// Handle Edit Application
const handleEditApplication = (applicationUID) => {
  router.push({
    name: "applicationedit",
    params: { uid: applicationUID },
  });
};

const financeDetails = ref({
  quoteAccepted: false,
  amountFinanced: 0,
  dueAtSigning: 0,
  numberOfPayments: 0,
  paymentAmount: 0,
});

const handleEmailFinanceAgreement = async () => {
  if (isSendingEmail.value) return; // Prevent multiple clicks

  isSendingEmail.value = true;
  sendEmailText.value = "Sending..";
  const emailSent = await emailStore.sendFinanceAgreementEmail(
    route.params.uid
  );

  if (emailSent) {
    sendEmailText.value = "Email Sent!";
    setTimeout(() => {
      sendEmailText.value = "Resend Email to Insured";
    }, 3000);
  } else {
    sendEmailText.value = "Failed to send email! Try again";
  }
  isSendingEmail.value = false; // Re-enable the button
};

const handleCopyToClipboard = () => {
  const data = envURL + "/payments/" + route.params.uid; // Replace this with the actual data you want to copy
  navigator.clipboard.writeText(data).then(
    () => {
      copyLinktext.value = "Link Copied Successfully!";
      // Change the value back after 3 seconds
      setTimeout(() => {
        copyLinktext.value = "Click to copy link";
      }, 3000);
    },
    (err) => {
      console.error("Failed to copy: ", err);
    }
  );
};

const handleUpdateFinanceDetails = (updatedDetails) => {
  financeDetails.value = { ...financeDetails.value, ...updatedDetails };
  if (updatedDetails.quoteAccepted) {
    showQuotes.value = false;
    if (applicationData.value.status === "created") {
      applicationData.value.status = "quoteAccepted";
    }
  }
};

const showQuotes = ref(false);
const showStepper = ref(false);
const showWarning = ref(false);
const openToEdit = ref(false);

watch(applicationData, (newValue) => {
  if (newValue) {
    if (
      !["activated", "latePayment", "intentToCancel", "cancelled"].includes(
        applicationData.value.status
      )
    ) {
      showStepper.value = true;
    }
    if (
      ["latePayment", "intentToCancel", "cancelled"].includes(
        applicationData.value.status
      )
    ) {
      showWarning.value = true;
    }
    if (applicationData.value.status === "created") {
      showQuotes.value = true;
      openToEdit.value = true;
    } else {
      financeDetails.value.quoteAccepted = true;
      financeDetails.value.amountFinanced =
        applicationData.value.quotes[0].quoteTerms.amountFinanced;
      financeDetails.value.dueAtSigning =
        applicationData.value.quotes[0].quoteTerms.dueAtSigning;
      financeDetails.value.numberOfPayments =
        applicationData.value.quotes[0].quoteTerms.numberOfPayments;
      financeDetails.value.paymentAmount =
        applicationData.value.quotes[0].quoteTerms.paymentAmount;
    }
  }
});
</script>

<template>
  <!-- Quote Accepted text -->

  <!-- Quotes component -->
  <ApplicationQuotes v-if="showQuotes && applicationData.quotes" :applicationData="applicationData"
    :financeDetails="financeDetails" @update-finance="handleUpdateFinanceDetails" />

  <!-- Public URL link to Payment Application -->
  <div v-if="applicationData && applicationData.status === 'quoteAccepted'">
    <div class="my-4">
      <div class="col-lg-12 d-flex">
        <div class="p-2 my-2 flex-fill">
          <div class="card-body">
            <p>
              Click one of the links below so the insured may complete the
              finance agreement and down payment.
            </p>
            <button type="button" class="btn btn-primary" @click="handleEmailFinanceAgreement">
              <i class="bi bi-send-check-fill"></i> {{ sendEmailText }}
            </button>

            <button type="button" class="btn btn-light ms-5" @click="handleCopyToClipboard">
              <i class="bi bi-link-45deg"></i> {{ copyLinktext }}
            </button>
          </div>
        </div>
      </div>
      <h5 class="bg-pavogreen p-5 my-4">
        Your electronic signature has been received. Once the borrower has
        accepted and the down payment has been processed, the finance
        company will fund the loan and the status will be changed to active.
        If you need to edit or alter this quote, please contact
        hello@pavoinsure.com.
      </h5>

    </div>
  </div>

  <div v-if="applicationData && applicationData.status === 'pendingApproval'">
    <div class="my-4">
      <h5 class="bg-pavogreen p-5 my-4">
        Hi, all signatures and down payment have been received. The PFA has been sent to the finance company and is
        currently waiting to get activated.
        If you need to edit or alter this quote, please contact
        <a class="color-white" target="_blank" href="mailto:hello@pavoinsure.com">
          hello@pavoinsure.com
        </a>.
      </h5>

    </div>
  </div>

  <!-- warning -->
  <div v-if="showWarning" class="row px-3 my-4">
    <div class="alert alert-danger col-lg-12 text-center" role="alert" v-html="warningText[applicationData.status]">
    </div>
  </div>
</template>

<style scoped>
table thead th {
  font-size: 13px;
  font-weight: 500;
  color: #006269 !important;
}

.color-white {
  color: white;
}

.color-white:hover {
  color: blue;
}
</style>
