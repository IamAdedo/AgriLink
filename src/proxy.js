import { NextResponse } from "next/server";
import { updateSession } from "@/lib/supabase/middleware";

const protectedRoutes = ["/dashboard", "/checkout", "/orders", "/driver", "/manager", "/admin"];
const authRoutes = ["/login", "/signup"];

export async function proxy(request) {
  try {
    const { pathname } = request.nextUrl;
    let supabaseResponse = NextResponse.next({ request });

    const supabase = updateSession(request, supabaseResponse);
    const { data: { user } } = await supabase.auth.getUser();

    const isProtected = protectedRoutes.some((r) => pathname.startsWith(r));
    const isAuthRoute = authRoutes.some((r) => pathname.startsWith(r));

    if (isProtected && !user) {
      const url = request.nextUrl.clone();
      url.pathname = "/login";
      url.searchParams.set("redirect", pathname);
      return NextResponse.redirect(url);
    }

    if (isAuthRoute && user) {
      const url = request.nextUrl.clone();
      url.pathname = "/";
      return NextResponse.redirect(url);
    }

    return supabaseResponse;
  } catch (err) {
    // If Supabase is unreachable, let the request through without auth
    // The client-side AppProvider will handle the unauthenticated state
    return NextResponse.next({ request });
  }
}

export const config = {
  matcher: [
    "/((?!api|_next/static|_next/image|favicon.ico|sitemap.xml|robots.txt|.*\\.png$).*)",
  ],
};
