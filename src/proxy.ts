import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

/**
 * Refreshes the Supabase session and sends each visitor to the area their role
 * allows. Server actions must still check the role themselves.
 */
export async function proxy(request: NextRequest) {
  let response = NextResponse.next({ request });
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll: () => request.cookies.getAll(),
        setAll(list, headers) {
          list.forEach(({ name, value }) => request.cookies.set(name, value));
          response = NextResponse.next({ request });
          list.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
          Object.entries(headers).forEach(([k, v]) => response.headers.set(k, v));
        },
      },
    },
  );

  // Verifies the token, and refreshes it when it has expired.
  const { data } = await supabase.auth.getClaims();
  const role = data?.claims.app_metadata?.role;
  const path = request.nextUrl.pathname;

  // A redirect is a new response, so carry over refreshed cookies and cache headers.
  const go = (to: string) => {
    const redirect = NextResponse.redirect(new URL(to, request.url));
    response.cookies.getAll().forEach((c) => redirect.cookies.set(c));
    for (const h of ["cache-control", "expires", "pragma"]) {
      const v = response.headers.get(h);
      if (v) redirect.headers.set(h, v);
    }
    return redirect;
  };

  if (path === "/login") {
    // Only page views: a POST here is the sign-in action itself.
    if (request.method !== "GET") return response;
    if (role === "admin") return go("/admin");
    if (role === "staff") return go("/app");
    return response;
  }
  if (role !== "admin" && role !== "staff") return go("/login");
  if (path.startsWith("/admin") && role !== "admin") return go("/app");
  return response;
}

export const config = { matcher: ["/login", "/admin/:path*", "/app/:path*"] };
