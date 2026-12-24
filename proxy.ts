import { NextResponse, type NextRequest } from "next/server";
import { createServerClient } from "@supabase/ssr";

const PROTECTED = ["/admin", "/portal", "/partner"];

/**
 * Keeps the Supabase session fresh on every request and sends signed-out visitors to sign-in.
 * With no Supabase keys (the live prototype) it does nothing.
 */
export async function proxy(request: NextRequest) {
  // ?ref=CODE on any public page goes through the referral link, then back to the same page.
  const ref = request.nextUrl.searchParams.get("ref");
  if (ref && !request.nextUrl.pathname.startsWith("/r/")) {
    const back = request.nextUrl.clone();
    back.searchParams.delete("ref");
    const to = request.nextUrl.clone();
    to.pathname = `/r/${encodeURIComponent(ref)}`;
    to.search = `?to=${encodeURIComponent(back.pathname + back.search)}`;
    return NextResponse.redirect(to);
  }

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) return NextResponse.next();

  let response = NextResponse.next({ request });
  const supabase = createServerClient(url, key, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll: (list) => {
        list.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        list.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
      },
    },
  });
  const { data: { user } } = await supabase.auth.getUser();

  const path = request.nextUrl.pathname;
  if (!user && PROTECTED.some((p) => path === p || path.startsWith(p + "/"))) {
    const to = request.nextUrl.clone();
    to.pathname = "/sign-in";
    to.search = `?next=${encodeURIComponent(path + request.nextUrl.search)}`;
    return NextResponse.redirect(to);
  }
  return response;
}

export const config = {
  // Everything except static files, images and the health check.
  matcher: ["/((?!_next/static|_next/image|favicon|img/|fonts/|api/health|.*\\.(?:svg|png|jpg|jpeg|webp|ico|woff2?)$).*)"],
};
