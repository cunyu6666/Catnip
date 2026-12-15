import type { PartialTranslation } from "../../message";
import type { messages as source } from "../en/startup";

export const messages = {
  "startup.failedTitle": "Не удалось запустить Catnip",
  "startup.failedBody":
    "{message}\n\nВаши локальные данные не сброшены и не перезаписаны. Шаги восстановления описаны в руководстве по устранению неполадок.",
  "startup.damagedDataBody":
    "Данные Catnip на этом компьютере повреждены, и Catnip не может их открыть. Ваши локальные данные не были сброшены или перезаписаны.\n\nНе удаляйте папку данных Catnip. Сделайте её копию, прежде чем пробовать снова. Если Catnip не откроется после нескольких попыток, он покажет окно восстановления. Там можно экспортировать диагностику и отправить файл вместе с отчётом.",
  "startup.archiveChangedTitle": "Файлы Catnip изменены",
  "startup.archiveChangedBody":
    "Другая программа изменила файл Catnip app.asar. Сейчас Catnip работает, но после выхода он больше не запустится.\n\nЧтобы исправить это, установите Catnip заново. Ваши локальные данные сохранятся.",
  "startup.archiveChangedDownload": "Скачать Catnip",
  "startup.filesDamagedBody":
    "Некоторые файлы Catnip повреждены или отсутствуют.\n\nЧтобы исправить это, установите Catnip заново. Ваши локальные данные сохранятся.",
  "startup.newerDataUpdatingTitle": "Обновление Catnip",
  "startup.newerDataUpdatingBody":
    "Более новая версия Catnip сохранила ваши данные. Catnip устанавливает последнюю версию и затем откроется снова.\n\nВаши локальные данные не были сброшены или перезаписаны.",
  "startup.newerDataTitle": "Установите последнюю версию Catnip",
  "startup.newerDataBody":
    "Более новая версия Catnip сохранила ваши данные, и эта версия ({version}) не может их открыть. Установите последнюю версию, чтобы открыть данные.\n\nВаши локальные данные не были сброшены или перезаписаны.",
  "startup.newerDataDownload": "Скачать Catnip",
  "startup.newerDataGuide": "Открыть руководство",
  "startup.newerDataQuit": "Выйти",
  "startup.newerDataLoopTitle": "Последняя версия Catnip не открылась",
  "startup.newerDataLoopBody":
    "Более новая версия Catnip сохранила ваши данные, и эта версия ({version}) не может их открыть. Catnip {loopVersion} несколько раз подряд останавливался до открытия, поэтому он не будет установлен снова.\n\nУстановите версию новее {loopVersion}, когда она появится. Чтобы получить помощь, откройте руководство.\n\nВаши локальные данные не были сброшены или перезаписаны.",
  "startup.newerDataReleases": "Показать версии",
  "startup.recoveryWindowTitle": "Восстановление Catnip",
  "startup.recoveryTitle": "Catnip не открылся",
  "startup.recoveryBody": {
    one: "Catnip {version} остановился до открытия {count} раз подряд. Ваши локальные данные не сброшены и не перезаписаны.",
    few: "Catnip {version} остановился до открытия {count} раза подряд. Ваши локальные данные не сброшены и не перезаписаны.",
    many: "Catnip {version} остановился до открытия {count} раз подряд. Ваши локальные данные не сброшены и не перезаписаны.",
    other:
      "Catnip {version} остановился до открытия {count} раза подряд. Ваши локальные данные не сброшены и не перезаписаны.",
  },
  "startup.recoveryHint":
    "Попробуйте снова или установите последнюю версию, которая открывалась. Чтобы получить помощь, экспортируйте диагностику и отправьте файл вместе с отчётом.",
  "startup.recoveryHintLatest":
    "Catnip не нашёл более раннюю версию, которая может открыть ваши данные. Попробуйте снова или установите последнюю версию. Чтобы получить помощь, экспортируйте диагностику и отправьте файл вместе с отчётом.",
  "startup.recoveryHintDamagedData":
    "Данные Catnip на этом компьютере повреждены. Другая версия Catnip тоже не сможет их открыть. Не удаляйте папку данных: откройте её и сделайте копию. Затем экспортируйте диагностику и отправьте файл вместе с отчётом.",
  "startup.recoveryRetry": "Повторить",
  "startup.recoveryPreviousVersion": "Скачать прошлую версию",
  "startup.recoveryLatestVersion": "Скачать последнюю версию",
  "startup.recoveryExportDiagnostics": "Экспорт диагностики",
  "startup.recoveryOpenDataFolder": "Открыть папку данных",
  "startup.recoveryQuit": "Выйти",
  "startup.recoveryDiagnosticsSaved": "Файл диагностики сохранён.",
  "startup.recoveryActionFailed": "Catnip не удалось выполнить это действие.",
  "startup.databaseCheckTitle": "Проверка базы данных",
  "startup.databaseCheckBody":
    "Catnip проверяет ваши данные перед запуском. Для большой базы данных это может занять несколько минут.",
} as const satisfies PartialTranslation<typeof source>;
