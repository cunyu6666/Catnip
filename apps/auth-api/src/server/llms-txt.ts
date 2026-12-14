import { ANDROID_APK_AVAILABLE } from "../lib/android-apk";
import {
  OPENBOT_ALTERNATE_DOWNLOAD_LINKS,
  OPENBOT_ANDROID_APK_LINK,
  OPENBOT_DOWNLOAD_LINKS,
  OPENBOT_DOWNLOAD_PAGE_LINKS,
  OPENBOT_LINKS,
} from "../lib/landing-links";
import { PLUGINS_DESCRIPTION, pluginIndexUrl } from "../lib/plugins";
import { OPENBOT_SITE_DESCRIPTION, siteUrlForPage } from "../lib/site-metadata";
import { FEED_CACHE_CONTROL } from "./content-feed";

export function llmsTxt(siteUrl: string): string {
  const absolute = (path: string) => new URL(path, siteUrl).href;
  const lines = [
    "# Catnip",
    "",
    `> ${OPENBOT_SITE_DESCRIPTION}`,
    "",
    "Catnip is a desktop workspace for AI agents. Each agent keeps its own workspace, threads and history. Agents can delegate tasks in a shared channel. Chats, files and workspaces stay on the host computer.",
    "",
    "## Model settings",
    "",
    "Catnip uses the Catui SDK. Set the OpenAI-compatible base URL, API key and model in the server settings. All agents on that host share the connection and model.",
    "",
    "## Download",
    "",
    `System requirements and install steps: [macOS](${absolute(OPENBOT_DOWNLOAD_PAGE_LINKS.macos)}), [Windows](${absolute(OPENBOT_DOWNLOAD_PAGE_LINKS.windows)}), [Linux](${absolute(OPENBOT_DOWNLOAD_PAGE_LINKS.linux)}), [iPhone](${absolute(OPENBOT_DOWNLOAD_PAGE_LINKS.ios)}), [Android](${absolute(OPENBOT_DOWNLOAD_PAGE_LINKS.android)}).`,
    "",
    `- [macOS](${absolute(OPENBOT_DOWNLOAD_LINKS.macos)}): macOS 13 or later, Apple silicon`,
    `- [macOS for Intel](${absolute(OPENBOT_ALTERNATE_DOWNLOAD_LINKS.macos)}): macOS 13 or later, Intel`,
    `- [Windows](${absolute(OPENBOT_DOWNLOAD_LINKS.windows)}): Windows 10 or later, x64`,
    `- [Linux](${absolute(OPENBOT_DOWNLOAD_LINKS.linux)}): x64 AppImage`,
    `- [Linux for arm64](${absolute(OPENBOT_ALTERNATE_DOWNLOAD_LINKS.linux)}): arm64 AppImage`,
    ...(ANDROID_APK_AVAILABLE
      ? [
          `- [Android APK](${absolute(OPENBOT_ANDROID_APK_LINK)}): Android 7.0 or later, for a phone with no Google Play`,
        ]
      : []),
    `- [Source code](${OPENBOT_LINKS.repository}): PolyForm Noncommercial 1.0.0`,
    "",
  ];

  lines.push(
    "## Optional",
    "",
    `- [Marketplace apps](${pluginIndexUrl(siteUrl)}): ${PLUGINS_DESCRIPTION}`,
    `- [Releases](${OPENBOT_LINKS.releases})`,
    "",
  );
  return lines.join("\n");
}

export function llmsTxtResponse(request: Request): Response {
  return new Response(llmsTxt(siteUrlForPage(new URL(request.url))), {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": FEED_CACHE_CONTROL,
      "X-Content-Type-Options": "nosniff",
    },
  });
}
