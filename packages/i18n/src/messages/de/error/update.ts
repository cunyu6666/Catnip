import type { PartialTranslation } from "../../../message";
import type { messages as source } from "../../en/error/update";

export const messages = {
  "error.update.unsupported": "Aktualisierungen sind in installierten Desktop-Versionen verfügbar.",
  "error.update.notReady": "Es ist keine Aktualisierung zur Installation bereit.",
  "error.update.restartFailed": "Catnip konnte zur Installation der Aktualisierung nicht neu starten.",
  "error.update.downloadStalled": "Der Download der Aktualisierung reagiert nicht mehr. Versuche es erneut.",
  "error.update.downloadStopped":
    "Der Download der Aktualisierung wurde unterbrochen. Prüfe die Internetverbindung und versuche es dann erneut.",
  "error.update.installFailed":
    "Die Aktualisierung konnte nicht installiert werden. Beende und öffne Catnip erneut und versuche es noch einmal.",
  "error.update.notInstalled":
    "Beim letzten Neustart wurde die Aktualisierung nicht installiert. Starte neu, um es noch einmal zu versuchen.",
  "error.update.notInstalledAgain":
    "Die Aktualisierung wurde wieder nicht installiert. Starte neu, um die Downloadseite zu öffnen, und installiere Catnip von dort.",
  "error.update.needsAdministrator":
    "Catnip konnte die Aktualisierung nicht selbst installieren, weil macOS ein Administratorpasswort verlangt, um Catnip zu ersetzen. Klicke auf diesem Computer auf „Neu starten“ und gib dann das Passwort ein.",
  "error.update.downloadFailed": "Die Aktualisierung konnte nicht heruntergeladen werden. Versuche es erneut.",
  "error.update.signatureNotConfirmed":
    "Catnip konnte die Aktualisierung nicht prüfen. Versuche es erneut. Wenn der Fehler bleibt, lade Catnip von github.com/cunyu6666/Catnip/releases herunter.",
  "error.update.checkFailed": "Es konnte nicht nach Aktualisierungen gesucht werden. Versuche es erneut.",
  "error.update.checkStalled": "Die Suche nach Aktualisierungen reagiert nicht mehr. Versuche es erneut.",
  "error.update.checkOffline":
    "Der Aktualisierungsdienst konnte nicht erreicht werden. Prüfe deine Internetverbindung und versuche es erneut.",
  "error.update.checkUnavailable":
    "Der Aktualisierungsdienst hat nicht geantwortet. Catnip versucht es in einigen Minuten automatisch erneut.",
  "error.update.checkNoRelease":
    "Für diese Plattform wurde keine veröffentlichte Aktualisierung gefunden. Catnip versucht es in einigen Minuten automatisch erneut.",
  "error.update.managedByNix": "Nix installiert Aktualisierungen für diese Kopie von Catnip. Aktualisiere sie mit Nix.",
  "error.update.managedByHost":
    "Aktualisierungen auf diesem Mac werden vom Host installiert. Die Aktualisierung bleibt bereit, bis die Host-Wartung ausgeführt wird.",
  "error.update.siblingSession":
    "Eine andere Catnip-Sitzung läuft noch aus dieser Anwendung. Stoppe Catnip zuerst in allen anderen macOS-Benutzerkonten und installiere die Aktualisierung erneut.",
  "error.update.siblingSessionSameAccount":
    "Ein anderer Catnip-Prozess läuft noch in diesem Benutzerkonto. Beende ihn und installiere die Aktualisierung erneut.",
  "error.update.siblingCheckFailed":
    "Andere Catnip-Sitzungen konnten nicht überprüft werden. Versuche es vor der Installation erneut.",
  "error.update.readOnlyLocation":
    "Catnip kann von diesem Ort aus keine Aktualisierungen installieren. Beende Catnip. Ziehe Catnip im Finder in den Ordner „Programme“ (wenn es schon dort ist, ziehe es heraus und wieder hinein). Öffne Catnip dann und installiere die Aktualisierung erneut.",
  "error.update.appImageMissing":
    "Catnip kann das Update nicht installieren, weil seine AppImage-Datei verschoben, umbenannt oder ersetzt wurde. Beende Catnip und öffne die AppImage-Datei dann erneut.",
  "error.update.appImageReadOnly":
    "Catnip kann im Ordner seiner AppImage-Datei keine Updates installieren. Beende Catnip, verschiebe die AppImage-Datei in einen Ordner in deinem Home-Ordner, öffne sie dann und installiere das Update erneut.",
  "error.update.remoteDisabled": "Aktualisierungen durch Serveradministratoren sind auf diesem Computer deaktiviert.",
  "error.update.restartStarted": "Catnip startet bereits zur Installation der Aktualisierung neu.",
  "error.update.alreadyRestarting": "Catnip startet bereits neu.",
} as const satisfies PartialTranslation<typeof source>;
