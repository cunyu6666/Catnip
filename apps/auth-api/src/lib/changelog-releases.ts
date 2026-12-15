import { isCatnipMobileRelease } from "@openbot/contracts/mobile-features";
import { isCatnipDesktopRelease } from "@openbot/contracts/release-version";
import changelogSource from "../../../../CHANGELOG.md?raw";
import { type ChangelogPlatform, type ChangelogRelease, parseChangelog } from "./changelog";
import { MOBILE_CHANGELOG_RELEASES } from "./mobile-changelog-releases";

export const CHANGELOG_RELEASES: Readonly<Record<ChangelogPlatform, readonly ChangelogRelease[]>> = {
  desktop: parseChangelog(changelogSource).filter(isCatnipDesktopRelease),
  mobile: MOBILE_CHANGELOG_RELEASES.filter(isCatnipMobileRelease),
};

export const CHANGELOG_UPDATED_AT = CHANGELOG_RELEASES.desktop.find((release) => release.date)?.date ?? "";
