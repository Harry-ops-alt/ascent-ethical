import { SignInView } from "./sign-in-view";
import { hasSupabase } from "@/lib/supabase/env";

export const metadata = { title: "Sign in · Ascent Ethical" };

export default function SignIn() {
  return <SignInView live={hasSupabase} />;
}
