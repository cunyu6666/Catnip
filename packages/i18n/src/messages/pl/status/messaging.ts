import type { PartialTranslation } from "../../../message";
import type { messages as source } from "../../en/status/messaging";

export const messages = {
  "status.messaging.working": "Pracuję nad tym…",
  "status.messaging.queued": "Oczekiwanie na zakończenie wcześniejszego żądania. Odpowiedź pojawi się tutaj.",
  "status.messaging.busy": "Czeka zbyt wiele żądań. Spróbuj ponownie później.",
  "status.messaging.requestRefused":
    "Wiadomość od {name} nie dotarła do agenta, bo czekało zbyt wiele żądań. Wyślij ją ponownie, gdy agent będzie wolny.",
  "status.messaging.failed": "Catnip nie mógł dokończyć tego żądania. Szczegóły są na hoście Catnip.",
  "status.messaging.stalled":
    "Agent przez długi czas nie robił postępów, więc Catnip zakończył to żądanie. Wyślij wiadomość ponownie.",
  "status.messaging.noAnswer": "Catnip zakończył pracę bez odpowiedzi tekstowej.",
  "status.messaging.noAgent": "Żaden agent nie może tu jeszcze odpowiadać. Dodaj Slack Orchestrator w Catnip.",
  "status.messaging.delegated": "Członek zespołu nad tym pracuje. Odpowiedź pojawi się tutaj.",
  "status.messaging.delegatedBehindOtherWork":
    "Członek zespołu zajmie się tym po zakończeniu bieżącej pracy. Odpowiedź pojawi się tutaj.",
  "status.messaging.delegatedTo": "Członek zespołu {agent} nad tym pracuje. Odpowiedź pojawi się tutaj.",
  "status.messaging.delegatedToBusy":
    "Członek zespołu {agent} zajmie się tym po zakończeniu bieżącej pracy. Odpowiedź pojawi się tutaj.",
  "status.messaging.stopped": "Zatrzymano.",
  "status.messaging.stop": "Zatrzymaj",
  "status.messaging.approvalTitle": "Catnip prosi o zatwierdzenie, aby kontynuować.",
  "status.messaging.approvalTitleTeammate": "Członek zespołu {agent} prosi o zatwierdzenie, aby kontynuować.",
  "status.messaging.approvalCommand": "Uruchomienie polecenia",
  "status.messaging.approvalFileChange": "Zmiana plików",
  "status.messaging.approvalPermissions": "Dodatkowe uprawnienia",
  "status.messaging.approve": "Zatwierdź",
  "status.messaging.deny": "Odrzuć",
  "status.messaging.approvedBy": "Zatwierdzone przez: {user}.",
  "status.messaging.deniedBy": "Odrzucone przez: {user}.",
  "status.messaging.answeredOnHost": "Odpowiedziano na hoście Catnip.",
  "status.messaging.requestInactive": "To żądanie nie jest już aktywne.",
  "status.messaging.onlyRequester": "Tylko {user} może to zrobić. Może też odpowiedzieć host Catnip.",
  "status.messaging.hostOnly": "Na to żądanie może odpowiedzieć tylko host Catnip.",
  "status.messaging.filesSkipped": "Niektóre pliki nie zostały wysłane: {names}.",
  "status.messaging.orchestratorName": "Slack Orchestrator",
  "status.messaging.orchestratorTitle": "Odpowiada w Slacku i pyta zespół",
  "status.messaging.discordNoAgent": "Żaden agent nie może tu jeszcze odpowiadać. Dodaj Discord Orchestrator w Catnip.",
  "status.messaging.discordOrchestratorName": "Discord Orchestrator",
  "status.messaging.discordOrchestratorTitle": "Odpowiada na Discordzie i pyta zespół",
  "status.messaging.integrationsSection": "Integracje",
  "status.messaging.signInReceived": "Catnip otrzymał instalację Slack. Możesz zamknąć tę kartę.",
  "status.messaging.signInUnknown": "Catnip nie rozpoczął tej instalacji Slack. Rozpocznij ją ponownie w Catnip.",
  "status.messaging.telegramNoAgent":
    "Żaden agent nie może tu jeszcze odpowiadać. W Catnip otwórz Marketplace > Aplikacje > Telegram i kliknij Dodaj agenta.",
  "status.messaging.telegramLinked":
    "Catnip jest połączony z tym czatem. Oznacz {bot} lub odpowiedz na wiadomość Catnip, aby zapytać agentów.",
  "status.messaging.telegramNotLinked":
    "Catnip nie jest połączony z tym czatem. Aby go połączyć, otwórz aplikację Catnip, przejdź do Marketplace → Aplikacje → Telegram i wybierz „Dodaj do grupy” lub „Otwórz czat prywatny”.",
  "status.messaging.telegramLinkTaken":
    "Inne konto Catnip jest połączone z tym czatem. Aby połączyć go z Twoim Catnip, najpierw odłącz go na tamtym koncie: Marketplace → Aplikacje → Telegram → „Odłącz”.",
  "status.messaging.telegramLinkLimit":
    "Ten serwer Catnip ma maksymalną liczbę czatów Telegram. Aby połączyć ten czat, odłącz inny czat w Catnip: Marketplace → Aplikacje → Telegram.",
  "status.messaging.telegramLinkExpired":
    "Ten link wygasł lub został już użyty. W Catnip przejdź do Marketplace → Aplikacje → Telegram i ponownie wybierz „Otwórz czat prywatny” lub „Dodaj do grupy”.",
  "status.messaging.telegramLinkFailed":
    "Catnip nie mógł połączyć tego czatu. Poczekaj kilka minut. Następnie w Catnip przejdź do Marketplace → Aplikacje → Telegram i ponownie wybierz „Dodaj do grupy” lub „Otwórz czat prywatny”.",
  "status.messaging.telegramLinkRefusedGroup":
    "Catnip nie mógł połączyć tej grupy. Możliwe przyczyny: link wygasł, serwer Catnip ma maksymalną liczbę czatów albo inne konto Catnip jest połączone z tą grupą. W Catnip przejdź do Marketplace → Aplikacje → Telegram i ponownie wybierz „Dodaj do grupy”.",
  "status.messaging.telegramOrchestratorName": "Telegram Orchestrator",
  "status.messaging.telegramOrchestratorTitle": "Odpowiada w Telegramie i pyta zespół",
  "status.messaging.whatsappNoAgent":
    "Żaden agent nie może tu jeszcze odpowiadać. Dodaj WhatsApp Orchestrator w Catnip.",
  "status.messaging.whatsappApprovalMenu": "Odpowiedz 1, aby zatwierdzić, lub 2, aby odrzucić.",
  "status.messaging.whatsappStopMenu": "Odpowiedz „stop”, aby zatrzymać.",
  "status.messaging.whatsappPairingCode":
    "Ten numer odpowiada tylko osobom, którym pozwolił właściciel. Przekaż właścicielowi ten kod: {code}",
  "status.messaging.whatsappPairingApproved": "Możesz teraz wysyłać prośby na ten numer.",
  "status.messaging.whatsappOwnChat": "Wiadomość do siebie",
  "status.messaging.whatsappWelcomeOwn":
    "👋 *Catnip jest połączony*\n\nNapisz tutaj, aby poprosić swoich agentów. WhatsApp Orchestrator odpowiada albo przekazuje pracę właściwemu agentowi.\n\nWyślij *stop*, aby zatrzymać prośbę.",
  "status.messaging.whatsappWelcomeDedicated":
    "👋 *Catnip jest połączony*\n\nOsoby, na które pozwolisz w Catnip, mogą już pisać na ten numer. Nowa osoba dostaje kod: zatwierdź go w Catnip w sekcji Prośby.\n\nWyślij *stop*, aby zatrzymać prośbę.",
  "status.messaging.whatsappOtherOpenBot":
    "Z tym numerem WhatsApp jest połączony inny Catnip, więc możesz dostać dwie odpowiedzi. Aby to naprawić, otwórz Połączone urządzenia w WhatsAppie na telefonie i wyloguj Catnip, którego nie używasz.",
  "status.messaging.whatsappPaused":
    "Catnip przestał tu odpowiadać na 10 minut: w krótkim czasie przyszło za dużo wiadomości. Jeśli z tym numerem jest połączony inny Catnip, otwórz Połączone urządzenia w WhatsAppie na telefonie i wyloguj Catnip, którego nie używasz.",
  "status.messaging.whatsappNotDelivered": "WhatsApp nie przyjął tej odpowiedzi, więc ta osoba jej nie dostała.",
  "status.messaging.whatsappPartlyDelivered":
    "WhatsApp nie przyjął całej tej odpowiedzi, więc ta osoba dostała tylko jej część.",
  "status.messaging.whatsappOrchestratorName": "WhatsApp Orchestrator",
  "status.messaging.whatsappOrchestratorTitle": "Odpowiada w WhatsApp i pyta zespół",
} as const satisfies PartialTranslation<typeof source>;
