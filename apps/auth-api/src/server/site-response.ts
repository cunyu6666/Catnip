import { ARCHIVED_COLLECTIONS } from "../lib/content";
import { OPENBOT_LINKS } from "../lib/landing-links";
import { permanentTrailingSlashRedirect } from "./canonical-redirect";
import { sharedPageCache } from "./page-cache";
import { pageMarkdownResponse } from "./page-markdown";

export async function siteResponse(
  request: Request,
  render: (request: Request) => Response | Promise<Response>,
  version: string | undefined,
  context?: Pick<ExecutionContext, "waitUntil">,
) {
  if (request.method === "GET" || request.method === "HEAD") {
    const { pathname } = new URL(request.url);
    const archive = ARCHIVED_COLLECTIONS.find(
      ({ indexRoute }) => pathname === indexRoute || pathname.startsWith(`${indexRoute}/`),
    );
    if (archive) {
      if (pathname.endsWith("/rss.xml")) return Response.redirect(`${OPENBOT_LINKS.releases}.atom`);
      return Response.redirect(archive.id === "news" ? OPENBOT_LINKS.releases : OPENBOT_LINKS.documentation);
    }
  }
  const markdown = await pageMarkdownResponse(request, render);
  if (markdown) return markdown;
  const page = sharedPageCache(request, version, context);
  const cached = await page?.cached();
  if (cached) return cached;
  const response = permanentTrailingSlashRedirect(request, await render(page?.render ?? request));
  page?.remember(response);
  return response;
}
