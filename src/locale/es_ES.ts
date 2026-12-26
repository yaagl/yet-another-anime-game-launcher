import { en } from "./en";
import { zh_CN } from "./zh_CN";

export const es_ES: typeof zh_CN = {
  CHECKING_GAME: "Comprobando el juego",
  RESUME: "Reanudar",
  PAUSE: "Pausar",
  PAUSING: "Pausando…",
  PAUSED: "En pausa",
  TIME_REMAINING: "{0}s restantes",
  CONTENT_LANG_ID: "es-es",
  LAUNCH: "Iniciar el juego",
  INSTALL: "Descargar",
  UPDATING: "Actualizando",
  DOWNLOADING: "Descargando",
  FIXING_FILES: "Arreglando archivos del juego {0}/{1}",
  PATCHING: "Parchando archivos del juego",
  GAME_RUNNING: "El juego se está ejecutando (NO CIERRE LA APLICACIÓN)",
  REVERT_PATCHING: "Revirtiendo parches",
  SCANNING_FILES:
    "Verificando integridad de archivos. Archivos revisados {0}/{1}",
  DOWNLOADING_ENVIRONMENT: "Descargando archivos de entorno",
  DOWNLOADING_ENVIRONMENT_SPEED: "Descargando archivos de entorno ({0}/s)",
  EXTRACT_ENVIRONMENT: "Extrayendo entorno",
  CONFIGURING_ENVIRONMENT: "Configurando entorno",
  RESTART_TO_INSTALL: "Reinicie el programa",
  PATH_INVALID: "Ruta inválida",
  PLEASE_SELECT_A_DIR: "Por favor seleccione una ruta",
  PATH_INVALID_ASCII_ONLY:
    "Por favor cericiórese de que la ruta solo contenga caracteres ASCII",
  PATH_INVALID_FORBIDDEN_DIR:
    'Por favor seleccione una ruta que no esté dentro de "Escritorio", "Descargas" o "Documentos"',
  NOT_SUPPORTED_YET: "Función aún no soportada",
  PLEASE_WAIT_FOR_LAUNCHER_UPDATE:
    "La aplicación no soporta la versión {0} actualmente. Manténgase atento a una nueva actualización.",
  UNSUPPORTED_VERSION: "Versión no soportada",
  SELECT_INSTALLATION_DIR:
    "Por favor seleccione el directorio de instalación del juego.\nSi el juego ya está instalado, seleccione el directorio donde se ubica el ejecutable del juego",
  CANT_OPEN_GAME_FILE: "No se pudo acceder a los archivos del juego",
  CANT_OPEN_GAME_FILE_DESC:
    "La aplicación no pudo acceder a los archivos del juego.\nNo se preocupe, aún puede seleccionar el directorio de instalación del juego después de cerrar el cuadro de diálogo.\n\nSi el mensaje aparece repetidamente, revise que la aplicación tenga los permisos adecuados para acceder al directorio de instalación del juego",
  GAME_DIR_CHANGED: "La ruta al directorio ha cambiado",
  GAME_DIR_CHANGED_DESC:
    "Parece que ha seleccionado una ruta que difiere de la escogida anteriormente. Esta operación es inválida, pero puede seleccionar nuevamente",

  NEW_VERSION_AVAILABLE: "Nueva versión disponible",
  NEW_VERSION_AVAILABLE_DESC:
    "Desea actualizar la aplicación a la versión {0}?\n Nuevos cambios:\n{1}",

  DOWNLOADING_UPDATE_FILE: "Descargando archivos de actualización",

  UPGRADE_FUNCTION_TBD:
    "La función de actualización no se encuentra implementada actualmente",

  DECOMPRESS_FILE_PROGRESS: "Descomprimiendo archivos",
  ALLOCATING_FILE: "Asignando archivos en disco",
  DOWNLOADING_FILE_PROGRESS: "Descargando archivos: {0} ({2}/{3}) {1}/s",

  BACKUP_USER_DATA: "Respaldando datos de usuario",
  RECOVER_BACKUP_USER_DATA: "Recuperando respaldo",

  INSTALL_DONE: "Listo",

  RELAUNCH_REQUIRED: "Reinicio requerido",
  RELAUNCH_REQUIRED_DESC:
    "La aplicación se reiniciará para procesar la instalación de Wine.",

  SETTING: "Ajustes",
  SETTING_WINE_VERSION: "Distribución de Wine",
  SETTING_ASYNC_DXVK: "Compilación Asincrónica de Shaders DXVK",
  SETTING_ENABLED: "Habilitado",
  SETTING_DXVK_HUD: "HUD DXVK",
  SETTING_DXVK_HUD_NONE: "Nada",
  SETTING_DXVK_HUD_FPS: "Solo FPS",
  SETTING_MTL_HUD: "Metal HUD",
  SETTING_DXVK_HUD_ALL: "Todo",
  SETTING_RETINA: "Modo Retina",
  SETTING_LEFT_CMD: "Asignar CMD izquierdo a CTRL",
  SETTING_TURN_OFF_AC_PATCH: "Apagar el AC parche",
  SETTING_CUSTOM_RESOLUTION: "Resolución personalizada",
  SETTING_SAVE: "Guardar",
  SETTING_CANCEL: "Cancelar",

  SETTING_CHECK_INTEGRITY: "Revisar Integridad",
  SETTING_GAME_INSTALL_DIR: "Directorio de Instalación del Juego",
  // 0.0.27
  SETTING_WINE_VERSION_CONFIRM: en.SETTING_WINE_VERSION_CONFIRM,
  SETTING_QUICK_ACTIONS: en.SETTING_QUICK_ACTIONS,
  SETTING_GENERAL: en.SETTING_GENERAL,
  SETTING_GAME: en.SETTING_GAME,
  LANGUAGE_LOCALE_NAME: "Español",
  SETTING_UI_LOCALE: en.SETTING_UI_LOCALE,
  SETTING_RESTART_TO_TAKE_EFFECT: en.SETTING_RESTART_TO_TAKE_EFFECT,
  SETTING_OPEN_CMD: en.SETTING_OPEN_CMD,
  SETTING_OPEN_GAME_INSTALL_DIR: en.SETTING_OPEN_GAME_INSTALL_DIR,
  SETTING_OPEN_YAAGL_DIR: en.SETTING_OPEN_YAAGL_DIR,
  SETTING_YAAGL_VERSION: en.SETTING_YAAGL_VERSION,

  SETTING_FPS_UNLOCK: en.SETTING_FPS_UNLOCK,
  SETTING_FPS_UNLOCK_DEFAULT: en.SETTING_FPS_UNLOCK_DEFAULT,

  SETTING_ADVANCED: en.SETTING_ADVANCED,
  SETTING_ADVANCED_ALERT: en.SETTING_ADVANCED_ALERT,
  SETTING_ADVANCED_VISIBLE: en.SETTING_ADVANCED_VISIBLE,

  NO_ENOUGH_DISKSPACE: en.NO_ENOUGH_DISKSPACE,
  NO_ENOUGH_DISKSPACE_DESC: en.NEW_VERSION_AVAILABLE_DESC,

  UPDATE: en.UPDATE,
  GAME_VERSION_TOO_OLD_DESC: en.GAME_VERSION_TOO_OLD_DESC,

  PREDOWNLOAD_READY: en.PREDOWNLOAD_READY,

  COMMUNITY_WARNING: en.COMMUNITY_WARNING,
  COMMUNITY_WINE_ALERT: en.COMMUNITY_WINE_ALERT,

  SETTING_BLOCK_NET: en.SETTING_BLOCK_NET,
  SETTING_TIMEOUT_FIX: "Timeout Fix",
  SETTING_D3D12: "DirectX 12 (D3DMetal)",
  SETTING_D3D12_RUN:
    "Ejecutar con DX12 (se recomienda macOS 27, no recomendado para usuarios con 16GB de RAM o menos)",
  SETTING_CROSSARCH: "Apple CrossArchitecture",
  SETTING_CROSSARCH_RUN:
    "Ejecutar código x64 con Apple CrossArchitecture en lugar de FEX (solo versiones de Wine compatibles)",
  SETTING_LICENSES: "Licencias",

  SETTING_ENABLE_HDR: "Activar HDR",

  SETTING_PROXY_ENABLED: "Activar Proxy HTTP",
  SETTING_PROXY_HOST: "Host del Proxy HTTP",
  SETTING_PROXY_DESC:
    "El proxy solo se aplica al juego, y no al launcher entero",

  SETTING_TURN_ON_STEAM_PATCH: "Activar Parche de Steam",

  UPDATE_PROMPT_IGNORE: "Ignorar actualización",
  SETTING_CHECK_UPDATE: "Buscar actualizaciones de YAAGL",
  ALREADY_LATEST_VERSION: "Ya estás utilizando la última versión.",
  D3DMETAL_LICENSE_TITLE: "Acuerdo de licencia de Game Porting Toolkit {0}",
  D3DMETAL_LICENSE_LOADING: en.D3DMETAL_LICENSE_LOADING,
  D3DMETAL_LICENSE_ERROR: en.D3DMETAL_LICENSE_ERROR,
  D3DMETAL_LICENSE_RETRY: en.D3DMETAL_LICENSE_RETRY,
  D3DMETAL_LICENSE_ACKNOWLEDGE: en.D3DMETAL_LICENSE_ACKNOWLEDGE,
  D3DMETAL_LICENSE_ACCEPT: en.D3DMETAL_LICENSE_ACCEPT,

  UPDATE_LAUNCHER: "Actualizar Launcher",
  GAME_VERSION_INVALID: "Versión del juego inválida",
  GAME_VERSION_UNREADABLE:
    "No se pudo leer la versión del juego instalada. Es posible que deba reparar o actualizar los archivos del juego.",
  GAME_VERSION: "Versión del juego: ",
  SETTING_APPLY_RECOMMENDED_SETTINGS: "Aplicar configuraciones recomendadas",
  SETTING_RECOMMENDED_SETTINGS_APPLIED:
    "¡Configuraciones recomendadas aplicadas!",
  SETTING_RECOMMENDED_SETTINGS_APPLIED_DESC:
    "Cierra y reinicia Yaagl para aplicar los cambios.",
  SETTING_UNINSTALL_YAAGL: "Desinstalar Yaagl por completo",
  SETTING_UNINSTALL_YAAGL_DESC:
    "¿Estás seguro de que deseas desinstalar Yaagl por completo? Esto eliminará toda la configuración, los prefijos de Wine y los datos. Tus archivos de juego NO serán eliminados. Yaagl se cerrará inmediatamente. Por favor, recuerde eliminar manualmente la Yaagl.app de su carpeta de Aplicaciones después.",
  SETUP_TITLE: "Configuración inicial",
  SETUP_DESC:
    "Elige cómo te gustaría configurar el entorno Wine antes de descargarlo.",
  SETUP_RECOMMENDED: "Configuración recomendada",
  SETUP_CUSTOM: "Configuración personalizada",
  SETUP_CONTINUE: "Continuar",
  FORCE_CLOSE: "Forzar cierre",
  SETTING_DXMT_MAX_FRAMERATE: "Tasa de refresco del monitor personalizada (Hz)",
  SETTING_DXMT_MAX_FRAMERATE_DESC:
    "Activa e introduce la tasa de refresco de tu monitor (p. ej., 144 para una pantalla de 144Hz) si tus FPS están limitados por debajo de 60.",
  SETTING_GAME_CONTROLLER_FIX:
    "Corrección de mando de juego (puede no funcionar con todos los mandos)",
  SETTING_GAME_RUNNING_NOTICE:
    "El juego se está ejecutando actualmente. Los cambios en la configuración solo surtirán efecto después de cerrar completamente el juego y volver a iniciarlo. Algunas acciones no están disponibles mientras el juego está en ejecución.",
  CLOSE_LAUNCHER_CONFIRM_TITLE: "¿Cerrar el lanzador?",
  CLOSE_LAUNCHER_GAME_RUNNING_DESC:
    "El juego se está ejecutando actualmente. Cerrar el lanzador ahora impedirá que los parches del juego se reviertan hasta la próxima vez que abras el lanzador. ¿Estás seguro de que quieres cerrarlo?",
  CLOSE_LAUNCHER_BUSY_DESC:
    "Hay una operación en curso. Cerrar el lanzador ahora podría dejar archivos en un estado incompleto. ¿Estás seguro de que quieres cerrarlo?",
  SETTING_COPY_LOGS: "Copiar registros",
  SETTING_COPY_LOGS_LAUNCHER: "Lanzador",
  SETTING_COPY_LOGS_GAME: "Juego",
  SETTING_COPY_LOGS_SUCCESS: "Registros copiados al portapapeles",
  SETTING_COPY_LOGS_SUCCESS_DESC: "Se copió {0}. Pega con ⌘V para compartir.",
  SETTING_COPY_LOGS_EMPTY: "No se encontraron archivos de registro.",
  SETTING_COPY_LOGS_FAILED: "Error al copiar los registros",
  SETTING_GAME_LAUNCH_ARGS: "Argumentos de inicio personalizados",
  SETTING_GAME_LAUNCH_ARGS_DESC:
    "Argumentos adicionales de línea de comandos para el ejecutable del juego (déjalo vacío para el valor predeterminado), como -job-worker-count 6 o -monitor 1.",
};
