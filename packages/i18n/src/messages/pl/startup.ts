import type { PartialTranslation } from "../../message";
import type { messages as source } from "../en/startup";

export const messages = {
  "startup.failedTitle": "Nie udało się uruchomić Catnip",
  "startup.failedBody":
    "{message}\n\nTwoje lokalne dane nie zostały zresetowane ani nadpisane. Kroki przywracania znajdziesz w przewodniku rozwiązywania problemów.",
  "startup.damagedDataBody":
    "Dane Catnip na tym komputerze są uszkodzone i Catnip nie może ich otworzyć. Twoje lokalne dane nie zostały zresetowane ani nadpisane.\n\nNie usuwaj folderu danych Catnip. Zrób jego kopię, zanim spróbujesz ponownie. Jeśli Catnip nie otworzy się po kilku próbach, pokaże okno odzyskiwania. Tam możesz wyeksportować diagnostykę i wysłać plik ze zgłoszeniem.",
  "startup.archiveChangedTitle": "Pliki Catnip zostały zmienione",
  "startup.archiveChangedBody":
    "Inny program zmienił plik app.asar Catnip. Catnip działa teraz, ale nie uruchomi się po zamknięciu.\n\nAby naprawić Catnip, zainstaluj go ponownie. Twoje lokalne dane zostaną zachowane.",
  "startup.archiveChangedDownload": "Pobierz Catnip",
  "startup.filesDamagedBody":
    "Niektóre pliki Catnip są uszkodzone lub ich brakuje.\n\nAby naprawić Catnip, zainstaluj go ponownie. Twoje lokalne dane zostaną zachowane.",
  "startup.newerDataUpdatingTitle": "Aktualizowanie Catnip",
  "startup.newerDataUpdatingBody":
    "Nowsza wersja Catnip zapisała Twoje dane. Catnip instaluje najnowszą wersję, a potem uruchomi się ponownie.\n\nTwoje lokalne dane nie zostały zresetowane ani nadpisane.",
  "startup.newerDataTitle": "Zainstaluj najnowszy Catnip",
  "startup.newerDataBody":
    "Nowsza wersja Catnip zapisała Twoje dane, a ta wersja ({version}) nie może ich otworzyć. Zainstaluj najnowszą wersję, aby otworzyć swoje dane.\n\nTwoje lokalne dane nie zostały zresetowane ani nadpisane.",
  "startup.newerDataDownload": "Pobierz Catnip",
  "startup.newerDataGuide": "Otwórz przewodnik",
  "startup.newerDataQuit": "Zakończ",
  "startup.newerDataLoopTitle": "Najnowszy Catnip się nie otworzył",
  "startup.newerDataLoopBody":
    "Nowsza wersja Catnip zapisała Twoje dane, a ta wersja ({version}) nie może ich otworzyć. Catnip {loopVersion} kilka razy z rzędu zatrzymał się przed otwarciem, więc nie zostanie zainstalowany ponownie.\n\nZainstaluj wersję nowszą niż {loopVersion}, gdy będzie dostępna. Aby uzyskać pomoc, otwórz przewodnik.\n\nTwoje lokalne dane nie zostały zresetowane ani nadpisane.",
  "startup.newerDataReleases": "Pokaż wydania",
  "startup.recoveryWindowTitle": "Odzyskiwanie Catnip",
  "startup.recoveryTitle": "Catnip się nie otworzył",
  "startup.recoveryBody": {
    one: "Catnip {version} zatrzymał się przed otwarciem {count} raz z rzędu. Twoje lokalne dane nie zostały zresetowane ani nadpisane.",
    few: "Catnip {version} zatrzymał się przed otwarciem {count} razy z rzędu. Twoje lokalne dane nie zostały zresetowane ani nadpisane.",
    many: "Catnip {version} zatrzymał się przed otwarciem {count} razy z rzędu. Twoje lokalne dane nie zostały zresetowane ani nadpisane.",
    other:
      "Catnip {version} zatrzymał się przed otwarciem {count} razy z rzędu. Twoje lokalne dane nie zostały zresetowane ani nadpisane.",
  },
  "startup.recoveryHint":
    "Spróbuj ponownie albo zainstaluj ostatnią wersję, która się otwierała. Aby uzyskać pomoc, wyeksportuj diagnostykę i wyślij plik ze zgłoszeniem.",
  "startup.recoveryHintLatest":
    "Catnip nie znalazł wcześniejszej wersji, która może otworzyć Twoje dane. Spróbuj ponownie albo zainstaluj najnowszą wersję. Aby uzyskać pomoc, wyeksportuj diagnostykę i wyślij plik ze zgłoszeniem.",
  "startup.recoveryHintDamagedData":
    "Dane Catnip na tym komputerze są uszkodzone. Inna wersja Catnip też ich nie otworzy. Nie usuwaj folderu danych: otwórz go i zrób kopię. Potem wyeksportuj diagnostykę i wyślij plik ze zgłoszeniem.",
  "startup.recoveryRetry": "Spróbuj ponownie",
  "startup.recoveryPreviousVersion": "Pobierz poprzednią wersję",
  "startup.recoveryLatestVersion": "Pobierz najnowszą wersję",
  "startup.recoveryExportDiagnostics": "Eksportuj diagnostykę",
  "startup.recoveryOpenDataFolder": "Otwórz folder danych",
  "startup.recoveryQuit": "Zakończ",
  "startup.recoveryDiagnosticsSaved": "Plik diagnostyki został zapisany.",
  "startup.recoveryActionFailed": "Catnip nie mógł wykonać tej czynności.",
  "startup.databaseCheckTitle": "Sprawdzanie bazy danych",
  "startup.databaseCheckBody":
    "Catnip sprawdza Twoje dane przed otwarciem. Przy dużej bazie danych może to potrwać kilka minut.",
} as const satisfies PartialTranslation<typeof source>;
