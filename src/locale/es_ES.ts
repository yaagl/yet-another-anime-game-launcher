import { en } from "./en";
import { zh_CN } from "./zh_CN";

export const es_ES: typeof zh_CN = {
  CONTENT_LANG_ID: "es-es",
  SERVER_LABEL_CN: "CN",
  SERVER_LABEL_GLOBAL: "Global",
  SERVER_LABEL_UNI: "Universal",
  BOOT_INITIALIZING: "Inicializando",
  BOOT_LOADING_LOCAL_SETTINGS: "Cargando la configuración local",
  BOOT_CHECKING_NETWORK: "Comprobando la conexión de red",
  BOOT_STARTING_DOWNLOAD_SERVICE: "Iniciando el servicio de descargas",
  BOOT_CHECKING_LAUNCHER_UPDATE: "Comprobando actualizaciones del launcher",
  BOOT_CHECKING_WINE_ENVIRONMENT: "Comprobando el entorno de Wine",
  BOOT_PREPARING_WINE_ENVIRONMENT: "Preparando el entorno de Wine",
  BOOT_INITIALIZING_RUNTIME: "Inicializando el entorno de ejecución",
  BOOT_INITIALIZING_GAME_CLIENT: "Cargando la configuración del canal de juego",
  BOOT_COMPLETE: "Inicialización completada",
  BOOT_ENTERING_MAIN_SCREEN: "Entrando en la pantalla principal",
  BOOT_INITIALIZATION_FAILED: "La inicialización ha fallado",
  LAUNCH: "Iniciar el juego",
  INSTALL: "Instalar el juego",
  CONTINUE_INSTALL: "Continuar instalación",
  UPDATING: "Actualizando",
  DOWNLOADING: "Descargando",
  DOWNLOAD_PAUSED: "Descarga en pausa",
  PAUSE_DOWNLOAD: "Pausar descarga",
  RESUME_DOWNLOAD: "Continuar descarga",
  CANCEL_DOWNLOAD: "Cancelar descarga",
  DOWNLOAD_PROGRESS: "Progreso de descarga",
  DOWNLOAD_FILE: "Archivo",
  DOWNLOAD_FILE_INDEX: "Progreso del archivo",
  DOWNLOADED: "Descargado",
  DOWNLOAD_SPEED: "Velocidad",
  PROGRESS: "Progreso",
  PROCESSING: "Procesando…",
  FORCE_QUIT_GAME: "Forzar cierre",
  FIXING_FILES: "Arreglando archivos del juego {0}/{1}",
  REPAIRING_FILES: "Reparando archivos",
  CHECKING_EXISTING_FILES: "Comprobando archivos existentes",
  PATCHING_FILE_PROGRESS:
    "Patching files: {0}/{1}, current file {2}{3}, {4}s elapsed",
  CHECKING_DOWNLOAD_FILES:
    "Checking existing files and calculating download size: {0}/{1}, {2}{3}, {4}s elapsed",
  PATCHING: "Parchando archivos del juego",
  GAME_STARTING: "Iniciando el juego",
  GAME_CRASHED: "Se detectó un cierre inesperado",
  GAME_CRASHED_DESC:
    "Comprueba que el entorno del juego y los ajustes de inicio sean correctos.",
  GAME_CRASHED_IGNORE: "Ignorar",
  GAME_CRASHED_SETTINGS: "Ir a los ajustes del juego",
  RUNTIME_REPLACEMENT_ERROR: "Error del archivo de reemplazo temporal",
  RUNTIME_REPLACEMENT_ERROR_DESC:
    "No se pudo validar un archivo de reemplazo temporal antes de iniciar el juego. Comprueba el error y actualiza la ruta en los ajustes del juego.",
  GAME_RUNNING: "El juego se está ejecutando",
  GAME_RECOVERING: "Restaurando",
  GAME_RUNNING_CLOSE_TITLE: "El juego sigue ejecutándose",
  GAME_RUNNING_CLOSE_DESC:
    "El juego aún no se ha cerrado. ¿Quieres finalizar el proceso del juego al salir del launcher?",
  GAME_RUNNING_CLOSE_EXIT: "Cerrar el juego y salir",
  DOWNLOAD_RUNNING_CLOSE_TITLE: "Descarga en curso",
  DOWNLOAD_RUNNING_CLOSE_DESC:
    "Hay una descarga en curso. ¿Quieres salir del launcher?\n\nSalir ahora interrumpirá la descarga y puede dejar archivos incompletos dañados.",
  DOWNLOAD_RUNNING_CLOSE_EXIT: "Salir",

  REVERT_PATCHING: "Revirtiendo parches",
  SCANNING_FILES:
    "Verificando integridad de archivos. Archivos revisados {0}/{1}",
  CHECKING_GAME_INTEGRITY: "Verificando integridad de los archivos",
  DOWNLOADING_ENVIRONMENT: "Descargando archivos de entorno",
  DOWNLOADING_ENVIRONMENT_SPEED:
    "Descargando archivos de entorno ({1}/{2}, {3}, {0})",
  EXTRACT_ENVIRONMENT: "Extrayendo entorno",
  EXTRACTING: "Extrayendo",
  CONFIGURING_ENVIRONMENT: "Configurando entorno",
  ENVIRONMENT_CONFIGURING: "Configurando entorno",
  UNINSTALLING_ENVIRONMENT: en.UNINSTALLING_ENVIRONMENT,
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
  GAME_VERSION: "Versión del juego",

  NEW_VERSION_AVAILABLE: "Nueva versión disponible",
  NEW_VERSION_AVAILABLE_DESC:
    "Desea actualizar la aplicación a la versión {0}?\n Nuevos cambios:\n{1}",

  DOWNLOADING_UPDATE_FILE: "Descargando archivos de actualización",

  UPGRADE_FUNCTION_TBD:
    "La función de actualización no se encuentra implementada actualmente",

  DECOMPRESS_FILE_PROGRESS: "Descomprimiendo archivos",
  ALLOCATING_FILE: "Asignando archivos en disco",
  DOWNLOADING_FILE_PROGRESS: "Descargando archivos: {0} ({2}/{3}, {4}) {1}",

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
  SETTING_CONTROLS: "Controles",
  SETTING_GAME_CONTROLLER_FIX: "Corrección del mando",
  SETTING_GAME_CONTROLLER_FIX_DESC:
    "Hace que Wine detecte los mandos mediante SDL en lugar de HID sin procesar. Úsalo si un mando no se detecta o sus botones fallan; puede no funcionar con todos los mandos.",
  SETTING_TURN_OFF_AC_PATCH: "Apagar el AC parche",
  SETTING_CUSTOM_RESOLUTION: "Resolución personalizada",
  SETTING_DISPLAY_MODE: "Modo de visualización del juego",
  SETTING_DISPLAY_MODE_FULLSCREEN: "Pantalla completa",
  SETTING_DISPLAY_MODE_WINDOWED: "Ventana",
  SETTING_WINDOW_RESOLUTION: "Resolución de ventana",
  SETTING_USE_D3D12: "Activar DirectX 12",
  SETTING_USE_D3D12_DESC: "Inicia el juego con DirectX 12 activado.",
  SETTING_NAP_METALFX: "Activar MetalFX",
  SETTING_NAP_METALFX_DESC:
    "Usar MetalFX en lugar de DLSS, con compatibilidad con trazado de rayos.",
  SETTING_NAP_D3D12_REQUIREMENTS:
    "DirectX 12 requiere Wine con D3DMetal o Game Porting Toolkit. Cambia a una versión de Wine con D3DMetal.",
  SETTING_NAP_METALFX_DXMT_NOTE:
    "Funciona con el puente nvngx incluido en Wine con DXMT; no hay que instalar nada.",
  SETTING_NAP_METALFX_RUNTIME_NOTE:
    "Funciona con el puente nvngx-on-metalfx incluido en la versión de Wine; la versión D3DMetal incluida ya lo trae.",
  SETTING_SAVE: "Guardar",
  SETTING_CANCEL: "Cancelar",

  SETTING_CHECK_INTEGRITY: "Revisar Integridad",
  SETTING_GAME_INSTALL_DIR: "Directorio de Instalación del Juego",
  SETTING_CHANGE_GAME_INSTALL_DIR: "Cambiar",
  SETTING_GAME_DIR_SIZE: "Tamaño: {0}",
  SETTING_GAME_DIR_SIZE_NOT_SET: "No configurado",
  SETTING_UNINSTALL_GAME: "Desinstalar juego",
  SETTING_UNINSTALL_GAME_CONFIRM:
    "Esto vaciará la siguiente carpeta del juego y no se puede deshacer:\n{0}\n\n¿Continuar?",
  SETTING_UNINSTALL_SCREENSHOTS_NOTICE:
    "Nota: la desinstalación también eliminará todas las capturas de pantalla del juego.",
  // 0.0.27
  SETTING_WINE_VERSION_CONFIRM: en.SETTING_WINE_VERSION_CONFIRM,
  SETTING_WINE_VERSION_UPDATE_BUSY: en.SETTING_WINE_VERSION_UPDATE_BUSY,
  SETTING_QUICK_ACTIONS: "Acciones rápidas",
  SETTING_APPLY_RECOMMENDED_SETTINGS: "Aplicar configuraciones recomendadas",
  SETTING_RECOMMENDED_SETTINGS_SHARED_WINE:
    "Este juego usa el entorno compartido de Wine. El ajuste también selecciona la versión de Wine para los demás juegos que lo usan.",
  SETTING_GENERAL: "General",
  SETTING_DOWNLOAD: "Descarga",
  SETTING_GAME: "Juego",
  SETTING_VIDEO: "Video",
  SETTING_GLOBAL: "Configuración global",
  SETTING_GAME_WINE_UNSAVED:
    "Los ajustes de Wine tienen cambios sin guardar. ¿Salir igualmente?",
  SETTING_GAME_WINE_ENABLE: "Activar un entorno Wine propio",
  SETTING_GAME_WINE_ENABLE_DESC:
    "Crea y fija un prefijo Wine propio para este juego; desactivado sigue el Wine y el prefijo globales.",
  SETTING_GAME_WINE_AUTO: "Automático",
  SETTING_GAME_WINE: "Wine personalizado",
  SETTING_GAME_WINE_REMOVE_PREFIX: "Eliminar el entorno Wine del juego",
  SETTING_GAME_WINE_REMOVE_PREFIX_DESC:
    "El juego vuelve al entorno global. Elimina su prefijo Wine para liberar espacio.",
  SETTING_GAME_WINE_MIGRATE: "Migrar datos existentes",
  SETTING_GAME_WINE_MIGRATE_DESC:
    "Al crear por primera vez un prefijo Wine propio para este juego se copia el prefijo actual para conservar los ajustes y los datos del dispositivo.",
  SETTING_GAME_WINE_PREPARE_FAILED:
    "No se pudo preparar el entorno Wine. Se mantiene la selección anterior.",
  SETTING_GAME_WINE_SHARED: "Seguir global",
  SETTING_GAME_WINE_DESC:
    "Elige una versión de Wine descargada solo para este juego; «Seguir global» usa el Wine del lanzador.",
  LANGUAGE_LOCALE_NAME: "Español",
  SETTING_DISABLE_VIDEO_BACKGROUND: "Desactivar fondo de video",
  SETTING_DISABLE_VIDEO_BACKGROUND_DESC:
    "Desactiva el fondo de video animado de la página de inicio y muestra la imagen de fondo estática.",
  SETTING_UI_LOCALE: en.SETTING_UI_LOCALE,
  SETTING_APPEARANCE_MODE: "Apariencia",
  SETTING_APPEARANCE_LIGHT: "Claro",
  SETTING_APPEARANCE_DARK: "Oscuro",
  SETTING_APPEARANCE_SYSTEM: "Sistema",
  SETTING_APPEARANCE_SAVE_FAILED:
    "No se pudo guardar la configuración de apariencia",
  SETTING_THEME_COLOR: "Launcher Theme Color",
  SETTING_THEME_COLOR_CUSTOM: "Custom Color",
  SETTING_RESTART_TO_TAKE_EFFECT: en.SETTING_RESTART_TO_TAKE_EFFECT,
  SETTING_OPEN_CMD: en.SETTING_OPEN_CMD,
  SETTING_OPEN_WINE_CMD: en.SETTING_OPEN_WINE_CMD,
  SETTING_OPEN_WINECFG: en.SETTING_OPEN_WINECFG,
  SETTING_RESET_WINE_ENV: en.SETTING_RESET_WINE_ENV,
  SETTING_OPEN_GAME_INSTALL_DIR: en.SETTING_OPEN_GAME_INSTALL_DIR,
  SETTING_OPEN_YAAGL_DIR: en.SETTING_OPEN_YAAGL_DIR,
  SETTING_YAAGL_VERSION: en.SETTING_YAAGL_VERSION,

  SETTING_VSYNC_DISABLE: en.SETTING_VSYNC_DISABLE,
  SETTING_DXMT_MAX_FRAMERATE: "Tasa de refresco del monitor personalizada (Hz)",
  SETTING_DXMT_MAX_FRAMERATE_DESC:
    "Activa e introduce la tasa de refresco de tu monitor (p. ej., 144 para una pantalla de 144Hz) si tus FPS están limitados por debajo de 60.",
  SETTING_PREFERRED_MAX_FPS_RESET: en.SETTING_PREFERRED_MAX_FPS_RESET,
  SETTING_METALFX_DXMT_ONLY: "Solo funciona con un Wine DXMT",
  SETTING_METALFX_UPSCALE: en.SETTING_METALFX_UPSCALE,
  SETTING_METALFX_FACTOR: en.SETTING_METALFX_FACTOR,

  SETTING_ADVANCED: en.SETTING_ADVANCED,
  SETTING_ADVANCED_ALERT: en.SETTING_ADVANCED_ALERT,
  SETTING_ADVANCED_VISIBLE: en.SETTING_ADVANCED_VISIBLE,
  SETTING_ENABLE_ADVANCED: en.SETTING_ENABLE_ADVANCED,
  SETTING_OPEN_SHADERS_FOLDER: en.SETTING_OPEN_SHADERS_FOLDER,

  NO_ENOUGH_DISKSPACE: en.NO_ENOUGH_DISKSPACE,
  NO_ENOUGH_DISKSPACE_DESC: en.NEW_VERSION_AVAILABLE_DESC,

  UPDATE: en.UPDATE,

  LAUNCH_WITHOUT_UPDATE: "Iniciar sin actualizar",
  GAME_VERSION_TOO_OLD_DESC: en.GAME_VERSION_TOO_OLD_DESC,

  PREDOWNLOAD_READY: en.PREDOWNLOAD_READY,
  PREDOWNLOAD_BUTTON: "Pre-descargar {0}",
  DOWNLOAD_TASK_CHECK_INTEGRITY: "Comprobar integridad del juego ({0})",
  DOWNLOAD_TASK_ACTION_INSTALL: "Instalar",
  DOWNLOAD_TASK_ACTION_UPDATE: "Actualizar",
  DOWNLOAD_TASK_ACTION_CONTINUE: "Continuar instalación",
  DOWNLOAD_TASK_ACTION_PREDOWNLOAD: "Pre-descarga",
  DOWNLOAD_TASK_ACTION_INTEGRITY: "Comprobar integridad",
  DOWNLOAD_TASK_ACTION_ENVIRONMENT: "Inicializar entorno",
  DOWNLOAD_TASK_IN_PROGRESS: "{0}",
  DOWNLOAD_TASK_IN_PROGRESS_VERSION: "{0} {1}",
  PREDOWNLOAD_DONE: en.PREDOWNLOAD_DONE,
  SETTING_PREDOWNLOAD: en.SETTING_PREDOWNLOAD,
  SETTING_PREDOWNLOAD_VERSION: en.SETTING_PREDOWNLOAD_VERSION,
  SETTING_PREDOWNLOAD_SIZE: en.SETTING_PREDOWNLOAD_SIZE,
  SETTING_DELETE_PREDOWNLOAD: en.SETTING_DELETE_PREDOWNLOAD,

  COMMUNITY_WARNING: en.COMMUNITY_WARNING,
  COMMUNITY_WINE_ALERT: en.COMMUNITY_WINE_ALERT,

  SETTING_BLOCK_NET: "Bloquear temporalmente la red mediante hosts",
  SETTING_BLOCK_NET_ENABLED: "Activar",
  SETTING_BLOCK_NET_URL: "URL a bloquear",
  SETTING_BLOCK_NET_DELETE: "Eliminar",
  SETTING_BLOCK_NET_ADD: "Añadir fila",
  SETTING_BLOCK_NET_DURATION: "Duración del bloqueo (segundos)",
  SETTING_LAUNCHER_DATA: en.SETTING_LAUNCHER_DATA,
  SETTING_LAUNCHER_DATA_UNAVAILABLE: en.SETTING_LAUNCHER_DATA_UNAVAILABLE,
  SETTING_OPEN_LAUNCHER_DATA_IN_FINDER: en.SETTING_OPEN_LAUNCHER_DATA_IN_FINDER,
  SETTING_CLEAR_LAUNCHER_DATA: en.SETTING_CLEAR_LAUNCHER_DATA,
  SETTING_CLEAR_LAUNCHER_DATA_CONFIRM: en.SETTING_CLEAR_LAUNCHER_DATA_CONFIRM,
  SETTING_HOSTS_HELPER: "Hosts permission helper",
  SETTING_HOSTS_HELPER_STATUS_RUNNING: "Status: installed and running",
  SETTING_HOSTS_HELPER_STATUS_STOPPED: "Status: installed but not running",
  SETTING_HOSTS_HELPER_STATUS_REGISTRATION_CONFLICT:
    "Status: installed but registration conflict",
  SETTING_HOSTS_HELPER_REREGISTER: "Re-register",
  SETTING_HOSTS_HELPER_STATUS_NOT_INSTALLED: "Status: not installed",
  SETTING_HOSTS_HELPER_STATUS_ERROR: "Status: needs attention",
  SETTING_HOSTS_HELPER_INSTALL: "Install",
  SETTING_HOSTS_HELPER_UNINSTALL: "Uninstall",
  SETTING_HOSTS_HELPER_REFRESH: "Refresh",

  SETTING_HOSTS_HELPER_STATUS_DISABLED:
    "Status: disabled for development builds",
  SETTING_HOSTS_HELPER_DEV_TOOLTIP:
    "Hosts Helper is disabled in development builds",
  SETTING_HOSTS_HELPER_TOKEN_MISSING_TITLE:
    "Hosts Helper registration needs repair",
  SETTING_HOSTS_HELPER_TOKEN_MISSING_DESC:
    "The Hosts Helper is installed but the current launcher cannot authenticate it. Re-registering replaces only this bundle's registration and rotates its token, without affecting other registrations. macOS administrator authorization is required.",
  SETTING_HOSTS_HELPER_DELETE_REGISTRATION: "Delete current registration",
  SETTING_HOSTS_HELPER_DELETE_REGISTRATION_BUSY:
    "Requesting administrator authorization and deleting the registration…",
  SETTING_HOSTS_HELPER_LATER: "Later",
  SETTING_HOSTS_HELPER_DELETE_REGISTRATION_SUCCESS:
    "The current Hosts Helper registration was deleted",
  SETTING_HOSTS_HELPER_DELETE_REGISTRATION_AUTH_REQUIRED:
    "Administrator authorization is required to delete the Hosts Helper registration",
  SETTING_HOSTS_HELPER_REREGISTERING: "Updating Hosts Helper registration…",
  SETTING_HOSTS_HELPER_REREGISTER_FAILED:
    "Hosts Helper re-registration failed. Try again, or uninstall and reinstall it from Global Settings.",
  SETTING_HOSTS_HELPER_REPAIR_DESC:
    "The Hosts Helper is installed but the current launcher cannot authenticate it. Re-registering replaces only this bundle's registration and rotates its token, without affecting other registrations. macOS administrator authorization is required.",
  SETTING_HOSTS_HELPER_REREGISTER_SUCCESS:
    "The Hosts Helper registration was repaired",
  SETTING_TIMEOUT_FIX: "Activar ajuste de timeout de Wine",
  SETTING_WORKAROUND4_PICK: "Elegir archivo...",
  SETTING_RUNTIME_REPLACEMENT_PICK_TOOLTIP: "Botón de selección",
  SETTING_RUNTIME_REPLACEMENT_TITLE:
    "Reemplazar archivos mientras el juego se ejecuta",
  SETTING_RUNTIME_REPLACEMENT_DESC:
    "Antes de iniciar, los archivos seleccionados se copian sobre los archivos de destino de la carpeta del juego y se mantienen mientras el juego se ejecuta. Los originales se restauran al cerrar el juego.",
  SETTING_RUNTIME_REPLACEMENT_HEADER_ENABLED: "Habilitado",
  SETTING_RUNTIME_REPLACEMENT_HEADER_TARGET: "Archivo a reemplazar",
  SETTING_RUNTIME_REPLACEMENT_HEADER_REPLACEMENT: "Archivo de reemplazo",
  SETTING_RUNTIME_REPLACEMENT_HEADER_DELETE: "Eliminar",
  SETTING_RUNTIME_REPLACEMENT_ROW_ENABLED: "Habilitar fila {0}",
  SETTING_RUNTIME_REPLACEMENT_PICK_TARGET: "Elegir el archivo a reemplazar",
  SETTING_RUNTIME_REPLACEMENT_PICK_REPLACEMENT:
    "Elegir el archivo de reemplazo",
  SETTING_RUNTIME_REPLACEMENT_DELETE_ROW: "Eliminar esta fila",
  SETTING_RUNTIME_REPLACEMENT_ADD_ROW: "Añadir fila",
  SETTING_CUSTOM_ENVIRONMENT_VARIABLES_TITLE:
    "Variables de entorno personalizadas",
  SETTING_CUSTOM_ENVIRONMENT_VARIABLES_DESC:
    "Añade variables de entorno personalizadas al proceso Wine al iniciar el juego.",
  SETTING_CUSTOM_ENVIRONMENT_VARIABLES_HEADER_ENABLED: "Habilitado",
  SETTING_CUSTOM_ENVIRONMENT_VARIABLES_HEADER_KEY:
    "Clave de variable de entorno",
  SETTING_CUSTOM_ENVIRONMENT_VARIABLES_HEADER_VALUE: "Valor",
  SETTING_CUSTOM_ENVIRONMENT_VARIABLES_HEADER_DELETE: "Eliminar",
  SETTING_CUSTOM_ENVIRONMENT_VARIABLES_ROW_ENABLED:
    "Habilitar fila de variable {0}",
  SETTING_CUSTOM_ENVIRONMENT_VARIABLES_DELETE_ROW: "Eliminar esta fila",
  SETTING_CUSTOM_ENVIRONMENT_VARIABLES_ADD_ROW: "Añadir fila",
  SETTING_RUNTIME_REPLACEMENT_RESTORE_ALL:
    "Restaurar todas las copias de seguridad ahora",
  SETTING_LICENSES: "Licencias",

  SETTING_ENABLE_HDR: "Activar HDR",

  SETTING_PROXY_ENABLED: "Activar Proxy HTTP",
  SETTING_PROXY_HOST: "Host del Proxy HTTP",
  SETTING_PROXY_DESC:
    "El proxy solo se aplica al juego, y no al launcher entero",

  SETTING_TURN_ON_STEAM_PATCH: "Activar Parche de Steam",

  UPDATE_PROMPT_IGNORE: "Ignorar actualización",
  SETTING_CHECK_UPDATE: "Buscar actualizaciones de YAAGLM",
  SETTING_CHECK_GAME_UPDATE: "Buscar actualizaciones del juego",
  SETTING_GAME_UPDATE_AVAILABLE: "Nueva versión del juego disponible",
  SETTING_GAME_UPDATE_AVAILABLE_DESC:
    "Hay una nueva versión del juego disponible. ¿Instalar ahora?",
  SETTING_CONFIRM_INSTALL: "Confirmar instalación",
  SETTING_CANCEL_INSTALL: "Cancelar instalación",
  CANCEL_UPDATE: "Cancelar actualización",
  ALREADY_LATEST_VERSION: "Ya estás utilizando la última versión.",
  AHEAD_OF_LATEST_TITLE: "Más nuevo que la última versión",
  AHEAD_OF_LATEST_JOKE:
    "Mientras la versión oficial aún va con cuentagotas 🐌, tú ya estás en la próxima generación 🚀. Discreto, nada de spoilers 🤫.",
  D3DMETAL_LICENSE_TITLE:
    "Acuerdo de licencia de Game Porting Toolkit 4.0 beta 2",
  D3DMETAL_LICENSE_LOADING: en.D3DMETAL_LICENSE_LOADING,
  D3DMETAL_LICENSE_ERROR: en.D3DMETAL_LICENSE_ERROR,
  D3DMETAL_LICENSE_RETRY: en.D3DMETAL_LICENSE_RETRY,
  D3DMETAL_LICENSE_ACKNOWLEDGE: en.D3DMETAL_LICENSE_ACKNOWLEDGE,
  D3DMETAL_LICENSE_ACCEPT: en.D3DMETAL_LICENSE_ACCEPT,
  D3DMETAL_LICENSE_REQUIREMENTS:
    "Entorno experimental para Apple Silicon y macOS 26 o posterior.",

  UPDATE_LAUNCHER: "Actualizar Launcher",
  INIT_ENVIRONMENT: "Initialize Environment",
  INIT_ENVIRONMENT_TITLE: "Initialize Runtime Environment",
  INIT_ENVIRONMENT_DESC:
    "The Wine runtime environment must be initialized before installing or launching the game. You can skip this now and initialize it later.",
  INIT_ENVIRONMENT_CONFIRM_DESC: en.INIT_ENVIRONMENT_CONFIRM_DESC,
  INIT_ENVIRONMENT_USE_RECOMMENDED: en.INIT_ENVIRONMENT_USE_RECOMMENDED,
  INIT_ENVIRONMENT_CUSTOM_WINE: en.INIT_ENVIRONMENT_CUSTOM_WINE,
  INIT_ENVIRONMENT_WINE_VERSION: en.INIT_ENVIRONMENT_WINE_VERSION,
  WINE_MISSING_TITLE: en.WINE_MISSING_TITLE,
  WINE_MISSING_DESC: en.WINE_MISSING_DESC,
  WINE_MISSING_SETTINGS: en.WINE_MISSING_SETTINGS,
  SKIP: "Skip",
  DONT_REMIND_AGAIN: "Don't remind again",
  SETTING_WINE_STATUS: "Wine Status",
  SETTING_WINE_ENV_INITIALIZED: en.SETTING_WINE_ENV_INITIALIZED,
  SETTING_WINE_ENV_NOT_INITIALIZED: en.SETTING_WINE_ENV_NOT_INITIALIZED,
  SETTING_WINE_STATUS_INSTALLED: "Installed",
  SETTING_WINE_STATUS_NOT_INSTALLED: "Not installed",
  SETTING_WINE_STATUS_ENABLED: en.SETTING_WINE_STATUS_ENABLED,
  SETTING_WINE_INSTALL: en.SETTING_WINE_INSTALL,
  SETTING_WINE_ENABLE: en.SETTING_WINE_ENABLE,
  SETTING_WINE_UNINSTALL: en.SETTING_WINE_UNINSTALL,
  SETTING_WINE_ENABLED: en.SETTING_WINE_ENABLED,
  SETTING_WINE_UNINSTALLED: en.SETTING_WINE_UNINSTALLED,
  SETTING_WINE_UNINSTALL_CONFIRM_TITLE: en.SETTING_WINE_UNINSTALL_CONFIRM_TITLE,
  SETTING_WINE_UNINSTALL_CONFIRM_DESC: en.SETTING_WINE_UNINSTALL_CONFIRM_DESC,
  SETTING_WINE_UNINSTALL_CONFIRM: en.SETTING_WINE_UNINSTALL_CONFIRM,
  SETTING_WINE_INSTALL_INITIALIZES_ENVIRONMENT:
    en.SETTING_WINE_INSTALL_INITIALIZES_ENVIRONMENT,
  SETTING_WINE_PREFIX_PATH: "Ruta de Wine Prefix",
  SETTING_WINE_SELECT_BINARY: en.SETTING_WINE_SELECT_BINARY,
  SETTING_WINE_BINARY_FILE: en.SETTING_WINE_BINARY_FILE,
  SETTING_WINE_INVALID_BINARY: en.SETTING_WINE_INVALID_BINARY,
  SETTING_WINE_CUSTOM_NAME: en.SETTING_WINE_CUSTOM_NAME,
  SETTING_WINE_TABLE_VERSION: en.SETTING_WINE_TABLE_VERSION,
  SETTING_WINE_TABLE_STATUS: en.SETTING_WINE_TABLE_STATUS,
  SETTING_WINE_TABLE_ACTION: en.SETTING_WINE_TABLE_ACTION,
  SETTING_WINE_SOURCE_OFFICIAL: en.SETTING_WINE_SOURCE_OFFICIAL,
  SETTING_WINE_SOURCE_LOCAL: en.SETTING_WINE_SOURCE_LOCAL,
  SETTING_WINE_SOURCE_SYSTEM: en.SETTING_WINE_SOURCE_SYSTEM,
  SETTING_WINE_DOWNLOADING: en.SETTING_WINE_DOWNLOADING,
  SETTING_WINE_EXTRACTING: en.SETTING_WINE_EXTRACTING,
  SETTING_WINE_EDIT: en.SETTING_WINE_EDIT,
  SETTING_WINE_REMOVE: en.SETTING_WINE_REMOVE,
  SETTING_WINE_DOWNLOADED: en.SETTING_WINE_DOWNLOADED,
  SETTING_WINE_AVAILABLE: en.SETTING_WINE_AVAILABLE,
  SETTING_WINE_ADD_LOCAL: en.SETTING_WINE_ADD_LOCAL,
  SETTING_WINE_EDIT_LOCAL_TITLE: en.SETTING_WINE_EDIT_LOCAL_TITLE,
  SETTING_WINE_LOCAL_NAME: en.SETTING_WINE_LOCAL_NAME,
  SETTING_WINE_BINARY_PATH: en.SETTING_WINE_BINARY_PATH,
  SETTING_WINE_GLOBAL: en.SETTING_WINE_GLOBAL,
  SETTING_WINE_BINARY_ROOT: en.SETTING_WINE_BINARY_ROOT,
  SETTING_WINE_BINARY_ROOT_LAUNCHER: en.SETTING_WINE_BINARY_ROOT_LAUNCHER,
  SETTING_WINE_BINARY_ROOT_SHARED: en.SETTING_WINE_BINARY_ROOT_SHARED,
  SETTING_WINE_BINARY_ROOT_CUSTOM: en.SETTING_WINE_BINARY_ROOT_CUSTOM,
  SETTING_WINE_BINARY_ROOT_CHOOSE: en.SETTING_WINE_BINARY_ROOT_CHOOSE,
  SETTING_WINE_BINARY_ROOT_HINT: en.SETTING_WINE_BINARY_ROOT_HINT,
  SETTING_WINE_BINARY_ROOT_INVALID: en.SETTING_WINE_BINARY_ROOT_INVALID,
  SETTING_OPEN: "Abrir",
  LOG_VIEWER_TITLE: "Live Logs",
  LOG_VIEWER_EMPTY: "No logs yet",
  LOG_VIEWER_OPEN_HINT: "Click to view live logs",
  LOG_VIEWER_OPEN_ACTION: "Ver logs en vivo",
  LOG_VIEWER_OPEN_FILE: "Open Log File",
  LOG_VIEWER_FOLLOW_SCROLL: "Seguir desplazamiento",
  LOG_VIEWER_THEME_TO_LIGHT: "Cambiar al tema claro",
  LOG_VIEWER_THEME_TO_DARK: "Cambiar al tema oscuro",
  LOG_VIEWER_COPY: "Copiar logs",
  LOG_VIEWER_TAB_LAUNCHER: "Lanzador",
  LOG_VIEWER_TAB_GAME: "Depuración del juego",
  LOG_VIEWER_MONITORED: "Archivos supervisados",
  LOG_VIEWER_PICK_FILE: "Añadir archivo de registro",
  LOG_VIEWER_PICK_FAILED:
    "No se pudo añadir el archivo de registro seleccionado.",
  LOG_VIEWER_CLOSE_TAB: "Cerrar",
  LOG_VIEWER_REOPEN_TAB: "Abrir",
  LOG_VIEWER_NO_MONITORED_FILES: "No hay logs del juego para supervisar",
  LOG_VIEWER_GAME_EMPTY: "Aún no hay logs de depuración",
  LOG_VIEWER_OPEN_FAILED: "No se puede abrir la ventana de logs",
  LOG_VIEWER_JUMP: "Ir a lo último",
  LICENSE_VIEW_ONLINE: "Ver en línea",
  SETTING_GITHUB_ACCELERATED_PREFIX: "Usar prefijo de aceleración de GitHub",
  SETTING_GITHUB_ACCELERATED_PREFIX_URL:
    "URL del prefijo de aceleración de GitHub",
  SETTING_GITHUB_ACCELERATED_PREFIX_TEST: "Probar",
  SETTING_GITHUB_ACCELERATED_PREFIX_TESTING: "Probando...",
  SETTING_GITHUB_ACCELERATED_PREFIX_CONNECTED: "Conectado",
  SETTING_GITHUB_ACCELERATED_PREFIX_FAILED: "Conexión fallida",
  SETTING_GITHUB_ACCELERATED_PREFIX_INVALID: "URL no válida",
  SETTING_AUTO_UPDATE:
    "Comprobar automáticamente las actualizaciones del launcher",
  SETTING_AUTO_UPDATE_DEV_TOOLTIP:
    "Las versiones de desarrollo no admiten actualizaciones automáticas",
  SETTING_DOWNLOAD_SERVER: "Download Server",
  SETTING_DOWNLOAD_PROXY: "Download server HTTP proxy",
  SETTING_DOWNLOAD_PROXY_ENABLED: "Enable download HTTP proxy",
  SETTING_DOWNLOAD_PROXY_DESC:
    "Used for launcher downloads such as Wine, environment components, game files, and updates. http:// is used when no protocol is provided.",
  SETTING_DOWNLOAD_SPEED_LIMIT: "Download speed limit",
  SETTING_DOWNLOAD_SPEED_LIMIT_ENABLED: "Enable download speed limit",
  DOWNLOAD_MANAGER: "Descargas",
  DOWNLOAD_MANAGER_EMPTY: "No hay descargas activas",
  DOWNLOAD_MANAGER_GLOBAL_TASK_WAITING:
    "Tarea de entorno en curso; otras descargas pausadas",
  DOWNLOAD_TASK_ID: "ID de tarea",
  DOWNLOAD_STATUS_QUEUED: "En cola",
  DOWNLOAD_STATUS_ACTIVE: "Descargando",
  DOWNLOAD_STATUS_VERIFYING: "Verificando",
  DOWNLOAD_STATUS_PAUSED: "En pausa",
  DOWNLOAD_STATUS_COMPLETED: "Completado",
  DOWNLOAD_STATUS_ERROR: "Error",
  DOWNLOAD_STATUS_CANCELLED: "Cancelado",
  DOWNLOAD_PAUSE: "Pausar",
  DOWNLOAD_RESUME: "Reanudar",
  DOWNLOAD_TASK_PREDOWNLOAD_SUFFIX: "Pre-descarga",
  DOWNLOAD_TASK_EXPAND: "Mostrar detalles",
  DOWNLOAD_TASK_COLLAPSE: "Ocultar detalles",
  DOWNLOAD_TASK_ENGINE: "Motor de descarga",
  DOWNLOAD_TASK_UNKNOWN_SIZE: "Desconocido",
  SETTING_GAME_VERSION_NOT_INSTALLED: "Not installed",
  NOTIFICATION_TASK_COMPLETED: "Tarea completada correctamente",
  NOTIFICATION_TASK_CANCELLED: "Tarea cancelada",
  NOTIFICATION_TASK_FAILED:
    "No se pudo completar la tarea. Consulta el registro para más detalles.",
  NOTIFICATION_TASK_FAILED_TITLE: "Error en la tarea",
  NOTIFICATION_AUTHORIZATION_CANCELLED:
    "La tarea falló porque se canceló la autorización.",
  AUTHORIZATION_PROMPT_HOSTS_HELPER_INSTALL:
    en.AUTHORIZATION_PROMPT_HOSTS_HELPER_INSTALL,
  AUTHORIZATION_PROMPT_HOSTS_HELPER_REREGISTER:
    en.AUTHORIZATION_PROMPT_HOSTS_HELPER_REREGISTER,
  AUTHORIZATION_PROMPT_HOSTS_HELPER_UNINSTALL:
    en.AUTHORIZATION_PROMPT_HOSTS_HELPER_UNINSTALL,
  AUTHORIZATION_PROMPT_TEMPORARY_HOSTS: en.AUTHORIZATION_PROMPT_TEMPORARY_HOSTS,
  AUTHORIZATION_PROMPT_MANAGED_HOSTS: en.AUTHORIZATION_PROMPT_MANAGED_HOSTS,
  AUTHORIZATION_PROMPT_RECONCILE_HOSTS: en.AUTHORIZATION_PROMPT_RECONCILE_HOSTS,
  AUTHORIZATION_PROMPT_REPLACE_LAUNCHER:
    en.AUTHORIZATION_PROMPT_REPLACE_LAUNCHER,
  AUTHORIZATION_PROMPT_REMOVE_QUARANTINE:
    en.AUTHORIZATION_PROMPT_REMOVE_QUARANTINE,
  CHECK_UPDATE_FAILED: "Error al comprobar actualizaciones",
  CHECK_UPDATE_FAILED_DESC: "No se puede conectar al servidor de GitHub ({0})",
  CHECK_GAME_UPDATE_FAILED: "No se pudo comprobar la actualización del juego",
  CHECK_GAME_UPDATE_FAILED_DESC:
    "No se puede conectar con el servidor de actualización. Comprueba tu conexión de red e inténtalo de nuevo.",
  GAME_VERSION_INVALID: "Versión del juego inválida",
  GAME_VERSION_UNREADABLE:
    "No se pudo leer la versión del juego instalada. Es posible que deba reparar o actualizar los archivos del juego.",
};
