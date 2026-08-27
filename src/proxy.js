import { NextResponse } from "next/server";
import { updateSession } from "@/lib/supabase/middleware";

const protectedRoutes = ["/dashboard", "/checkout", "/orders", "/driver", "/manager", "/admin"];
const authRoutes = ["/login", "/signup"];

export async function proxy(request) {
  const { pathname } = request.nextUrl;

  // Create response so we can modify cookies
  let supabaseResponse = NextResponse.next({ request });

  // Refresh the Supabase auth session
  const supabase = updateSession(request, supabaseResponse);
  const { data: { user } } = await supabase.auth.getUser();

  const isProtected = protectedRoutes.some((r) => pathname.startsWith(r));
  const isAuthRoute = authRoutes.some((r) => pathname.startsWith(r));

  // Redirect unauthenticated users away from protected routes
  if (isProtected && !user) {
    const url = request.nextUrl.clone();
    url.pathname = "/login";
    url.searchParams.set("redirect", pathname);
    return NextResponse.redirect(url);
  }

  // Redirect authenticated users away from login/signup
  if (isAuthRoute && user) {
    const url = request.nextUrl.clone();
    url.pathname = "/";
    return NextResponse.redirect(url);
  }

  return supabaseResponse;
}

export const config = {
  matcher: [
    "/((?!api|_next/static|_next/image|favicon.ico|sitemap.xml|robots.txt|.*\\.png$).*)",
  ],
};
