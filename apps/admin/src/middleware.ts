import { NextResponse, type NextRequest } from "next/server";

const ACCESS_TOKEN_COOKIE = "admin_access_token";

export function middleware(request: NextRequest) {
  const isAuthed = Boolean(request.cookies.get(ACCESS_TOKEN_COOKIE)?.value);
  const isLoginPage = request.nextUrl.pathname.startsWith("/login");

  if (!isAuthed && !isLoginPage) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("next", request.nextUrl.pathname);
    return NextResponse.redirect(loginUrl);
  }

  if (isAuthed && isLoginPage) {
    return NextResponse.redirect(new URL("/", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico).*)"],
};
