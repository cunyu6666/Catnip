import type { PartialTranslation } from "../../../message";
import type { messages as source } from "../../en/error/update";

export const messages = {
  "error.update.unsupported": "Обновления доступны в установленных версиях для компьютера.",
  "error.update.notReady": "Обновление ещё не готово к установке.",
  "error.update.restartFailed": "Catnip не удалось перезапуститься для установки обновления.",
  "error.update.downloadStalled": "Скачивание обновления перестало отвечать. Повторите попытку.",
  "error.update.downloadStopped":
    "Загрузка обновления остановилась. Проверьте подключение к интернету и повторите попытку.",
  "error.update.installFailed":
    "Обновление установить не удалось. Выйдите из Catnip, откройте его снова и попробуйте ещё раз.",
  "error.update.notInstalled": "Последний перезапуск не установил обновление. Перезапустите, чтобы повторить попытку.",
  "error.update.notInstalledAgain":
    "Обновление снова не установилось. Перезапустите, чтобы открыть страницу загрузки, и установите Catnip оттуда.",
  "error.update.needsAdministrator":
    "Catnip не смог сам установить обновление, потому что macOS запрашивает пароль администратора для замены Catnip. Нажмите «Перезапустить» на этом компьютере, затем введите пароль.",
  "error.update.downloadFailed": "Не удалось скачать обновление. Повторите попытку.",
  "error.update.signatureNotConfirmed":
    "Catnip не удалось проверить обновление. Повторите попытку. Если ошибка повторяется, скачайте Catnip на github.com/cunyu6666/Catnip/releases.",
  "error.update.checkFailed": "Не удалось проверить наличие обновлений. Повторите попытку.",
  "error.update.checkStalled": "Проверка обновлений зависла. Попробуйте ещё раз.",
  "error.update.checkOffline":
    "Не удалось подключиться к службе обновлений. Проверьте подключение к интернету и повторите попытку.",
  "error.update.checkUnavailable": "Сервис обновлений не ответил. Через несколько минут Catnip попробует снова сам.",
  "error.update.checkNoRelease":
    "Опубликованных обновлений для этой платформы не найдено. Через несколько минут Catnip попробует снова сам.",
  "error.update.managedByNix": "Обновления этой копии Catnip устанавливает Nix. Обновите её через Nix.",
  "error.update.managedByHost":
    "Обновления на этом Mac устанавливает хост. Обновление остаётся готовым до запуска обслуживания хоста.",
  "error.update.siblingSession":
    "Из этого приложения всё ещё работает другой сеанс Catnip. Сначала закройте Catnip во всех других учётных записях пользователей macOS, затем установите обновление снова.",
  "error.update.siblingSessionSameAccount":
    "В этой учётной записи пользователя всё ещё работает другой процесс Catnip. Закройте его и установите обновление снова.",
  "error.update.siblingCheckFailed": "Не удалось проверить другие сеансы Catnip. Повторите попытку перед установкой.",
  "error.update.readOnlyLocation":
    "Catnip не может устанавливать обновления из этого места. Закройте Catnip. В Finder перетащите Catnip в папку «Программы» (если он уже там, перетащите его наружу и обратно). Затем откройте Catnip и установите обновление снова.",
  "error.update.appImageMissing":
    "Catnip не может установить обновление, потому что его файл AppImage был перемещён, переименован или заменён. Закройте Catnip, затем снова откройте файл AppImage.",
  "error.update.appImageReadOnly":
    "Catnip не может устанавливать обновления в папку своего файла AppImage. Закройте Catnip, переместите файл AppImage в папку внутри домашней папки, затем откройте его и снова установите обновление.",
  "error.update.remoteDisabled": "На этом компьютере обновления по команде администраторов сервера отключены.",
  "error.update.restartStarted": "Catnip уже перезапускается, чтобы установить обновление.",
  "error.update.alreadyRestarting": "Catnip уже в процессе перезапуска.",
} as const satisfies PartialTranslation<typeof source>;
