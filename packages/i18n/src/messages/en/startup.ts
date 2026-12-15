import { defineMessages } from "../../message";

export const messages = defineMessages("startup", {
  "startup.failedTitle": "Catnip couldn’t start",
  "startup.failedBody":
    "{message}\n\nYour local data was not reset or overwritten. See the troubleshooting guide for recovery steps.",
  "startup.damagedDataBody":
    "The Catnip data on this computer is damaged, and Catnip cannot open it. Your local data was not reset or overwritten.\n\nDo not delete the Catnip data folder. Make a copy of it before you try again. If Catnip does not open after several tries, it shows a recovery window. There you can export the diagnostics and send the file with your report.",
  "startup.archiveChangedTitle": "Catnip files were changed",
  "startup.archiveChangedBody":
    "Another program changed the Catnip file app.asar. Catnip runs now, but it will not open after you quit it.\n\nTo repair Catnip, install it again. Your local data stays.",
  "startup.archiveChangedDownload": "Download Catnip",
  "startup.filesDamagedBody":
    "Some Catnip files are damaged or missing.\n\nTo repair Catnip, install it again. Your local data stays.",
  "startup.newerDataUpdatingTitle": "Updating Catnip",
  "startup.newerDataUpdatingBody":
    "A newer version of Catnip saved your data. Catnip installs the latest version and then opens again.\n\nYour local data was not reset or overwritten.",
  "startup.newerDataTitle": "Install the latest Catnip",
  "startup.newerDataBody":
    "A newer version of Catnip saved your data, and this version ({version}) cannot open it. Install the latest version to open your data.\n\nYour local data was not reset or overwritten.",
  "startup.newerDataDownload": "Download Catnip",
  "startup.newerDataGuide": "Open guide",
  "startup.newerDataQuit": "Quit",
  "startup.newerDataLoopTitle": "The latest Catnip did not open",
  "startup.newerDataLoopBody":
    "A newer version of Catnip saved your data, and this version ({version}) cannot open it. Catnip {loopVersion} stopped before it opened several times in a row, so it is not installed again.\n\nInstall a version newer than {loopVersion} when one is available. To get help, open the guide.\n\nYour local data was not reset or overwritten.",
  "startup.newerDataReleases": "Show releases",
  "startup.recoveryWindowTitle": "Catnip recovery",
  "startup.recoveryTitle": "Catnip did not open",
  "startup.recoveryBody": {
    one: "Catnip {version} stopped before it opened, {count} time in a row. Your local data was not reset or overwritten.",
    other:
      "Catnip {version} stopped before it opened, {count} times in a row. Your local data was not reset or overwritten.",
  },
  "startup.recoveryHint":
    "Try again, or install the last version that opened. To get help, export the diagnostics and send the file with your report.",
  "startup.recoveryHintLatest":
    "Catnip found no earlier version that can open your data. Try again, or install the latest version. To get help, export the diagnostics and send the file with your report.",
  "startup.recoveryHintDamagedData":
    "The Catnip data on this computer is damaged. Another version of Catnip cannot open it. Do not delete the data folder: open it and make a copy. Then export the diagnostics and send the file with your report.",
  "startup.recoveryRetry": "Try again",
  "startup.recoveryPreviousVersion": "Download previous version",
  "startup.recoveryLatestVersion": "Download latest version",
  "startup.recoveryExportDiagnostics": "Export diagnostics",
  "startup.recoveryOpenDataFolder": "Open data folder",
  "startup.recoveryQuit": "Quit",
  "startup.recoveryDiagnosticsSaved": "The diagnostics file is saved.",
  "startup.recoveryActionFailed": "Catnip could not do this action.",
  "startup.databaseCheckTitle": "Checking the database",
  "startup.databaseCheckBody":
    "Catnip checks your data before it opens. With a large database, this can take a few minutes.",
});
