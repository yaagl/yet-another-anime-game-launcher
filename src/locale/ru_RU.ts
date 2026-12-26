import { en } from "./en";
import { zh_CN } from "./zh_CN";

export const ru_RU: typeof zh_CN = {
  CHECKING_GAME: "Проверка игры",
  RESUME: "Продолжить",
  PAUSE: "Пауза",
  PAUSING: "Приостановка…",
  PAUSED: "На паузе",
  TIME_REMAINING: "Осталось {0} с",
  CONTENT_LANG_ID: "ru-ru",
  LAUNCH: "Запустить игру",
  INSTALL: "Скачать",
  UPDATING: "Обновление",
  DOWNLOADING: "Загрузка",
  FIXING_FILES: "Исправление игровых файлов {0}/{1}",
  PATCHING: "Патчинг игровых файлов",
  GAME_RUNNING: "Игра запущена (НЕ ЗАКРЫВАЙТЕ ЛАУНЧЕР)",
  REVERT_PATCHING: "Откат патчей",
  SCANNING_FILES: "Проверка целостности файлов игры. Завершенные файлы {0}/{1}",
  DOWNLOADING_ENVIRONMENT: "Загрузка файлов окружения",
  DOWNLOADING_ENVIRONMENT_SPEED: "Загрузка файлов окружения ({0}/s)",
  EXTRACT_ENVIRONMENT: "Распаковка окружения",
  CONFIGURING_ENVIRONMENT: "Настройка окружения",
  RESTART_TO_INSTALL: "Перезапустить программу",
  PATH_INVALID: "Неверный путь",
  PLEASE_SELECT_A_DIR: "Пожалуйста, выберите путь",
  PATH_INVALID_ASCII_ONLY: "Убедитесь, что путь содержит только символы ASCII.",
  PATH_INVALID_FORBIDDEN_DIR:
    'Пожалуйста, выберите путь, который не находится внутри "Рабочий стол", "Загрузки" или "Документы".',
  NOT_SUPPORTED_YET: "Функция еще не поддерживается",
  PLEASE_WAIT_FOR_LAUNCHER_UPDATE:
    "В настоящее время лаунчер не поддерживает версию {0}, дождитесь обновлений",
  UNSUPPORTED_VERSION: "Не поддерживаемая версия",
  SELECT_INSTALLATION_DIR:
    "Пожалуйста, выберите каталог установки игры.\nЕсли вы уже установили игру, выберите, где находится исполняемый файл игры.",
  CANT_OPEN_GAME_FILE: "Не удалось получить доступ к файлу игры",
  CANT_OPEN_GAME_FILE_DESC:
    "Лаунчеру не удалось получить доступ к файлу игры.\nНо не волнуйтесь, вы можете снова выбрать каталог установки игры, когда это диалоговое окно закроется\n\nЕсли это диалоговое окно появляется повторно, пожалуйста, проверьте, имеет ли программа запуска правильные разрешения для доступа к каталогу установки игры",
  GAME_DIR_CHANGED: "Путь к каталогу изменен",
  GAME_DIR_CHANGED_DESC:
    "Похоже, вы выбрали другой путь, который отличается от ранее выбранного. Эта операция недопустима, но вы можете выбрать ее позже",

  NEW_VERSION_AVAILABLE: "Доступна новая версия",
  NEW_VERSION_AVAILABLE_DESC:
    "Хотите ли вы обновить лаунчер до версии {0}?\n Что обновлено:\n{1}",

  DOWNLOADING_UPDATE_FILE: "Загрузка файлов обновлений",

  UPGRADE_FUNCTION_TBD: "В настоящее время функция обновления не реализована",

  DECOMPRESS_FILE_PROGRESS: "Распаковка файлов",
  ALLOCATING_FILE: "Выделение места на диске",
  DOWNLOADING_FILE_PROGRESS: "Загрузка файла: {0} ({2}/{3}) {1}/s",

  BACKUP_USER_DATA: "Резервное копирование пользовательских данных",
  RECOVER_BACKUP_USER_DATA: "Восстановление резервной копии",

  INSTALL_DONE: "Готово",

  RELAUNCH_REQUIRED: "Требуется повторный запуск",
  RELAUNCH_REQUIRED_DESC:
    "Программа запуска перезагрузится, чтобы выполнить установку Wine.",

  SETTING: "Настройки",
  SETTING_WINE_VERSION: "Версия Wine",
  SETTING_ASYNC_DXVK: "Асинхронная компиляция шейдеров DXVK",
  SETTING_ENABLED: "Включено",
  SETTING_DXVK_HUD: "Оверлей DXVK",
  SETTING_DXVK_HUD_NONE: "Ничего",
  SETTING_DXVK_HUD_FPS: "Только FPS",
  SETTING_MTL_HUD: "Оверлей Metal",
  SETTING_DXVK_HUD_ALL: "Всё",
  SETTING_RETINA: "Режим Retina",
  SETTING_LEFT_CMD: "Назначить левый CMD как CTRL",
  SETTING_TURN_OFF_AC_PATCH: "Отключить патч АЧ",
  SETTING_CUSTOM_RESOLUTION: "Пользовательское разрешение",
  SETTING_SAVE: "Сохранить",
  SETTING_CANCEL: "Отменить",

  SETTING_CHECK_INTEGRITY: "Проверить целостность файлов",
  SETTING_GAME_INSTALL_DIR: "Каталог установки игры",
  // 0.0.27
  SETTING_WINE_VERSION_CONFIRM: "Нажмите для подтверждения изменений",
  SETTING_QUICK_ACTIONS: "Быстрые действия",
  SETTING_GENERAL: "Основные",
  SETTING_GAME: "Игра",
  LANGUAGE_LOCALE_NAME: "Русский",
  SETTING_UI_LOCALE: "Язык лаунчера",
  SETTING_RESTART_TO_TAKE_EFFECT:
    "Настройка вступит в силу после перезагрузки.",
  SETTING_OPEN_CMD: "Открыть командную строку Wine",
  SETTING_OPEN_GAME_INSTALL_DIR: "Открыть каталог игры",
  SETTING_OPEN_YAAGL_DIR: "Открыть каталог YAAGL",
  SETTING_YAAGL_VERSION: "Версия YAAGL",

  SETTING_FPS_UNLOCK: "Снять ограничение FPS",
  SETTING_FPS_UNLOCK_DEFAULT: "Выключено",

  SETTING_ADVANCED: "Дополнительные",
  SETTING_ADVANCED_ALERT:
    "НИЧЕГО НЕ МЕНЯЙТЕ, если только вы не знаете, что делаете.",
  SETTING_ADVANCED_VISIBLE: "Расширенные настройки теперь доступны.",

  NO_ENOUGH_DISKSPACE: "Недостаточно свободного места на диске",
  NO_ENOUGH_DISKSPACE_DESC:
    "Требуется не менее {0}ГиБ ({1}Гб) свободного пространства.",

  UPDATE: "Обновить игру",
  GAME_VERSION_TOO_OLD_DESC:
    "Текущая версия игры ({0}) слишком устарела для постепенного обновления. Пожалуйста, переустановите игру.",

  PREDOWNLOAD_READY: "Предзагрузка {0}",

  COMMUNITY_WARNING: "Предупреждение о неофициальной версии",
  COMMUNITY_WINE_ALERT:
    "Выбрана версия сообщества. Она не поддерживается официально. Пожалуйста, не сообщайте о проблемах, связанных с этой версией.",

  SETTING_BLOCK_NET: "Launch Fix(block hosts)",
  SETTING_TIMEOUT_FIX: "Timeout Fix (Исправление тайм-аута)",
  SETTING_D3D12: "DirectX 12 (D3DMetal)",
  SETTING_D3D12_RUN:
    "Запуск с DX12 (рекомендуется macOS 27, не рекомендуется пользователям с 16ГБ ОЗУ или меньше)",
  SETTING_CROSSARCH: "Apple CrossArchitecture",
  SETTING_CROSSARCH_RUN:
    "Выполнять код x64 через Apple CrossArchitecture вместо FEX (только поддерживаемые версии Wine)",
  SETTING_LICENSES: "Лицензии",

  SETTING_ENABLE_HDR: "Включить HDR",

  SETTING_PROXY_ENABLED: "Использовать HTTP-прокси",
  SETTING_PROXY_HOST: "Хост HTTP-прокси",
  SETTING_PROXY_DESC: "Прокси действует только на игру, а не на весь лаунчер.",

  SETTING_TURN_ON_STEAM_PATCH: "Использовать патч Steam",

  UPDATE_PROMPT_IGNORE: "Пропустить обновление",
  SETTING_CHECK_UPDATE: "Проверить обновления YAAGL",
  ALREADY_LATEST_VERSION: "Вы уже используете последнюю версию.",
  D3DMETAL_LICENSE_TITLE: "Лицензионное соглашение Game Porting Toolkit {0}",
  D3DMETAL_LICENSE_LOADING: en.D3DMETAL_LICENSE_LOADING,
  D3DMETAL_LICENSE_ERROR: en.D3DMETAL_LICENSE_ERROR,
  D3DMETAL_LICENSE_RETRY: en.D3DMETAL_LICENSE_RETRY,
  D3DMETAL_LICENSE_ACKNOWLEDGE: en.D3DMETAL_LICENSE_ACKNOWLEDGE,
  D3DMETAL_LICENSE_ACCEPT: en.D3DMETAL_LICENSE_ACCEPT,

  UPDATE_LAUNCHER: "Обновить лаунчер",
  GAME_VERSION_INVALID: "Неверная версия игры",
  GAME_VERSION_UNREADABLE:
    "Не удалось прочитать установленную версию игры. Возможно, вам потребуется восстановить или обновить файлы игры.",
  GAME_VERSION: "Версия игры: ",
  SETTING_APPLY_RECOMMENDED_SETTINGS: "Применить рекомендуемые настройки",
  SETTING_RECOMMENDED_SETTINGS_APPLIED: "Рекомендуемые настройки применены!",
  SETTING_RECOMMENDED_SETTINGS_APPLIED_DESC:
    "Пожалуйста, закройте и перезапустите Yaagl, чтобы изменения вступили в силу.",
  SETTING_UNINSTALL_YAAGL: "Полностью удалить Yaagl",
  SETTING_UNINSTALL_YAAGL_DESC:
    "Вы уверены, что хотите полностью удалить Yaagl? Это приведет к удалению всех конфигураций, префиксов Wine и данных. Ваши файлы игры НЕ БУДУТ удалены. Yaagl немедленно закроется. Пожалуйста, не забудьте после этого вручную удалить приложение Yaagl.app из папки Программы.",
  SETUP_TITLE: "Начальная настройка",
  SETUP_DESC: "Выберите способ настройки окружения Wine перед загрузкой.",
  SETUP_RECOMMENDED: "Рекомендуемые настройки",
  SETUP_CUSTOM: "Пользовательские настройки",
  SETUP_CONTINUE: "Продолжить",
  FORCE_CLOSE: "Принудительно закрыть",
  SETTING_DXMT_MAX_FRAMERATE:
    "Пользовательская частота обновления монитора (Гц)",
  SETTING_DXMT_MAX_FRAMERATE_DESC:
    "Включите и введите частоту обновления монитора (например, 144 для 144Гц дисплея), если FPS ограничен ниже 60.",
  SETTING_GAME_CONTROLLER_FIX:
    "Исправление геймпада (может работать не со всеми контроллерами)",
  SETTING_GAME_RUNNING_NOTICE:
    "Игра сейчас запущена. Изменения настроек вступят в силу только после полного закрытия и повторного запуска игры. Некоторые действия недоступны, пока игра запущена.",
  CLOSE_LAUNCHER_CONFIRM_TITLE: "Закрыть лаунчер?",
  CLOSE_LAUNCHER_GAME_RUNNING_DESC:
    "Игра сейчас запущена. Если закрыть лаунчер сейчас, патчи игры не будут откачены до следующего запуска лаунчера. Вы уверены, что хотите закрыть его?",
  CLOSE_LAUNCHER_BUSY_DESC:
    "Сейчас выполняется операция. Закрытие лаунчера сейчас может оставить файлы в незавершённом состоянии. Вы уверены, что хотите закрыть его?",
  SETTING_COPY_LOGS: "Копировать логи",
  SETTING_COPY_LOGS_LAUNCHER: "Лаунчер",
  SETTING_COPY_LOGS_GAME: "Игра",
  SETTING_COPY_LOGS_SUCCESS: "Логи скопированы в буфер обмена",
  SETTING_COPY_LOGS_SUCCESS_DESC:
    "Скопировано: {0}. Нажмите ⌘V, чтобы вставить.",
  SETTING_COPY_LOGS_EMPTY: "Файлы логов не найдены.",
  SETTING_COPY_LOGS_FAILED: "Не удалось скопировать логи",
  SETTING_GAME_LAUNCH_ARGS: "Пользовательские аргументы запуска",
  SETTING_GAME_LAUNCH_ARGS_DESC:
    "Дополнительные аргументы командной строки для исполняемого файла игры (оставьте пустым по умолчанию), например -job-worker-count 6 или -monitor 1.",
};
