import { setupConvexAuthServer } from "@convex-dev/auth/ssr";
import { api } from "@/convex/_generated/api";

// Sign-up is closed unless NEXT_PUBLIC_ALLOW_SIGNUP is set to "true".
const allowSignUp = process.env.NEXT_PUBLIC_ALLOW_SIGNUP === "true";

export const auth = setupConvexAuthServer({
  convexUrl: process.env.NEXT_PUBLIC_CONVEX_URL!,
  refreshSession: api.auth.refreshSession,
  signOut: api.auth.signOut,
  signIn: [
    api.auth.signInWithUsernamePassword,
    ...(allowSignUp ? [api.auth.signUpWithUsernamePassword] : []),
  ],
  cookieOptions: { secure: process.env.NODE_ENV === "production" },
});