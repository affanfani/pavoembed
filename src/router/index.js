import { createRouter, createWebHistory } from "vue-router";
import { useAuthStore } from "@/stores/authStore";
import { useSessionStore } from "@/stores/sessionStore";

// Applications views
import ApplicationDetailsView from "@/views/Portal/Applications/Details.vue";
import ApplicationEditView from "@/views/Portal/Applications/Edit.vue";

// Endorsements views
import EndorsementCreateView from "@/views/Portal/Endorsements/Create.vue";

// laoders
import MainLoading from "@/components/Loaders/MainLoading.vue";

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [

    // Applications views
    {
      path: "/application/:uid",
      name: "applicationdetails",
      component: ApplicationDetailsView,
    },
    {
      path: "/application/edit/:uid",
      name: "applicationedit",
      component: ApplicationEditView,
    },

    // Endorsements views
    {
      path: "/application/endorsement/create/:uid",
      name: "endorsementcreate",
      component: EndorsementCreateView,
    },
    {
      // Catch Magic Link Auth redirect
      path: "/auth/magiclink",
      name: "authMagicLink",
      component: MainLoading,
    },

  ],
});

router.beforeEach(async (to) => {
  const authStore = useAuthStore();
  const sessionStore = useSessionStore();

  // check for Token
  if (to.name === "authMagicLink") {
    authStore.$reset();
    sessionStore.$reset();
    sessionStore.getSessionToken(to.query.token, to.query.stytch_token_type);
  }

  // Check user auth data
  if (sessionStore.authToken && authStore.authToken === null) {
    authStore.authIsLoading = true;
    await authStore.checkSessionAuth();
    authStore.authIsLoading = false;
  }

  // Open routes
  var openRoutes = ["login", "authMagicLink", "loginPartner", "payments", "applicationdetails"];
  var waitingRoutes = ["pending", "agencycreate"];

  // check if has referral "partner" and store it
  if (to.path.includes("partner/")) {
    sessionStorage.setItem(
      "referral",
      to.path.split("partner/")[1].split("/")[0]
    );
  }

  // User hasn't login nor click magic link
  if (authStore.authToken === null && !openRoutes.includes(to.name)) {
    // If user does not have referral, redirect to login
    if (sessionStorage.getItem("referral") === null) {
      return { name: "login" };
    }
    // If user has referral, redirect to login with partner
    return {
      name: "loginPartner",
      params: { partner: sessionStorage.getItem("referral") },
    };
  }

  // User has clicked on magic link and is pending
  // or if not yet approved
  if (
    authStore.authToken !== null &&
    !authStore.isApproved &&
    !waitingRoutes.includes(to.name)
  ) {
    return { name: "pending" };
  }

  // user is in pending and is approved
  if (
    authStore.authToken !== null &&
    authStore.isApproved &&
    waitingRoutes.includes(to.name)
  ) {
    return { name: "applicationsall" };
  }

  // Check if path requires admin
  if (to.matched.some((record) => record.meta.requiresAdmin)) {
    if (!authStore.isAdmin) {
      return { name: "home" };
    }
  }
});

export default router;
