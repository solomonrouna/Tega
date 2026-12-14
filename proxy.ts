import { convexAuthNextjsProxy, nextjsProxyRedirect } from "@/lib/convexAuth";

export default convexAuthNextjsProxy(async (request, { isAuthenticated }) => {
  const path = request.nextUrl.pathname;
  const authed = await isAuthenticated();

  if (path.startsWith("/admin") && !authed) {
    return nextjsProxyRedirect(request, "/login");
  }
  if (path === "/login" && authed) {
    return nextjsProxyRedirect(request, "/admin");
  }
});

export const config = {
  matcher: ["/((?!auth(?:/|$)|_next/static|_next/image|favicon.ico).*)"],
};