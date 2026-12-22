import { NextResponse, type NextRequest } from "next/server";
import { DEVICE_COOKIE, GATE_COOKIE, GATE_MAX_AGE, decide, deviceCookie, deviceMark, gateEnv, isOwnDevice, isProposalPath } from "@/lib/admin-gate";

const NO_INDEX = "noindex, nofollow, noarchive";

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const env = gateEnv();
  const decision = decide(pathname, request.cookies.get(GATE_COOKIE)?.value, { ...env, dev: process.env.NODE_ENV === "development" });
  const secure = request.nextUrl.protocol === "https:";
  // Using the desk is what makes a device mine: its visits to client pages stop counting.
  const rememberDevice = (res: NextResponse) => {
    const mark = deviceMark(env);
    if (mark && !isOwnDevice(request.cookies.get(DEVICE_COOKIE)?.value, env)) res.cookies.set(deviceCookie(mark, secure));
  };

  switch (decision.kind) {
    case "pass": {
      const res = NextResponse.next();
      if (isProposalPath(pathname)) {
        res.headers.set("X-Robots-Tag", NO_INDEX);
        res.headers.set("Cache-Control", "private, no-store");
        res.headers.set("Referrer-Policy", "no-referrer");
      }
      return res;
    }
    case "enter": {
      const res = NextResponse.redirect(new URL("/keystatic", request.url));
      res.cookies.set(GATE_COOKIE, decision.token, {
        httpOnly: true,
        secure,
        sameSite: "lax",
        path: "/",
        maxAge: GATE_MAX_AGE,
      });
      rememberDevice(res);
      res.headers.set("X-Robots-Tag", NO_INDEX);
      res.headers.set("Cache-Control", "no-store");
      return res;
    }
    case "admin": {
      // Keystatic routes itself in the browser, so every /keystatic/... page is the same static page.
      const res =
        pathname.startsWith("/keystatic/")
          ? NextResponse.rewrite(new URL("/keystatic", request.url))
          : NextResponse.next();
      rememberDevice(res);
      res.headers.set("X-Robots-Tag", NO_INDEX);
      res.headers.set("Cache-Control", "no-store");
      return res;
    }
    case "not-found":
      // Render the site's ordinary 404 page, exactly as for any unknown address.
      return NextResponse.rewrite(new URL("/__gate-not-found__", request.url));
  }
}

export const config = {
  // Every page and API request, but not static assets (files with an extension) or Next internals.
  matcher: ["/((?!_next/|.*\\.[A-Za-z0-9]+$).*)"],
};
