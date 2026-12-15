import type { PartialTranslation } from "../../message";
import type { messages as source } from "../en/startup";

export const messages = {
  "startup.failedTitle": "Catnip n’a pas pu démarrer",
  "startup.failedBody":
    "{message}\n\nVos données locales n’ont pas été réinitialisées ni écrasées. Consultez le guide de dépannage pour savoir comment récupérer la situation.",
  "startup.damagedDataBody":
    "Les données d’Catnip sur cet ordinateur sont endommagées, et Catnip ne peut pas les ouvrir. Vos données locales n’ont pas été réinitialisées ni écrasées.\n\nNe supprimez pas le dossier des données d’Catnip. Faites-en une copie avant de réessayer. Si Catnip ne s’ouvre pas après plusieurs essais, il affiche une fenêtre de récupération. Vous pourrez y exporter le diagnostic et envoyer le fichier avec votre rapport.",
  "startup.archiveChangedTitle": "Des fichiers d’Catnip ont été modifiés",
  "startup.archiveChangedBody":
    "Un autre programme a modifié le fichier app.asar d’Catnip. Catnip fonctionne maintenant, mais il ne s’ouvrira plus après sa fermeture.\n\nPour le réparer, réinstallez Catnip. Vos données locales sont conservées.",
  "startup.archiveChangedDownload": "Télécharger Catnip",
  "startup.filesDamagedBody":
    "Certains fichiers d’Catnip sont endommagés ou manquants.\n\nPour le réparer, réinstallez Catnip. Vos données locales sont conservées.",
  "startup.newerDataUpdatingTitle": "Mise à jour d’Catnip",
  "startup.newerDataUpdatingBody":
    "Une version plus récente d’Catnip a enregistré vos données. Catnip installe la dernière version, puis se rouvre.\n\nVos données locales n’ont pas été réinitialisées ni écrasées.",
  "startup.newerDataTitle": "Installez la dernière version d’Catnip",
  "startup.newerDataBody":
    "Une version plus récente d’Catnip a enregistré vos données, et cette version ({version}) ne peut pas les ouvrir. Installez la dernière version pour ouvrir vos données.\n\nVos données locales n’ont pas été réinitialisées ni écrasées.",
  "startup.newerDataDownload": "Télécharger Catnip",
  "startup.newerDataGuide": "Ouvrir le guide",
  "startup.newerDataQuit": "Quitter",
  "startup.newerDataLoopTitle": "La dernière version d’Catnip ne s’est pas ouverte",
  "startup.newerDataLoopBody":
    "Une version plus récente d’Catnip a enregistré vos données, et cette version ({version}) ne peut pas les ouvrir. Catnip {loopVersion} s’est arrêté avant de s’ouvrir plusieurs fois de suite : il n’est donc pas réinstallé.\n\nInstallez une version plus récente que {loopVersion} dès qu’elle est disponible. Pour obtenir de l’aide, ouvrez le guide.\n\nVos données locales n’ont pas été réinitialisées ni écrasées.",
  "startup.newerDataReleases": "Voir les versions",
  "startup.recoveryWindowTitle": "Récupération d’Catnip",
  "startup.recoveryTitle": "Catnip ne s’est pas ouvert",
  "startup.recoveryBody": {
    one: "Catnip {version} s’est arrêté avant de s’ouvrir, {count} fois de suite. Vos données locales n’ont pas été réinitialisées ni écrasées.",
    other:
      "Catnip {version} s’est arrêté avant de s’ouvrir, {count} fois de suite. Vos données locales n’ont pas été réinitialisées ni écrasées.",
  },
  "startup.recoveryHint":
    "Réessayez, ou installez la dernière version qui s’est ouverte. Pour obtenir de l’aide, exportez le diagnostic et envoyez le fichier avec votre rapport.",
  "startup.recoveryHintLatest":
    "Catnip n’a trouvé aucune version antérieure capable d’ouvrir vos données. Réessayez, ou installez la dernière version. Pour obtenir de l’aide, exportez le diagnostic et envoyez le fichier avec votre rapport.",
  "startup.recoveryHintDamagedData":
    "Les données d’Catnip sur cet ordinateur sont endommagées. Une autre version d’Catnip ne peut pas non plus les ouvrir. Ne supprimez pas le dossier des données : ouvrez-le et faites-en une copie. Exportez ensuite le diagnostic et envoyez le fichier avec votre rapport.",
  "startup.recoveryRetry": "Réessayer",
  "startup.recoveryPreviousVersion": "Télécharger la version précédente",
  "startup.recoveryLatestVersion": "Télécharger la dernière version",
  "startup.recoveryExportDiagnostics": "Exporter le diagnostic",
  "startup.recoveryOpenDataFolder": "Ouvrir le dossier des données",
  "startup.recoveryQuit": "Quitter",
  "startup.recoveryDiagnosticsSaved": "Le fichier de diagnostic est enregistré.",
  "startup.recoveryActionFailed": "Catnip n’a pas pu effectuer cette action.",
  "startup.databaseCheckTitle": "Vérification de la base de données",
  "startup.databaseCheckBody":
    "Catnip vérifie vos données avant de s’ouvrir. Avec une base de données volumineuse, cela peut prendre quelques minutes.",
} as const satisfies PartialTranslation<typeof source>;
