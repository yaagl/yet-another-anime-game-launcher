import { zh_CN } from "./zh_CN";

export const en: typeof zh_CN = {
  CONTENT_LANG_ID: "en-us",
  SERVER_LABEL_CN: "CN",
  SERVER_LABEL_GLOBAL: "Global",
  SERVER_LABEL_UNI: "Universal",
  BOOT_INITIALIZING: "Initializing",
  BOOT_LOADING_LOCAL_SETTINGS: "Loading local settings",
  BOOT_CHECKING_NETWORK: "Checking network connection",
  BOOT_STARTING_DOWNLOAD_SERVICE: "Starting download service",
  BOOT_CHECKING_LAUNCHER_UPDATE: "Checking for launcher updates",
  BOOT_CHECKING_WINE_ENVIRONMENT: "Checking Wine environment",
  BOOT_PREPARING_WINE_ENVIRONMENT: "Preparing Wine environment",
  BOOT_INITIALIZING_RUNTIME: "Initializing runtime environment",
  BOOT_INITIALIZING_GAME_CLIENT: "Loading game channel configuration",
  BOOT_COMPLETE: "Initialization complete",
  BOOT_ENTERING_MAIN_SCREEN: "Entering main screen",
  BOOT_INITIALIZATION_FAILED: "Initialization failed",
  LAUNCH: "Launch Game",
  INSTALL: "Install Game",
  CONTINUE_INSTALL: "Continue Install",
  UPDATING: "Updating",
  DOWNLOADING: "Downloading",
  DOWNLOAD_PAUSED: "Download Paused",
  PAUSE_DOWNLOAD: "Pause Download",
  RESUME_DOWNLOAD: "Resume Download",
  CANCEL_DOWNLOAD: "Cancel download",
  DOWNLOAD_PROGRESS: "Download Progress",
  DOWNLOAD_FILE: "File",
  DOWNLOAD_FILE_INDEX: "File Progress",
  DOWNLOADED: "Downloaded",
  DOWNLOAD_SPEED: "Speed",
  PROGRESS: "Progress",
  PROCESSING: "Processing…",
  FORCE_QUIT_GAME: "Force quit",
  FIXING_FILES: "Fixing game files {0}/{1}",
  REPAIRING_FILES: "Repairing files",
  CHECKING_EXISTING_FILES: "Checking existing files",
  PATCHING_FILE_PROGRESS:
    "Patching files: {0}/{1}, current file {2}{3}, {4}s elapsed",
  CHECKING_DOWNLOAD_FILES:
    "Checking existing files and calculating download size: {0}/{1}, {2}{3}, {4}s elapsed",
  PATCHING: "Patching game files",
  GAME_STARTING: "Starting game",
  GAME_CRASHED: "Game crash detected",
  GAME_CRASHED_DESC:
    "Please check whether the current game environment and launch settings are correct.",
  GAME_CRASHED_IGNORE: "Ignore",
  GAME_CRASHED_SETTINGS: "Go to game settings",
  RUNTIME_REPLACEMENT_ERROR: "Runtime replacement file error",
  RUNTIME_REPLACEMENT_ERROR_DESC:
    "The launcher could not validate a temporary replacement file before starting the game. Check the error below and update the replacement path in game settings.",
  GAME_RUNNING: "Game is running",
  GAME_RECOVERING: "Recovering",
  GAME_RUNNING_CLOSE_TITLE: "Game is still running",
  GAME_RUNNING_CLOSE_DESC:
    "The game has not exited yet. Close the game and wait for recovery to finish before exiting the launcher?",
  GAME_RUNNING_CLOSE_EXIT: "Close game, recover, and exit",
  DOWNLOAD_RUNNING_CLOSE_TITLE: "Download in progress",
  DOWNLOAD_RUNNING_CLOSE_DESC:
    "A download task is currently in progress. Do you want to exit the launcher?\n\nExiting now will interrupt the download and may leave incomplete files corrupted.",
  DOWNLOAD_RUNNING_CLOSE_EXIT: "Exit",

  REVERT_PATCHING: "Reverting patches",
  SCANNING_FILES: "Checking game file integrity. Completed files {0}/{1}",
  CHECKING_GAME_INTEGRITY: "Checking game file integrity",
  DOWNLOADING_ENVIRONMENT: "Downloading environment files",
  DOWNLOADING_ENVIRONMENT_SPEED:
    "Downloading environment files ({1}/{2}, {3}, {0})",
  EXTRACT_ENVIRONMENT: "Extracting environment",
  EXTRACTING: "Extracting",
  CONFIGURING_ENVIRONMENT: "Configuring environment",
  ENVIRONMENT_CONFIGURING: "Configuring Environment",
  UNINSTALLING_ENVIRONMENT: "Uninstalling Wine",
  RESTART_TO_INSTALL: "Restart the program",
  PATH_INVALID: "Path is invalid",
  PLEASE_SELECT_A_DIR: "Please select a path",
  PATH_INVALID_ASCII_ONLY:
    "Please ensure that the path only contains ASCII characters.",
  PATH_INVALID_FORBIDDEN_DIR:
    'Please choose a path that is not inside "Desktop", "Downloads" or "Documents"',
  NOT_SUPPORTED_YET: "Unsupported feature",
  PLEASE_WAIT_FOR_LAUNCHER_UPDATE:
    "The launcher does not currently support version {0}. Please wait for further updates.",
  UNSUPPORTED_VERSION: "Unsupported version",
  SELECT_INSTALLATION_DIR:
    "Please select the game installation directory.\nIf you have already installed the game, select where the game executable file is located.",
  CANT_OPEN_GAME_FILE: "Failed to access game files.",
  CANT_OPEN_GAME_FILE_DESC:
    "The launcher failed to access the game files.\nPlease adjust the game installation directory after this dialog.\n\nIf this dialog appears repeatedly, please ensure that the launcher has the permission to access the game directory.",
  GAME_DIR_CHANGED: "The path to the game directory has changed.",
  GAME_DIR_CHANGED_DESC:
    "You have changed your game path. This operation is unsupported, but you can adjust this later.",
  GAME_VERSION: "Game Version",

  NEW_VERSION_AVAILABLE: "A new update is available",
  NEW_VERSION_AVAILABLE_DESC:
    "Would you like to update launcher to version {0}?\n Changes:\n{1}",

  DOWNLOADING_UPDATE_FILE: "Downloading update files",

  UPGRADE_FUNCTION_TBD: "Currently, updating is not implemented.",

  DECOMPRESS_FILE_PROGRESS: "Decompressing files",
  ALLOCATING_FILE: "Allocating files on disk",
  DOWNLOADING_FILE_PROGRESS: "Downloading file: {0} ({2}/{3}, {4}) {1}",

  BACKUP_USER_DATA: "Backing up user data",
  RECOVER_BACKUP_USER_DATA: "Recovering backup",

  INSTALL_DONE: "Done",

  RELAUNCH_REQUIRED: "Launcher restart required",
  RELAUNCH_REQUIRED_DESC:
    "The launcher will restart to complete the wine installation.",

  SETTING: "Settings",
  SETTING_WINE_VERSION: "Wine Distribution",
  SETTING_ASYNC_DXVK: "DXVK Asynchronous Shader Compiling",
  SETTING_ENABLED: "Enabled",
  SETTING_DXVK_HUD: "DXVK HUD",
  SETTING_DXVK_HUD_NONE: "None",
  SETTING_DXVK_HUD_FPS: "FPS only",
  SETTING_DXVK_HUD_ALL: "Everything",
  SETTING_MTL_HUD: "Metal HUD",
  SETTING_RETINA: "Retina Mode",
  SETTING_LEFT_CMD: "Map left CMD to CTRL",
  SETTING_CONTROLS: "Controls",
  SETTING_GAME_CONTROLLER_FIX: "Game controller fix",
  SETTING_GAME_CONTROLLER_FIX_DESC:
    "Makes Wine detect controllers through SDL instead of raw HID. Try it when a controller is not detected or its buttons misbehave; it may not work for every controller.",
  SETTING_TURN_OFF_AC_PATCH: "Turn off the AC patch",
  SETTING_CUSTOM_RESOLUTION: "Custom resolution",
  SETTING_DISPLAY_MODE: "Game display mode",
  SETTING_DISPLAY_MODE_FULLSCREEN: "Fullscreen",
  SETTING_DISPLAY_MODE_WINDOWED: "Windowed",
  SETTING_WINDOW_RESOLUTION: "Window resolution",
  SETTING_USE_D3D12: "Enable DirectX 12",
  SETTING_USE_D3D12_DESC: "Launch the game with DirectX 12 enabled.",
  SETTING_NAP_METALFX: "Enable MetalFX",
  SETTING_NAP_METALFX_DESC:
    "Use MetalFX instead of DLSS, with ray tracing support.",
  SETTING_NAP_D3D12_REQUIREMENTS:
    "DirectX 12 requires a D3DMetal Wine runtime or Game Porting Toolkit. Switch to a D3DMetal runtime in the Wine environment.",
  SETTING_NAP_METALFX_DXMT_NOTE:
    "Provided by the nvngx bridge bundled with the DXMT runtime; nothing else to install.",
  SETTING_NAP_METALFX_RUNTIME_NOTE:
    "Provided by the nvngx-on-metalfx bridge shipped with the Wine runtime; the bundled D3DMetal runtime already includes it.",
  SETTING_SAVE: "Save",
  SETTING_CANCEL: "Cancel",

  SETTING_CHECK_INTEGRITY: "Check Integrity",
  SETTING_GAME_INSTALL_DIR: "Game Installation Directory",
  SETTING_CHANGE_GAME_INSTALL_DIR: "Change",
  SETTING_GAME_DIR_SIZE: "Size: {0}",
  SETTING_GAME_DIR_SIZE_NOT_SET: "Not set",
  SETTING_UNINSTALL_GAME: "Uninstall game",
  SETTING_UNINSTALL_GAME_CONFIRM:
    "This will empty the following game folder and cannot be undone:\n{0}\n\nContinue?",
  SETTING_UNINSTALL_SCREENSHOTS_NOTICE:
    "Note: uninstalling will also delete all game screenshots.",
  // 0.0.27
  SETTING_WINE_VERSION_CONFIRM: "Click here to confirm the change.",
  SETTING_WINE_VERSION_UPDATE_BUSY:
    "Wine environment updates are unavailable while a task, download, or game is running.",
  SETTING_QUICK_ACTIONS: "Quick Actions",
  SETTING_APPLY_RECOMMENDED_LAUNCH_SETTINGS:
    "Apply Recommended Launch Settings",
  SETTING_USE_RECOMMENDED_WINE: "Use Recommended Wine",
  SETTING_RECOMMENDED_WINE_SWITCHES_GLOBAL:
    "This switches the launcher’s global Wine version.",
  SETTING_RECOMMENDED_WINE_VERSIONS: "Current: {0}. Recommended: {1}.",
  SETTING_GENERAL: "General",
  SETTING_DOWNLOAD: "Download",
  SETTING_GAME: "Game",
  SETTING_VIDEO: "Video",
  SETTING_GLOBAL: "Global Settings",
  SETTING_GAME_WINE_UNSAVED:
    "The Wine settings have unsaved changes that will be lost. Leave anyway?",
  SETTING_GAME_WINE_ENABLE: "Enable a separate Wine environment",
  SETTING_GAME_WINE_ENABLE_DESC:
    "Create and pin a dedicated Wine prefix for this game; when off it follows the global Wine and prefix.",
  SETTING_GAME_WINE_AUTO: "Automatic",
  SETTING_GAME_WINE: "Custom Game Wine",
  SETTING_GAME_WINE_REMOVE_PREFIX: "Remove game Wine environment",
  SETTING_GAME_WINE_REMOVE_PREFIX_DESC:
    "The game is back on the global environment. Delete its own Wine prefix to free disk space (data was synced back when switching).",
  SETTING_GAME_WINE_MIGRATE: "Migrate existing data",
  SETTING_GAME_WINE_MIGRATE_DESC:
    "When this game gets its own Wine prefix for the first time, copy the current prefix so in-game settings and device data are kept.",
  SETTING_GAME_WINE_PREPARE_FAILED:
    "Failed to prepare the Wine environment. The previous selection was kept.",
  SETTING_GAME_WINE_SHARED: "Follow Global",
  SETTING_GAME_WINE_DESC:
    "Choose a downloaded Wine version for this game only; 'Follow Global' uses the launcher-wide Wine.",
  LANGUAGE_LOCALE_NAME: "English",
  SETTING_DISABLE_VIDEO_BACKGROUND: "Disable Video Background",
  SETTING_DISABLE_VIDEO_BACKGROUND_DESC:
    "Turn off the animated video background on the launcher home page and show the static background image instead.",
  SETTING_UI_LOCALE: "Launcher UI Language",
  SETTING_APPEARANCE_MODE: "Appearance",
  SETTING_APPEARANCE_LIGHT: "Light",
  SETTING_APPEARANCE_DARK: "Dark",
  SETTING_APPEARANCE_SYSTEM: "System",
  SETTING_APPEARANCE_SAVE_FAILED: "Could not save the appearance setting",
  SETTING_THEME_COLOR: "Launcher Theme Color",
  SETTING_THEME_COLOR_CUSTOM: "Custom Color",
  SETTING_RESTART_TO_TAKE_EFFECT: "This will take effect after restart.",
  SETTING_OPEN_CMD: "Launch Wine Command Line Tool",
  SETTING_OPEN_WINE_CMD: "Open Wine Command Line",
  SETTING_OPEN_WINECFG: "Open Winecfg",
  SETTING_RESET_WINE_ENV: "Reset Wine Environment",
  SETTING_OPEN_GAME_INSTALL_DIR: "Open Game Install Directory",
  SETTING_OPEN_YAAGL_DIR: "Open YAAGLM Data Directory",
  SETTING_YAAGL_VERSION: "YAAGLM Version",

  SETTING_VSYNC_DISABLE: "Disable VSync",
  SETTING_DXMT_MAX_FRAMERATE: "Custom Monitor Refresh Rate (Hz)",
  SETTING_DXMT_MAX_FRAMERATE_DESC:
    "When off, use the detected display refresh rate. Turn on to enter a refresh rate manually. Enter 0 to disable the DXMT frame rate override.",
  SETTING_PREFERRED_MAX_FPS_RESET: "Reset",
  SETTING_METALFX_DXMT_ONLY: "Only works with a DXMT Wine",
  SETTING_METALFX_UPSCALE: "MetalFX Spatial Upscaling",
  SETTING_METALFX_FACTOR: "Factor",

  SETTING_ADVANCED: "Advanced",
  SETTING_ADVANCED_ALERT:
    "Advanced settings may violate the game's Terms of Service and risk account ban. Do not modify unless necessary.",
  SETTING_ADVANCED_VISIBLE: "Advanced settings are now available.",
  SETTING_ENABLE_ADVANCED: "Enable advanced settings",
  SETTING_OPEN_SHADERS_FOLDER: "Open Shaders Folder",

  NO_ENOUGH_DISKSPACE: "Not enough free space on disk.",
  NO_ENOUGH_DISKSPACE_DESC:
    "At least {0}GiB ({1}GB) of freespace is required on your disk.",

  UPDATE: "Update Game",

  LAUNCH_WITHOUT_UPDATE: "Launch Without Updating",
  GAME_VERSION_TOO_OLD_DESC:
    "Your current game version ({0}) is too old to update incrementally. Please re-install the game.",

  PREDOWNLOAD_READY: "{0} pre-download {1}",
  PREDOWNLOAD_BUTTON: "Pre-download {0}",
  DOWNLOAD_TASK_CHECK_INTEGRITY: "Check game integrity ({0})",
  DOWNLOAD_TASK_ACTION_INSTALL: "Install",
  DOWNLOAD_TASK_ACTION_UPDATE: "Update",
  DOWNLOAD_TASK_ACTION_CONTINUE: "Continue install",
  DOWNLOAD_TASK_ACTION_PREDOWNLOAD: "Pre-download",
  DOWNLOAD_TASK_ACTION_INTEGRITY: "Check integrity",
  DOWNLOAD_TASK_ACTION_ENVIRONMENT: "Initialize environment",
  DOWNLOAD_TASK_IN_PROGRESS: "{0}",
  DOWNLOAD_TASK_IN_PROGRESS_VERSION: "{0} {1}",
  PREDOWNLOAD_DONE: "Preloaded",
  SETTING_PREDOWNLOAD: "Pre-download",
  SETTING_PREDOWNLOAD_VERSION: "Current pre-download version: {0}",
  SETTING_PREDOWNLOAD_SIZE: "Space used: {0}",
  SETTING_DELETE_PREDOWNLOAD: "Delete pre-download resources",

  COMMUNITY_WARNING: "Community Warning",
  COMMUNITY_WINE_ALERT:
    "The current selection is the Community version, this version is not officially supported, please do not report any issues",

  SETTING_BLOCK_NET: "Temporarily block network via hosts",
  SETTING_BLOCK_NET_ENABLED: "Enabled",
  SETTING_BLOCK_NET_URL: "URL to block",
  SETTING_BLOCK_NET_DELETE: "Delete",
  SETTING_BLOCK_NET_ADD: "Add row",
  SETTING_BLOCK_NET_DURATION: "Block duration (seconds)",
  SETTING_LAUNCHER_DATA: "Launcher Data",
  SETTING_LAUNCHER_DATA_UNAVAILABLE:
    "The launcher could not identify its Application Support folder.",
  SETTING_OPEN_LAUNCHER_DATA_IN_FINDER: "Open in Finder",
  SETTING_CLEAR_LAUNCHER_DATA: "Clear Launcher Data",
  SETTING_CLEAR_LAUNCHER_DATA_CONFIRM:
    "Move this folder to the Trash?\n\n{0}\n\nThis moves the current channel’s settings, logs, caches, and local Wine environment to the Trash. The launcher will quit. You may need to locate your games again when you reopen it.",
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
  SETTING_TIMEOUT_FIX: "Enable Wine timeout workaround",
  SETTING_WORKAROUND4_PICK: "Choose file...",
  SETTING_RUNTIME_REPLACEMENT_PICK_TOOLTIP: "Select button",
  SETTING_RUNTIME_REPLACEMENT_TITLE: "Replace files while the game runs",
  SETTING_RUNTIME_REPLACEMENT_DESC:
    "Before launch, the selected files are copied over the target files in the game directory and kept in place while the game runs. The originals are restored after the game exits.",
  SETTING_RUNTIME_REPLACEMENT_HEADER_ENABLED: "Enabled",
  SETTING_RUNTIME_REPLACEMENT_HEADER_TARGET: "File to replace",
  SETTING_RUNTIME_REPLACEMENT_HEADER_REPLACEMENT: "Replacement file",
  SETTING_RUNTIME_REPLACEMENT_HEADER_DELETE: "Delete",
  SETTING_RUNTIME_REPLACEMENT_ROW_ENABLED: "Enable row {0}",
  SETTING_RUNTIME_REPLACEMENT_PICK_TARGET: "Pick the file to replace",
  SETTING_RUNTIME_REPLACEMENT_PICK_REPLACEMENT: "Pick the replacement file",
  SETTING_RUNTIME_REPLACEMENT_DELETE_ROW: "Delete this row",
  SETTING_RUNTIME_REPLACEMENT_ADD_ROW: "Add row",
  SETTING_CUSTOM_ENVIRONMENT_VARIABLES_TITLE: "Custom environment variables",
  SETTING_CUSTOM_ENVIRONMENT_VARIABLES_DESC:
    "Add custom environment variables to the Wine process when launching the game.",
  SETTING_CUSTOM_ENVIRONMENT_VARIABLES_HEADER_ENABLED: "Enabled",
  SETTING_CUSTOM_ENVIRONMENT_VARIABLES_HEADER_KEY: "Environment variable key",
  SETTING_CUSTOM_ENVIRONMENT_VARIABLES_HEADER_VALUE: "Value",
  SETTING_CUSTOM_ENVIRONMENT_VARIABLES_HEADER_DELETE: "Delete",
  SETTING_CUSTOM_ENVIRONMENT_VARIABLES_ROW_ENABLED:
    "Enable environment variable row {0}",
  SETTING_CUSTOM_ENVIRONMENT_VARIABLES_DELETE_ROW: "Delete this row",
  SETTING_CUSTOM_ENVIRONMENT_VARIABLES_ADD_ROW: "Add row",
  SETTING_RUNTIME_REPLACEMENT_RESTORE_ALL: "Restore all backups now",
  SETTING_LICENSES: "Licenses",
  SETTING_ENABLE_HDR: "Enable HDR",

  SETTING_PROXY_ENABLED: "Enable HTTP proxy for the game",
  SETTING_PROXY_HOST: "HTTP Proxy Host",
  SETTING_PROXY_DESC:
    "Used for the game process network traffic, not launcher downloads. http:// is used when no protocol is provided.",

  SETTING_TURN_ON_STEAM_PATCH: "Enable Steam Patch",

  UPDATE_PROMPT_IGNORE: "Ignore Update",
  SETTING_CHECK_UPDATE: "Check for YAAGLM Updates",
  SETTING_CHECK_GAME_UPDATE: "Check for Game Updates",
  SETTING_GAME_UPDATE_AVAILABLE: "New game version available",
  SETTING_GAME_UPDATE_AVAILABLE_DESC:
    "A new version of the game is available. Install now?",
  SETTING_CONFIRM_INSTALL: "Confirm Install",
  SETTING_CANCEL_INSTALL: "Cancel Install",
  CANCEL_UPDATE: "Cancel update",
  ALREADY_LATEST_VERSION: "You are already using the latest version.",
  AHEAD_OF_LATEST_TITLE: "Ahead of the latest release",
  AHEAD_OF_LATEST_JOKE:
    "While the official release is still drip-feeding updates 🐌, you\u2019re already on the next generation 🚀. Keep it low-key \u2014 don\u2019t spoil it 🤫.",
  D3DMETAL_LICENSE_TITLE: "Game Porting Toolkit 4.0 beta 2 License agreement",
  D3DMETAL_LICENSE_LOADING: "Downloading and verifying the license…",
  D3DMETAL_LICENSE_ERROR:
    "Could not load or verify the license. Installation has not started.",
  D3DMETAL_LICENSE_RETRY: "Retry",
  D3DMETAL_LICENSE_ACKNOWLEDGE:
    "I have read and agree to Apple's software license agreement.",
  D3DMETAL_LICENSE_ACCEPT: "Agree and install",
  D3DMETAL_LICENSE_REQUIREMENTS:
    "Experimental runtime for Apple silicon and macOS 26 or later.",

  UPDATE_LAUNCHER: "Update Launcher",
  INIT_ENVIRONMENT: "Initialize Environment",
  INIT_ENVIRONMENT_TITLE: "Initialize Runtime Environment",
  INIT_ENVIRONMENT_DESC:
    "The Wine runtime environment must be initialized before installing or launching the game. You can skip this now and initialize it later.",
  INIT_ENVIRONMENT_CONFIRM_DESC:
    "This initialization will install and enable the following Wine version:\n{0}",
  INIT_ENVIRONMENT_CUSTOM_WINE: "Custom Wine Version",
  INIT_ENVIRONMENT_WINE_VERSION: "Wine Version",
  WINE_MISSING_TITLE: "Selected Wine is unavailable",
  WINE_MISSING_DESC:
    "The Wine currently selected by the launcher ({0}) is no longer available. It may have been uninstalled, or this build no longer ships it. Pick or install another version in Wine settings.",
  WINE_MISSING_SETTINGS: "Open Wine Settings",
  SKIP: "Skip",
  DONT_REMIND_AGAIN: "Don't remind again",
  SETTING_WINE_STATUS: "Wine Status",
  SETTING_WINE_ENV_INITIALIZED: "Initialized",
  SETTING_WINE_ENV_NOT_INITIALIZED: "Not initialized",
  SETTING_WINE_STATUS_INSTALLED: "Installed",
  SETTING_WINE_STATUS_NOT_INSTALLED: "Not installed",
  SETTING_WINE_STATUS_ENABLED: "Enabled",
  SETTING_WINE_INSTALL: "Install and Enable",
  SETTING_WINE_ENABLE: "Enable",
  SETTING_WINE_UNINSTALL: "Uninstall",
  SETTING_WINE_ENABLED: "Wine Enabled",
  SETTING_WINE_UNINSTALLED: "Wine Uninstalled",
  SETTING_WINE_UNINSTALL_CONFIRM_TITLE: "Uninstall Wine",
  SETTING_WINE_UNINSTALL_CONFIRM_DESC: "Confirm delete?",
  SETTING_WINE_UNINSTALL_CONFIRM: "Confirm Uninstall",
  SETTING_WINE_INSTALL_INITIALIZES_ENVIRONMENT:
    "The runtime environment has not been initialized yet. Installing this Wine version will also initialize the environment and enable this version.",
  SETTING_WINE_PREFIX_PATH: "Wine Prefix Path",
  SETTING_WINE_SELECT_BINARY: "Select a Wine or wine64 executable",
  SETTING_WINE_BINARY_FILE: "Wine executable",
  SETTING_WINE_INVALID_BINARY:
    "The selected file is not a valid Wine executable.",
  SETTING_WINE_CUSTOM_NAME: "Custom Wine",
  SETTING_WINE_TABLE_VERSION: "Version",
  SETTING_WINE_TABLE_STATUS: "Status",
  SETTING_WINE_TABLE_ACTION: "Actions",
  SETTING_WINE_SOURCE_OFFICIAL: "Official",
  SETTING_WINE_SOURCE_LOCAL: "Local",
  SETTING_WINE_SOURCE_SYSTEM: "System",
  SETTING_WINE_DOWNLOADING: "Downloading",
  SETTING_WINE_EXTRACTING: "Extracting",
  SETTING_WINE_EDIT: "Edit",
  SETTING_WINE_REMOVE: "Remove",
  SETTING_WINE_DOWNLOADED: "Downloaded Wine",
  SETTING_WINE_AVAILABLE: "Available Wine",
  SETTING_WINE_ADD_LOCAL: "+ Add",
  SETTING_WINE_EDIT_LOCAL_TITLE: "Edit local Wine",
  SETTING_WINE_LOCAL_NAME: "Name",
  SETTING_WINE_BINARY_PATH: "Wine executable path",
  SETTING_WINE_GLOBAL: "Global Wine",
  SETTING_WINE_BINARY_ROOT: "Wine runtime location",
  SETTING_WINE_BINARY_ROOT_LAUNCHER: "Launcher data directory",
  SETTING_WINE_BINARY_ROOT_SHARED: "Shared directory (~/.local/yaaglm-wines)",
  SETTING_WINE_BINARY_ROOT_CUSTOM: "Custom",
  SETTING_WINE_BINARY_ROOT_CHOOSE: "Choose directory",
  SETTING_WINE_BINARY_ROOT_HINT:
    "Installed versions stay where they are. Later downloads are saved here.",
  SETTING_WINE_BINARY_ROOT_INVALID:
    "The selected directory cannot be used. The location was not changed.",
  SETTING_OPEN: "Open",
  LOG_VIEWER_TITLE: "Live Logs",
  LOG_VIEWER_EMPTY: "No logs yet",
  LOG_VIEWER_OPEN_HINT: "Click to view live logs",
  LOG_VIEWER_OPEN_ACTION: "View Live Logs",
  LOG_VIEWER_OPEN_FILE: "Open Log File",
  LOG_VIEWER_FOLLOW_SCROLL: "Follow scroll",
  LOG_VIEWER_THEME_TO_LIGHT: "Switch to light theme",
  LOG_VIEWER_THEME_TO_DARK: "Switch to dark theme",
  LOG_VIEWER_COPY: "Copy Logs",
  LOG_VIEWER_TAB_LAUNCHER: "Launcher",
  LOG_VIEWER_TAB_GAME: "Game Debug",
  LOG_VIEWER_MONITORED: "Monitored files",
  LOG_VIEWER_PICK_FILE: "Add Log File",
  LOG_VIEWER_PICK_FAILED: "Unable to add the selected log file.",
  LOG_VIEWER_CLOSE_TAB: "Close",
  LOG_VIEWER_REOPEN_TAB: "Open",
  LOG_VIEWER_NO_MONITORED_FILES: "No game logs are being monitored",
  LOG_VIEWER_GAME_EMPTY: "No game debug logs yet",
  LOG_VIEWER_OPEN_FAILED: "Unable to open the log window",
  LOG_VIEWER_JUMP: "Jump to latest",
  LICENSE_VIEW_ONLINE: "View Online",
  SETTING_GITHUB_ACCELERATED_PREFIX: "Use GitHub acceleration prefix",
  SETTING_GITHUB_ACCELERATED_PREFIX_URL: "GitHub acceleration prefix URL",
  SETTING_GITHUB_ACCELERATED_PREFIX_TEST: "Test",
  SETTING_GITHUB_ACCELERATED_PREFIX_TESTING: "Testing...",
  SETTING_GITHUB_ACCELERATED_PREFIX_CONNECTED: "Connected",
  SETTING_GITHUB_ACCELERATED_PREFIX_FAILED: "Connection failed",
  SETTING_GITHUB_ACCELERATED_PREFIX_INVALID: "Invalid URL",
  SETTING_AUTO_UPDATE: "Check for launcher updates automatically",
  SETTING_AUTO_UPDATE_DEV_TOOLTIP:
    "Development versions do not support automatic updates",
  SETTING_DOWNLOAD_SERVER: "Download Server",
  SETTING_DOWNLOAD_PROXY: "Enable HTTP proxy for download servers",
  SETTING_DOWNLOAD_PROXY_ENABLED: "Enable download HTTP proxy",
  SETTING_DOWNLOAD_PROXY_DESC:
    "Used for launcher downloads such as Wine, environment components, game files, and updates. http:// is used when no protocol is provided.",
  SETTING_DOWNLOAD_SPEED_LIMIT: "Download speed limit",
  SETTING_DOWNLOAD_SPEED_LIMIT_ENABLED: "Enable download speed limit",
  DOWNLOAD_MANAGER: "Downloads",
  DOWNLOAD_MANAGER_EMPTY: "No active downloads",
  DOWNLOAD_MANAGER_GLOBAL_TASK_WAITING:
    "Environment task in progress; other downloads are paused",
  DOWNLOAD_TASK_ID: "Task ID",
  DOWNLOAD_STATUS_QUEUED: "Queued",
  DOWNLOAD_STATUS_ACTIVE: "Downloading",
  DOWNLOAD_STATUS_VERIFYING: "Verifying",
  DOWNLOAD_STATUS_PAUSED: "Paused",
  DOWNLOAD_STATUS_COMPLETED: "Completed",
  DOWNLOAD_STATUS_ERROR: "Error",
  DOWNLOAD_STATUS_CANCELLED: "Cancelled",
  DOWNLOAD_PAUSE: "Pause",
  DOWNLOAD_RESUME: "Resume",
  DOWNLOAD_TASK_PREDOWNLOAD_SUFFIX: "Pre-download",
  DOWNLOAD_TASK_EXPAND: "Show details",
  DOWNLOAD_TASK_COLLAPSE: "Hide details",
  DOWNLOAD_TASK_ENGINE: "Download engine",
  DOWNLOAD_TASK_UNKNOWN_SIZE: "Unknown",
  SETTING_GAME_VERSION_NOT_INSTALLED: "Not installed",
  NOTIFICATION_TASK_COMPLETED: "Task completed successfully",
  NOTIFICATION_TASK_CANCELLED: "Task cancelled",
  NOTIFICATION_TASK_FAILED: "The task failed. Check the live logs for details.",
  NOTIFICATION_TASK_FAILED_TITLE: "Task failed",
  NOTIFICATION_AUTHORIZATION_CANCELLED:
    "The task failed because authorization was cancelled.",
  AUTHORIZATION_PROMPT_HOSTS_HELPER_INSTALL:
    "Yaaglm needs permission to install or update Hosts Helper. It places a helper and launch daemon in macOS system directories to manage Yaaglm hosts rules.",
  AUTHORIZATION_PROMPT_HOSTS_HELPER_REREGISTER:
    "Yaaglm needs permission to re-register Hosts Helper for this launcher bundle and rotate its authentication token. Other launcher registrations will not be changed.",
  AUTHORIZATION_PROMPT_HOSTS_HELPER_UNINSTALL:
    "Yaaglm needs permission to remove Hosts Helper's registration, system helper, and launch daemon for this launcher bundle.",
  AUTHORIZATION_PROMPT_TEMPORARY_HOSTS:
    "Yaaglm needs permission to temporarily add {0} network rule(s) to /etc/hosts for {1} seconds. The rules will be removed automatically.",
  AUTHORIZATION_PROMPT_MANAGED_HOSTS:
    "Yaaglm needs permission to update Yaaglm-managed network rules in /etc/hosts. It only replaces the Yaaglm-marked section.",
  AUTHORIZATION_PROMPT_RECONCILE_HOSTS:
    "Yaaglm needs permission to remove legacy Yaagl hosts rules and update the Yaaglm-managed section in /etc/hosts.",
  AUTHORIZATION_PROMPT_REPLACE_LAUNCHER:
    "Yaaglm needs permission to replace the launcher application bundle at its installed location. No game files or personal data will be changed.",
  AUTHORIZATION_PROMPT_REMOVE_QUARANTINE:
    "Yaaglm needs permission to remove the macOS quarantine attribute from the downloaded Wine runtime so it can run. No game files will be changed.",
  CHECK_UPDATE_FAILED: "Update check failed",
  CHECK_UPDATE_FAILED_DESC: "Unable to connect to the GitHub server ({0})",
  CHECK_GAME_UPDATE_FAILED: "Check game update failed",
  CHECK_GAME_UPDATE_FAILED_DESC:
    "Cannot connect to update server. Please check your network and try again.",
  GAME_VERSION_INVALID: "Game version invalid",
  GAME_VERSION_UNREADABLE:
    "Failed to read the installed game version. You may need to repair or update your game files.",
};
