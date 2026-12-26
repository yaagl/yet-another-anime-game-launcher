import { zh_CN } from "./zh_CN";

export const en: typeof zh_CN = {
  CHECKING_GAME: "Checking game",
  RESUME: "Resume",
  PAUSE: "Pause",
  PAUSING: "Pausing…",
  PAUSED: "Paused",
  TIME_REMAINING: "{0}s remaining",
  CONTENT_LANG_ID: "en-us",
  LAUNCH: "Launch Game",
  INSTALL: "Download",
  UPDATING: "Updating",
  DOWNLOADING: "Downloading",
  FIXING_FILES: "Fixing game files {0}/{1}",
  PATCHING: "Patching game files",
  GAME_RUNNING: "Game is running (DO NOT CLOSE THE LAUNCHER)",
  REVERT_PATCHING: "Reverting patches",
  SCANNING_FILES: "Checking game file integrity. Completed files {0}/{1}",
  DOWNLOADING_ENVIRONMENT: "Downloading environment files",
  DOWNLOADING_ENVIRONMENT_SPEED: "Downloading environment files ({0}/s)",
  EXTRACT_ENVIRONMENT: "Extracting environment",
  CONFIGURING_ENVIRONMENT: "Configuring environment",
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

  NEW_VERSION_AVAILABLE: "A new update is available",
  NEW_VERSION_AVAILABLE_DESC:
    "Would you like to update launcher to version {0}?\n Changes:\n{1}",

  DOWNLOADING_UPDATE_FILE: "Downloading update files",

  UPGRADE_FUNCTION_TBD: "Currently, updating is not implemented.",

  DECOMPRESS_FILE_PROGRESS: "Decompressing files",
  ALLOCATING_FILE: "Allocating files on disk",
  DOWNLOADING_FILE_PROGRESS: "Downloading file: {0} ({2}/{3}) {1}/s",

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
  SETTING_TURN_OFF_AC_PATCH: "Turn off the AC patch",
  SETTING_CUSTOM_RESOLUTION: "Custom resolution",
  SETTING_SAVE: "Save",
  SETTING_CANCEL: "Cancel",

  SETTING_CHECK_INTEGRITY: "Check Integrity",
  SETTING_GAME_INSTALL_DIR: "Game Installation Directory",
  // 0.0.27
  SETTING_WINE_VERSION_CONFIRM: "Click here to confirm the change.",
  SETTING_QUICK_ACTIONS: "Quick Actions",
  SETTING_GENERAL: "General",
  SETTING_GAME: "Game",
  LANGUAGE_LOCALE_NAME: "English",
  SETTING_UI_LOCALE: "Launcher UI Language",
  SETTING_RESTART_TO_TAKE_EFFECT: "This will take effect after restart.",
  SETTING_OPEN_CMD: "Launch Wine Command Line Tool",
  SETTING_OPEN_GAME_INSTALL_DIR: "Open Game Install Directory",
  SETTING_OPEN_YAAGL_DIR: "Open YAAGL Data Directory",
  SETTING_YAAGL_VERSION: "YAAGL Version",

  SETTING_FPS_UNLOCK: "Unlock FPS Limit",
  SETTING_FPS_UNLOCK_DEFAULT: "Disabled",

  SETTING_ADVANCED: "Advanced",
  SETTING_ADVANCED_ALERT:
    "DO NOT CHANGE ANYTHING, unless you know what you are doing.",
  SETTING_ADVANCED_VISIBLE: "Advanced settings are now available.",

  NO_ENOUGH_DISKSPACE: "Not enough free space on disk.",
  NO_ENOUGH_DISKSPACE_DESC:
    "At least {0}GiB ({1}GB) of freespace is required on your disk.",

  UPDATE: "Update Game",
  GAME_VERSION_TOO_OLD_DESC:
    "Your current game version ({0}) is too old to update incrementally. Please re-install the game.",

  PREDOWNLOAD_READY: "Pre-download {0}",

  COMMUNITY_WARNING: "Community Warning",
  COMMUNITY_WINE_ALERT:
    "The current selection is the Community version, this version is not officially supported, please do not report any issues",

  SETTING_BLOCK_NET: "Launch Fix(block hosts)",
  SETTING_TIMEOUT_FIX: "Timeout Fix",
  SETTING_D3D12: "DirectX 12 (D3DMetal)",
  SETTING_D3D12_RUN:
    "Run with DX12 (macOS 27 recommended, not recommended for 16GB or less RAM users)",
  SETTING_CROSSARCH: "Apple CrossArchitecture",
  SETTING_CROSSARCH_RUN:
    "Run x64 code with Apple CrossArchitecture instead of FEX (supported Wine versions only)",
  SETTING_LICENSES: "Licenses",
  SETTING_ENABLE_HDR: "Enable HDR",

  SETTING_PROXY_ENABLED: "Enable HTTP Proxy",
  SETTING_PROXY_HOST: "HTTP Proxy Host",
  SETTING_PROXY_DESC:
    "The proxy only applies to the game, not to the whole launcher.",

  SETTING_TURN_ON_STEAM_PATCH: "Enable Steam Patch",

  UPDATE_PROMPT_IGNORE: "Ignore Update",
  SETTING_CHECK_UPDATE: "Check for YAAGL Updates",
  ALREADY_LATEST_VERSION: "You are already using the latest version.",
  D3DMETAL_LICENSE_TITLE: "Game Porting Toolkit {0} License agreement",
  D3DMETAL_LICENSE_LOADING: "Downloading and verifying the license…",
  D3DMETAL_LICENSE_ERROR:
    "Could not load or verify the license. Installation has not started.",
  D3DMETAL_LICENSE_RETRY: "Retry",
  D3DMETAL_LICENSE_ACKNOWLEDGE:
    "I have read and agree to Apple's software license agreement.",
  D3DMETAL_LICENSE_ACCEPT: "Agree and install",

  UPDATE_LAUNCHER: "Update Launcher",
  GAME_VERSION_INVALID: "Game version invalid",
  GAME_VERSION_UNREADABLE:
    "Failed to read the installed game version. You may need to repair or update your game files.",
  GAME_VERSION: "Game Version: ",
  SETTING_APPLY_RECOMMENDED_SETTINGS: "Apply Recommended Settings",
  SETTING_RECOMMENDED_SETTINGS_APPLIED: "Recommended settings applied!",
  SETTING_RECOMMENDED_SETTINGS_APPLIED_DESC:
    "Please close and restart Yaagl to apply changes.",
  SETTING_UNINSTALL_YAAGL: "Uninstall Yaagl Completely",
  SETTING_UNINSTALL_YAAGL_DESC:
    "Are you sure you want to completely uninstall Yaagl? This will delete all configuration, Wine prefixes, and data. Your game files will NOT be deleted. Yaagl will close immediately and delete its data. Please remember to manually delete the Yaagl .app from your Applications folder afterwards.",
  SETUP_TITLE: "Initial Setup",
  SETUP_DESC:
    "Choose how you would like to configure the Wine environment before downloading.",
  SETUP_RECOMMENDED: "Recommended Settings",
  SETUP_CUSTOM: "Custom Settings",
  SETUP_CONTINUE: "Continue",
  FORCE_CLOSE: "Force Close",
  SETTING_DXMT_MAX_FRAMERATE: "Custom Monitor Refresh Rate (Hz)",
  SETTING_DXMT_MAX_FRAMERATE_DESC:
    "Enable and enter your monitor's refresh rate (e.g. 144 for a 144Hz display) if your FPS is capped below 60.",
  SETTING_GAME_CONTROLLER_FIX:
    "Game Controller Fix (may not work for all controllers)",
  SETTING_GAME_RUNNING_NOTICE:
    "The game is currently running. Changes to settings will only take effect after the game is fully closed and started again. Some actions are unavailable while the game is running.",
  CLOSE_LAUNCHER_CONFIRM_TITLE: "Close Launcher?",
  CLOSE_LAUNCHER_GAME_RUNNING_DESC:
    "The game is currently running. Closing the launcher now will prevent game patches from being reverted until the next time you open the launcher. Are you sure you want to close it?",
  CLOSE_LAUNCHER_BUSY_DESC:
    "An operation is currently in progress. Closing the launcher now may leave files in an incomplete state. Are you sure you want to close it?",
  SETTING_COPY_LOGS: "Copy Logs",
  SETTING_COPY_LOGS_LAUNCHER: "Launcher",
  SETTING_COPY_LOGS_GAME: "Game",
  SETTING_COPY_LOGS_SUCCESS: "Logs copied to clipboard",
  SETTING_COPY_LOGS_SUCCESS_DESC: "Copied {0}. Paste with ⌘V to share.",
  SETTING_COPY_LOGS_EMPTY: "No log files found.",
  SETTING_COPY_LOGS_FAILED: "Failed to copy logs",
  SETTING_GAME_LAUNCH_ARGS: "Custom Launch Arguments",
  SETTING_GAME_LAUNCH_ARGS_DESC:
    "Extra command-line arguments passed to the game executable (leave empty for default), such as -job-worker-count 6 or -monitor 1.",
};
