import { markLinks } from "./links.js";

/** @type {import("astro").MiddlewareHandler} */
export const onRequest = async ({ site }, next) => {
  const response = await next();
  if (!response.headers.get("content-type")?.includes("text/html")) {
    return response;
  }

  const headers = new Headers(response.headers);
  headers.delete("content-length");
  return new Response(markLinks(await response.text(), site?.hostname), {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
};
