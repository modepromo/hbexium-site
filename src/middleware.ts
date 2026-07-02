import { canAccessAdmin } from "@/lib/rbac";
import { getToken } from "next-auth/jwt";
import { NextResponse, type NextRequest } from "next/server";

type UserRole = "SUPER_ADMIN" | "ADMIN" | "STAFF" | "CLIENT";

const authFreePaths = [
  "/login",
  "/signup",
  "/forgot-password",
  "/api/auth",
  "/api/register",
  "/api/health",
  "/api/ready",
];

function isPublicPath(pathname: string) {
  return authFreePaths.some(
    (path) => pathname === path || pathname.startsWith(path + "/")
  );
}

export async function middleware(req: NextRequest) {
  const pathname = req.nextUrl.pathname;

  if (isPublicPath(pathname)) {
    return NextResponse.next();
  }

  const token = await getToken({
    req,
    secret: process.env.NEXTAUTH_SECRET ?? process.env.AUTH_SECRET,
  });

  const userId = token?.id ?? token?.sub;
  const userRole = token?.role as UserRole | undefined;

  if (!userId) {
    const signInUrl = new URL("/login", req.url);
    signInUrl.searchParams.set("callbackUrl", req.nextUrl.pathname);
    return NextResponse.redirect(signInUrl);
  }

  if (pathname.startsWith("/admin") && !canAccessAdmin(userRole)) {
    return new NextResponse("Accès refusé", { status: 403 });
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/client/:path*", "/admin/:path*"],
};