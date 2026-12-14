import type { FooterColumnId, FooterTextId } from "./site-text";

export const EXTERNAL_LINK_REL = "noopener noreferrer";

export const OPENBOT_DOWNLOAD_LINKS = {
  macos: "/download/macos/latest",
  windows: "/download/windows/latest",
  linux: "/download/linux/latest",
} as const;

export const OPENBOT_ALTERNATE_DOWNLOAD_LINKS = {
  macos: "/download/macos/latest?arch=x64",
  linux: "/download/linux/latest?arch=arm64",
} as const;

export const OPENBOT_ANDROID_APK_LINK = "/download/android/latest";

export const OPENBOT_DOWNLOAD_PAGE_LINKS = {
  hub: "/download",
  macos: "/download/macos",
  windows: "/download/windows",
  linux: "/download/linux",
  ios: "/download/ios",
  android: "/download/android",
} as const;

export const OPENBOT_LINKS = {
  contact: "/contact",
  download: "#download",
  news: "/news",
  guides: "/guides",
  marketplace: "/marketplace",
  changelog: "/changelog",
  releases: "https://github.com/cunyu6666/Catnip/releases",
  repository: "https://github.com/cunyu6666/Catnip",
  license: "https://github.com/cunyu6666/Catnip/blob/main/LICENSE",
  privacy: "https://github.com/cunyu6666/Catnip/blob/main/PRIVACY.md",
  documentation: "https://github.com/cunyu6666/Catnip#readme",
  troubleshooting: "https://github.com/cunyu6666/Catnip/blob/main/docs/TROUBLESHOOTING.md",
  selfHostedServer: "https://github.com/cunyu6666/Catnip/blob/main/docs/self-hosted-server.md",
  dockerDocumentation: "https://github.com/cunyu6666/Catnip/blob/main/docs/docker.md",
  dockerInstallUbuntu: "https://docs.docker.com/engine/install/ubuntu/",
  architecture: "https://github.com/cunyu6666/Catnip/blob/main/docs/ARCHITECTURE.md",
  contributing: "https://github.com/cunyu6666/Catnip/blob/main/CONTRIBUTING.md",
  codex: "https://learn.chatgpt.com/docs/app-server",
  claude: "https://code.claude.com/docs/en/overview",
  anthropicAgents: "https://www.anthropic.com/engineering/building-effective-agents",
} as const;

type FooterLabel = string | { readonly text: FooterTextId };

export type FooterLink =
  | { readonly label: FooterLabel; readonly external: true; readonly href: string }
  | {
      readonly label: FooterLabel;
      readonly external: false;
      readonly to:
        | "/"
        | "/download"
        | "/news"
        | "/guides"
        | "/marketplace"
        | "/changelog"
        | "/compare"
        | "/providers"
        | "/teams"
        | "/pricing"
        | "/brand"
        | "/contact"
        | "/privacy-policy"
        | "/terms"
        | "/commercial-license"
        | "/dpa"
        | "/cla";
      readonly hash?: string;
    }
  | {
      readonly label: FooterLabel;
      readonly external: false;
      readonly to: "/compare/$slug" | "/providers/$slug";
      readonly slug: string;
    };

export interface FooterColumn {
  readonly id: FooterColumnId;
  readonly links: readonly FooterLink[];
}

export const FOOTER_COLUMNS: readonly FooterColumn[] = [
  {
    id: "product",
    links: [
      { label: { text: "download" }, external: false, to: "/download" },
      { label: { text: "marketplace" }, external: false, to: "/marketplace" },
      { label: { text: "contact" }, external: false, to: "/contact" },
      { label: { text: "brand" }, external: false, to: "/brand" },
      { label: { text: "sourceCode" }, external: true, href: OPENBOT_LINKS.repository },
      { label: { text: "license" }, external: true, href: OPENBOT_LINKS.license },
      { label: { text: "privacy" }, external: false, to: "/privacy-policy" },
      { label: { text: "terms" }, external: false, to: "/terms" },
      { label: { text: "commercialLicense" }, external: false, to: "/commercial-license" },
      { label: "DPA", external: false, to: "/dpa" },
      { label: "CLA", external: false, to: "/cla" },
    ],
  },
  {
    id: "resources",
    links: [
      { label: { text: "documentation" }, external: true, href: OPENBOT_LINKS.documentation },
      { label: { text: "troubleshooting" }, external: true, href: OPENBOT_LINKS.troubleshooting },
      { label: { text: "selfHosted" }, external: true, href: OPENBOT_LINKS.selfHostedServer },
      { label: { text: "architecture" }, external: true, href: OPENBOT_LINKS.architecture },
      { label: { text: "contributing" }, external: true, href: OPENBOT_LINKS.contributing },
      { label: "Codex", external: true, href: OPENBOT_LINKS.codex },
      { label: "Claude Code", external: true, href: OPENBOT_LINKS.claude },
    ],
  },
];
