import { zh_CN } from "./zh_CN";
import { en } from "@locale/en";

export const fr_FR: typeof zh_CN = {
  CONTENT_LANG_ID: "fr-fr",
  SERVER_LABEL_CN: "CN",
  SERVER_LABEL_GLOBAL: "International",
  SERVER_LABEL_UNI: "Universel",
  BOOT_INITIALIZING: "Initialisation",
  BOOT_LOADING_LOCAL_SETTINGS: "Chargement des paramètres locaux",
  BOOT_CHECKING_NETWORK: "Vérification de la connexion réseau",
  BOOT_STARTING_DOWNLOAD_SERVICE: "Démarrage du service de téléchargement",
  BOOT_CHECKING_LAUNCHER_UPDATE: "Vérification des mises à jour du launcher",
  BOOT_CHECKING_WINE_ENVIRONMENT: "Vérification de l'environnement Wine",
  BOOT_PREPARING_WINE_ENVIRONMENT: "Préparation de l'environnement Wine",
  BOOT_INITIALIZING_RUNTIME: "Initialisation de l'environnement d'exécution",
  BOOT_INITIALIZING_GAME_CLIENT:
    "Chargement de la configuration du canal de jeu",
  BOOT_COMPLETE: "Initialisation terminée",
  BOOT_ENTERING_MAIN_SCREEN: "Ouverture de l'écran principal",
  BOOT_INITIALIZATION_FAILED: "Échec de l'initialisation",
  LAUNCH: "Lancer le jeu",
  INSTALL: "Installer le jeu",
  CONTINUE_INSTALL: "Continuer l'installation",
  UPDATING: "Mise à jour",
  DOWNLOADING: "Téléchargement",
  DOWNLOAD_PAUSED: "Téléchargement en pause",
  PAUSE_DOWNLOAD: "Mettre en pause",
  RESUME_DOWNLOAD: "Reprendre le téléchargement",
  CANCEL_DOWNLOAD: "Annuler le téléchargement",
  DOWNLOAD_PROGRESS: "Progression du téléchargement",
  DOWNLOAD_FILE: "Fichier",
  DOWNLOAD_FILE_INDEX: "Progression du fichier",
  DOWNLOADED: "Téléchargé",
  DOWNLOAD_SPEED: "Vitesse",
  PROGRESS: "Progression",
  PROCESSING: "Traitement en cours…",
  FORCE_QUIT_GAME: "Forcer la fermeture",
  FIXING_FILES: "Correction des fichiers de jeu {0}/{1}",
  REPAIRING_FILES: "Réparation des fichiers",
  CHECKING_EXISTING_FILES: "Vérification des fichiers existants",
  PATCHING_FILE_PROGRESS:
    "Patching files: {0}/{1}, current file {2}{3}, {4}s elapsed",
  CHECKING_DOWNLOAD_FILES:
    "Checking existing files and calculating download size: {0}/{1}, {2}{3}, {4}s elapsed",
  PATCHING: "Ajout de correctifs sur les fichiers du jeu",
  GAME_STARTING: "Démarrage du jeu",
  GAME_CRASHED: "Plantage du jeu détecté",
  GAME_CRASHED_DESC:
    "Vérifiez que l’environnement du jeu et les paramètres de lancement sont corrects.",
  GAME_CRASHED_IGNORE: "Ignorer",
  GAME_CRASHED_SETTINGS: "Ouvrir les paramètres du jeu",
  RUNTIME_REPLACEMENT_ERROR: "Erreur du fichier de remplacement temporaire",
  RUNTIME_REPLACEMENT_ERROR_DESC:
    "Impossible de vérifier un fichier de remplacement temporaire avant le lancement du jeu. Consultez l’erreur ci-dessous et modifiez le chemin dans les paramètres du jeu.",
  GAME_RUNNING: "Le jeu est lancé",
  GAME_RECOVERING: "Restauration en cours",
  GAME_RUNNING_CLOSE_TITLE: "Le jeu est toujours en cours d’exécution",
  GAME_RUNNING_CLOSE_DESC:
    "Le jeu n’est pas encore fermé. Voulez-vous arrêter le processus du jeu en quittant le lanceur ?",
  GAME_RUNNING_CLOSE_EXIT: "Fermer le jeu et quitter",
  DOWNLOAD_RUNNING_CLOSE_TITLE: "Téléchargement en cours",
  DOWNLOAD_RUNNING_CLOSE_DESC:
    "Un téléchargement est en cours. Voulez-vous quitter le lanceur ?\n\nQuitter maintenant interrompra le téléchargement et risque d’endommager les fichiers incomplets.",
  DOWNLOAD_RUNNING_CLOSE_EXIT: "Quitter",

  REVERT_PATCHING: "Réversion des correctifs",
  SCANNING_FILES:
    "Vérification de l’intégrité des fichiers de jeu. Fichiers terminés {0}/{1}",
  CHECKING_GAME_INTEGRITY: "Vérification de l'intégrité des fichiers",
  DOWNLOADING_ENVIRONMENT: "Téléchargement des fichiers d'environnement",
  DOWNLOADING_ENVIRONMENT_SPEED:
    "Téléchargement des fichiers d'environnement ({1}/{2}, {3}, {0})",
  EXTRACT_ENVIRONMENT: "Extraction de l'environnement",
  EXTRACTING: "Extraction",
  CONFIGURING_ENVIRONMENT: "Configuration de l'environnement",
  ENVIRONMENT_CONFIGURING: "Configuration de l'environnement",
  UNINSTALLING_ENVIRONMENT: en.UNINSTALLING_ENVIRONMENT,
  RESTART_TO_INSTALL: "Redémarrer le lanceur",
  PATH_INVALID: "Le chemin est invalide",
  PLEASE_SELECT_A_DIR: "Veuillez sélectionner un chemin",
  PATH_INVALID_ASCII_ONLY:
    "Assurez-vous que le chemin d’accès ne contient que des caractères ASCII.",
  PATH_INVALID_FORBIDDEN_DIR:
    'Veuillez choisir un chemin qui n’est pas dans "Bureau", "Téléchargements" ou "Documents"',
  NOT_SUPPORTED_YET: "Fonctionnalité non prise en charge",
  PLEASE_WAIT_FOR_LAUNCHER_UPDATE:
    "Le lanceur ne prend pas en charge la version {0} actuellement. Veuillez attendre les mises à jour.",
  UNSUPPORTED_VERSION: "Version non prise en charge",
  SELECT_INSTALLATION_DIR:
    "Veuillez sélectionner le répertoire d’installation du jeu.\nSi vous avez déjà installé le jeu, sélectionnez l’emplacement du fichier exécutable du jeu.",
  CANT_OPEN_GAME_FILE: "Échec d’accès aux fichiers de jeu.",
  CANT_OPEN_GAME_FILE_DESC:
    "Le lanceur n’a pas pu accéder aux fichiers du jeu.\nVeuillez ajuster le répertoire d’installation du jeu après ce message.\n\nSi ce message apparaît plusieurs fois, veuillez vous assurer que le lanceur a l’autorisation d’accéder au répertoire du jeu.",
  GAME_DIR_CHANGED: "Le chemin d’accès au répertoire de jeu a changé.",
  GAME_DIR_CHANGED_DESC:
    "Vous avez modifié le chemin d’accès de votre jeu. Cette opération n’est pas prise en charge, mais vous pouvez modifier cela plus tard.",
  GAME_VERSION: "Version du jeu",

  NEW_VERSION_AVAILABLE: "Une nouvelle mise à jour est disponible",
  NEW_VERSION_AVAILABLE_DESC:
    "Voulez-vous mettre à jour le lanceur vers la version {0}?\n Changements:\n{1}",

  DOWNLOADING_UPDATE_FILE: "Téléchargement des fichiers de mise à jour",

  UPGRADE_FUNCTION_TBD: "Actuellement, la mise à jour n’est pas mise en œuvre.",

  DECOMPRESS_FILE_PROGRESS: "Décompression des fichiers",
  ALLOCATING_FILE: "Allocation des fichiers sur le disque",
  DOWNLOADING_FILE_PROGRESS:
    "Téléchargement du fichier: {0} ({2}/{3}, {4}) {1}",

  BACKUP_USER_DATA: "Sauvegarde des données utilisateur",
  RECOVER_BACKUP_USER_DATA: "Récupération de la sauvegarde",

  INSTALL_DONE: "Terminée",

  RELAUNCH_REQUIRED: "Redémarrage du lanceur requis",
  RELAUNCH_REQUIRED_DESC:
    "Le lanceur redémarre pour terminer l’installation de wine.",

  SETTING: "Paramètres",
  SETTING_WINE_VERSION: "Distribution de Wine",
  SETTING_ASYNC_DXVK: "Compilation de shaders asynchrones DXVK",
  SETTING_ENABLED: "Activé",
  SETTING_DXVK_HUD: "HUD DXVK",
  SETTING_DXVK_HUD_NONE: "Aucun",
  SETTING_DXVK_HUD_FPS: "FPS Seulement",
  SETTING_DXVK_HUD_ALL: "Tout",
  SETTING_MTL_HUD: "HUD Metal",
  SETTING_RETINA: "Mode Retina",
  SETTING_LEFT_CMD: "Mapper CMD gauche à CTRL",
  SETTING_CONTROLS: "Contrôles",
  SETTING_GAME_CONTROLLER_FIX: "Correctif de manette",
  SETTING_GAME_CONTROLLER_FIX_DESC:
    "Force Wine à détecter les manettes via SDL plutôt que par HID brut. À essayer si une manette n’est pas détectée ou si ses boutons se comportent mal ; ne fonctionne pas avec toutes les manettes.",
  SETTING_TURN_OFF_AC_PATCH: "Désactiver le patch AC",
  SETTING_CUSTOM_RESOLUTION: "Résolution personnalisée",
  SETTING_DISPLAY_MODE: "Mode d’affichage du jeu",
  SETTING_DISPLAY_MODE_FULLSCREEN: "Plein écran",
  SETTING_DISPLAY_MODE_WINDOWED: "Fenêtré",
  SETTING_WINDOW_RESOLUTION: "Résolution de fenêtre",
  SETTING_USE_D3D12: "Activer DirectX 12",
  SETTING_USE_D3D12_DESC: "Lancer le jeu avec DirectX 12 activé.",
  SETTING_NAP_METALFX: "Activer MetalFX",
  SETTING_NAP_METALFX_DESC:
    "Utiliser MetalFX à la place de DLSS, avec prise en charge du ray tracing.",
  SETTING_NAP_D3D12_REQUIREMENTS:
    "DirectX 12 nécessite Wine avec D3DMetal ou le Game Porting Toolkit. Passe à une version de Wine avec D3DMetal.",
  SETTING_NAP_METALFX_DXMT_NOTE:
    "Fonctionne avec le pont nvngx fourni par Wine avec DXMT ; rien à installer.",
  SETTING_NAP_METALFX_RUNTIME_NOTE:
    "Fonctionne avec le pont nvngx-on-metalfx fourni par la version de Wine ; la version D3DMetal intégrée l'inclut déjà.",
  SETTING_SAVE: "Sauvegarder",
  SETTING_CANCEL: "Annuler",

  SETTING_CHECK_INTEGRITY: "Vérifier l'intégrité",
  SETTING_GAME_INSTALL_DIR: "Répertoire d’installation du jeu",
  SETTING_CHANGE_GAME_INSTALL_DIR: "Modifier",
  SETTING_GAME_DIR_SIZE: "Taille : {0}",
  SETTING_GAME_DIR_SIZE_NOT_SET: "Non défini",
  SETTING_UNINSTALL_GAME: "Désinstaller le jeu",
  SETTING_UNINSTALL_GAME_CONFIRM:
    "Le dossier de jeu suivant sera vidé. Cette action est irréversible :\n{0}\n\nContinuer ?",
  SETTING_UNINSTALL_SCREENSHOTS_NOTICE:
    "Remarque : la désinstallation supprimera aussi toutes les captures d’écran du jeu.",
  // 0.0.27
  SETTING_WINE_VERSION_CONFIRM: "Cliquez ici pour confirmer la modification.",
  SETTING_WINE_VERSION_UPDATE_BUSY:
    "Wine environment updates are unavailable while a task, download, or game is running.",
  SETTING_QUICK_ACTIONS: "Actions rapides",
  SETTING_APPLY_RECOMMENDED_SETTINGS: "Appliquer les paramètres recommandés",
  SETTING_RECOMMENDED_SETTINGS_SHARED_WINE:
    "Ce jeu utilise un environnement Wine partagé. Le préréglage sélectionne aussi la version de Wine pour les autres jeux qui utilisent cet environnement.",
  SETTING_GENERAL: "Général",
  SETTING_DOWNLOAD: "Téléchargement",
  SETTING_GAME: "Jeu",
  SETTING_VIDEO: "Vidéo",
  SETTING_GLOBAL: "Paramètres globaux",
  SETTING_GAME_WINE_UNSAVED:
    "Les réglages Wine comportent des modifications non enregistrées. Quitter ?",
  SETTING_GAME_WINE_ENABLE: "Activer un environnement Wine dédié",
  SETTING_GAME_WINE_ENABLE_DESC:
    "Crée et fixe un préfixe Wine dédié à ce jeu ; désactivé, il suit le Wine et le préfixe globaux.",
  SETTING_GAME_WINE_AUTO: "Automatique",
  SETTING_GAME_WINE: "Wine personnalisé",
  SETTING_GAME_WINE_REMOVE_PREFIX: "Supprimer l'environnement Wine du jeu",
  SETTING_GAME_WINE_REMOVE_PREFIX_DESC:
    "Le jeu utilise à nouveau l'environnement global. Supprimez son préfixe Wine pour libérer de l'espace.",
  SETTING_GAME_WINE_MIGRATE: "Migrer les données existantes",
  SETTING_GAME_WINE_MIGRATE_DESC:
    "Lors de la première création d'un préfixe Wine dédié à ce jeu, le préfixe actuel est copié pour conserver les réglages et les données de l'appareil.",
  SETTING_GAME_WINE_PREPARE_FAILED:
    "Échec de la préparation de l'environnement Wine. La sélection précédente est conservée.",
  SETTING_GAME_WINE_SHARED: "Suivre le global",
  SETTING_GAME_WINE_DESC:
    "Choisissez une version de Wine téléchargée uniquement pour ce jeu ; « Suivre le global » utilise le Wine du lanceur.",
  LANGUAGE_LOCALE_NAME: "Français",
  SETTING_DISABLE_VIDEO_BACKGROUND: "Désactiver le fond vidéo",
  SETTING_DISABLE_VIDEO_BACKGROUND_DESC:
    "Désactive le fond vidéo animé de la page d'accueil et affiche l'image de fond statique.",
  SETTING_UI_LOCALE: "Langue de l’interface utilisateur du lanceur",
  SETTING_APPEARANCE_MODE: "Apparence",
  SETTING_APPEARANCE_LIGHT: "Clair",
  SETTING_APPEARANCE_DARK: "Sombre",
  SETTING_APPEARANCE_SYSTEM: "Système",
  SETTING_APPEARANCE_SAVE_FAILED:
    "Impossible d’enregistrer le réglage d’apparence",
  SETTING_THEME_COLOR: "Launcher Theme Color",
  SETTING_THEME_COLOR_CUSTOM: "Custom Color",
  SETTING_RESTART_TO_TAKE_EFFECT:
    "Cette action prendra effet après le redémarrage.",
  SETTING_OPEN_CMD: "Lancer l’outil de ligne de commande Wine",
  SETTING_OPEN_WINE_CMD: en.SETTING_OPEN_WINE_CMD,
  SETTING_OPEN_WINECFG: en.SETTING_OPEN_WINECFG,
  SETTING_RESET_WINE_ENV: en.SETTING_RESET_WINE_ENV,
  SETTING_OPEN_GAME_INSTALL_DIR: "Ouvrir le répertoire d’installation du jeu",
  SETTING_OPEN_YAAGL_DIR: "Ouvrir le répertoire de données de YAAGLM",
  SETTING_YAAGL_VERSION: "Version de YAAGLM",

  SETTING_VSYNC_DISABLE: en.SETTING_VSYNC_DISABLE,
  SETTING_DXMT_MAX_FRAMERATE:
    "Taux de rafraîchissement du moniteur personnalisé (Hz)",
  SETTING_DXMT_MAX_FRAMERATE_DESC:
    "Activez et entrez le taux de rafraîchissement de votre moniteur (ex. 144 pour un écran 144Hz) si vos FPS sont bloqués sous 60.",
  SETTING_PREFERRED_MAX_FPS_RESET: en.SETTING_PREFERRED_MAX_FPS_RESET,
  SETTING_METALFX_DXMT_ONLY: "Fonctionne uniquement avec un Wine DXMT",
  SETTING_METALFX_UPSCALE: en.SETTING_METALFX_UPSCALE,
  SETTING_METALFX_FACTOR: en.SETTING_METALFX_FACTOR,

  SETTING_ADVANCED: "Avancé",
  SETTING_ADVANCED_ALERT:
    "NE CHANGEZ RIEN, à moins que vous sachiez ce que vous faites.",
  SETTING_ADVANCED_VISIBLE:
    "Les paramètres avancés sont maintenant disponibles.",
  SETTING_ENABLE_ADVANCED: en.SETTING_ENABLE_ADVANCED,
  SETTING_OPEN_SHADERS_FOLDER: en.SETTING_OPEN_SHADERS_FOLDER,

  NO_ENOUGH_DISKSPACE: "Pas assez d’espace libre sur le disque.",
  NO_ENOUGH_DISKSPACE_DESC:
    "Au moins {0}GiB ({1}GB) d’espace libre est nécessaire sur votre disque.",

  UPDATE: "Mettre à jour le jeu",

  LAUNCH_WITHOUT_UPDATE: "Lancer sans mettre à jour",
  GAME_VERSION_TOO_OLD_DESC:
    "Votre version actuelle du jeu ({0}) est trop ancienne pour être mise à jour progressivement. Veuillez réinstaller le jeu.",

  PREDOWNLOAD_READY: "{0} prétéléchargement {1}",
  PREDOWNLOAD_BUTTON: "Pré-télécharger {0}",
  DOWNLOAD_TASK_CHECK_INTEGRITY: "Vérifier l'intégrité du jeu ({0})",
  DOWNLOAD_TASK_ACTION_INSTALL: "Installer",
  DOWNLOAD_TASK_ACTION_UPDATE: "Mettre à jour",
  DOWNLOAD_TASK_ACTION_CONTINUE: "Poursuivre l’installation",
  DOWNLOAD_TASK_ACTION_PREDOWNLOAD: "Pré-téléchargement",
  DOWNLOAD_TASK_ACTION_INTEGRITY: "Vérifier l’intégrité",
  DOWNLOAD_TASK_ACTION_ENVIRONMENT: "Initialiser l’environnement",
  DOWNLOAD_TASK_IN_PROGRESS: "{0}",
  DOWNLOAD_TASK_IN_PROGRESS_VERSION: "{0} {1}",
  PREDOWNLOAD_DONE: "Préchargé",
  SETTING_PREDOWNLOAD: en.SETTING_PREDOWNLOAD,
  SETTING_PREDOWNLOAD_VERSION: en.SETTING_PREDOWNLOAD_VERSION,
  SETTING_PREDOWNLOAD_SIZE: en.SETTING_PREDOWNLOAD_SIZE,
  SETTING_DELETE_PREDOWNLOAD: en.SETTING_DELETE_PREDOWNLOAD,

  COMMUNITY_WARNING: "Avertissement Communautaire",
  COMMUNITY_WINE_ALERT:
    "La sélection actuelle est la version communautaire, cette version n’est pas officiellement prise en charge, veuillez ne pas signaler de problèmes",

  SETTING_BLOCK_NET: "Bloquer temporairement le réseau via hosts",
  SETTING_BLOCK_NET_ENABLED: "Activer",
  SETTING_BLOCK_NET_URL: "URL à bloquer",
  SETTING_BLOCK_NET_DELETE: "Supprimer",
  SETTING_BLOCK_NET_ADD: "Ajouter une ligne",
  SETTING_BLOCK_NET_DURATION: "Durée du blocage (secondes)",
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
  SETTING_TIMEOUT_FIX: "Activer le contournement des délais Wine",
  SETTING_WORKAROUND4_PICK: "Choisir un fichier...",
  SETTING_RUNTIME_REPLACEMENT_PICK_TOOLTIP: "Bouton de sélection",
  SETTING_RUNTIME_REPLACEMENT_TITLE:
    "Remplacer des fichiers pendant l’exécution du jeu",
  SETTING_RUNTIME_REPLACEMENT_DESC:
    "Avant le lancement, les fichiers sélectionnés sont copiés par-dessus les fichiers cibles du dossier du jeu et conservés pendant l’exécution du jeu. Les originaux sont restaurés après la fermeture du jeu.",
  SETTING_RUNTIME_REPLACEMENT_HEADER_ENABLED: "Activé",
  SETTING_RUNTIME_REPLACEMENT_HEADER_TARGET: "Fichier à remplacer",
  SETTING_RUNTIME_REPLACEMENT_HEADER_REPLACEMENT: "Fichier de remplacement",
  SETTING_RUNTIME_REPLACEMENT_HEADER_DELETE: "Supprimer",
  SETTING_RUNTIME_REPLACEMENT_ROW_ENABLED: "Activer la ligne {0}",
  SETTING_RUNTIME_REPLACEMENT_PICK_TARGET: "Choisir le fichier à remplacer",
  SETTING_RUNTIME_REPLACEMENT_PICK_REPLACEMENT:
    "Choisir le fichier de remplacement",
  SETTING_RUNTIME_REPLACEMENT_DELETE_ROW: "Supprimer cette ligne",
  SETTING_RUNTIME_REPLACEMENT_ADD_ROW: "Ajouter une ligne",
  SETTING_CUSTOM_ENVIRONMENT_VARIABLES_TITLE:
    "Variables d’environnement personnalisées",
  SETTING_CUSTOM_ENVIRONMENT_VARIABLES_DESC:
    "Ajoute des variables d’environnement personnalisées au processus Wine au lancement du jeu.",
  SETTING_CUSTOM_ENVIRONMENT_VARIABLES_HEADER_ENABLED: "Activé",
  SETTING_CUSTOM_ENVIRONMENT_VARIABLES_HEADER_KEY:
    "Clé de variable d’environnement",
  SETTING_CUSTOM_ENVIRONMENT_VARIABLES_HEADER_VALUE: "Valeur",
  SETTING_CUSTOM_ENVIRONMENT_VARIABLES_HEADER_DELETE: "Supprimer",
  SETTING_CUSTOM_ENVIRONMENT_VARIABLES_ROW_ENABLED:
    "Activer la ligne de variable {0}",
  SETTING_CUSTOM_ENVIRONMENT_VARIABLES_DELETE_ROW: "Supprimer cette ligne",
  SETTING_CUSTOM_ENVIRONMENT_VARIABLES_ADD_ROW: "Ajouter une ligne",
  SETTING_RUNTIME_REPLACEMENT_RESTORE_ALL:
    "Restaurer toutes les sauvegardes maintenant",
  SETTING_LICENSES: "Licences",
  SETTING_ENABLE_HDR: "Activer le HDR",

  SETTING_PROXY_ENABLED: "Activer le proxy HTTP",
  SETTING_PROXY_HOST: "Hôte du proxy HTTP",
  SETTING_PROXY_DESC:
    "Le proxy ne s’applique qu’au jeu, pas à tout le lanceur.",

  SETTING_TURN_ON_STEAM_PATCH: "Activer le patch Steam",

  UPDATE_PROMPT_IGNORE: "Ignorer la mise à jour",
  SETTING_CHECK_UPDATE: "Rechercher des mises à jour YAAGLM",
  SETTING_CHECK_GAME_UPDATE: "Rechercher des mises à jour du jeu",
  SETTING_GAME_UPDATE_AVAILABLE: "Nouvelle version du jeu disponible",
  SETTING_GAME_UPDATE_AVAILABLE_DESC:
    "Une nouvelle version du jeu est disponible. Installer maintenant ?",
  SETTING_CONFIRM_INSTALL: "Confirmer l'installation",
  SETTING_CANCEL_INSTALL: "Annuler l'installation",
  CANCEL_UPDATE: "Annuler la mise à jour",
  ALREADY_LATEST_VERSION: "Vous utilisez déjà la dernière version.",
  AHEAD_OF_LATEST_TITLE: "Plus récent que la dernière version",
  AHEAD_OF_LATEST_JOKE:
    "Pendant que la version officielle sort encore au compte-gouttes 🐌, tu es déjà sur la génération suivante 🚀. Reste discret, pas de spoil 🤫.",
  D3DMETAL_LICENSE_TITLE:
    "Contrat de licence de Game Porting Toolkit 4.0 beta 2",
  D3DMETAL_LICENSE_LOADING: en.D3DMETAL_LICENSE_LOADING,
  D3DMETAL_LICENSE_ERROR: en.D3DMETAL_LICENSE_ERROR,
  D3DMETAL_LICENSE_RETRY: en.D3DMETAL_LICENSE_RETRY,
  D3DMETAL_LICENSE_ACKNOWLEDGE: en.D3DMETAL_LICENSE_ACKNOWLEDGE,
  D3DMETAL_LICENSE_ACCEPT: en.D3DMETAL_LICENSE_ACCEPT,
  D3DMETAL_LICENSE_REQUIREMENTS:
    "Environnement expérimental pour puce Apple et macOS 26 ou ultérieur.",

  UPDATE_LAUNCHER: "Mettre à jour le lanceur",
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
  SETTING_WINE_PREFIX_PATH: "Chemin du Wine Prefix",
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
  SETTING_OPEN: "Ouvrir",
  LOG_VIEWER_TITLE: "Live Logs",
  LOG_VIEWER_EMPTY: "No logs yet",
  LOG_VIEWER_OPEN_HINT: "Click to view live logs",
  LOG_VIEWER_OPEN_ACTION: "Voir les logs en direct",
  LOG_VIEWER_OPEN_FILE: "Open Log File",
  LOG_VIEWER_FOLLOW_SCROLL: "Défilement automatique",
  LOG_VIEWER_THEME_TO_LIGHT: "Passer au thème clair",
  LOG_VIEWER_THEME_TO_DARK: "Passer au thème sombre",
  LOG_VIEWER_COPY: "Copier les logs",
  LOG_VIEWER_TAB_LAUNCHER: "Lanceur",
  LOG_VIEWER_TAB_GAME: "Débogage du jeu",
  LOG_VIEWER_MONITORED: "Fichiers surveillés",
  LOG_VIEWER_PICK_FILE: "Ajouter un fichier de log",
  LOG_VIEWER_PICK_FAILED: "Impossible d’ajouter le fichier de log sélectionné.",
  LOG_VIEWER_CLOSE_TAB: "Fermer",
  LOG_VIEWER_REOPEN_TAB: "Ouvrir",
  LOG_VIEWER_NO_MONITORED_FILES: "Aucun journal de jeu à surveiller",
  LOG_VIEWER_GAME_EMPTY: "Pas encore de logs de débogage",
  LOG_VIEWER_OPEN_FAILED: "Impossible d'ouvrir la fenêtre de logs",
  LOG_VIEWER_JUMP: "Aller au plus récent",
  LICENSE_VIEW_ONLINE: "Voir en ligne",
  SETTING_GITHUB_ACCELERATED_PREFIX:
    "Utiliser le préfixe d’accélération GitHub",
  SETTING_GITHUB_ACCELERATED_PREFIX_URL: "URL du préfixe d’accélération GitHub",
  SETTING_GITHUB_ACCELERATED_PREFIX_TEST: "Tester",
  SETTING_GITHUB_ACCELERATED_PREFIX_TESTING: "Test en cours...",
  SETTING_GITHUB_ACCELERATED_PREFIX_CONNECTED: "Connecté",
  SETTING_GITHUB_ACCELERATED_PREFIX_FAILED: "Échec de la connexion",
  SETTING_GITHUB_ACCELERATED_PREFIX_INVALID: "URL invalide",
  SETTING_AUTO_UPDATE: "Vérifier automatiquement les mises à jour du launcher",
  SETTING_AUTO_UPDATE_DEV_TOOLTIP:
    "Les versions de développement ne prennent pas en charge les mises à jour automatiques",
  SETTING_DOWNLOAD_SERVER: "Download Server",
  SETTING_DOWNLOAD_PROXY: "Download server HTTP proxy",
  SETTING_DOWNLOAD_PROXY_ENABLED: "Enable download HTTP proxy",
  SETTING_DOWNLOAD_PROXY_DESC:
    "Used for launcher downloads such as Wine, environment components, game files, and updates. http:// is used when no protocol is provided.",
  SETTING_DOWNLOAD_SPEED_LIMIT: "Download speed limit",
  SETTING_DOWNLOAD_SPEED_LIMIT_ENABLED: "Enable download speed limit",
  DOWNLOAD_MANAGER: "Téléchargements",
  DOWNLOAD_MANAGER_EMPTY: "Aucun téléchargement actif",
  DOWNLOAD_MANAGER_GLOBAL_TASK_WAITING:
    "Tâche d'environnement en cours ; autres téléchargements en pause",
  DOWNLOAD_TASK_ID: "ID de tâche",
  DOWNLOAD_STATUS_QUEUED: "En file d'attente",
  DOWNLOAD_STATUS_ACTIVE: "Téléchargement en cours",
  DOWNLOAD_STATUS_VERIFYING: "Vérification en cours",
  DOWNLOAD_STATUS_PAUSED: "En pause",
  DOWNLOAD_STATUS_COMPLETED: "Terminé",
  DOWNLOAD_STATUS_ERROR: "Erreur",
  DOWNLOAD_STATUS_CANCELLED: "Annulé",
  DOWNLOAD_PAUSE: "Pause",
  DOWNLOAD_RESUME: "Reprendre",
  DOWNLOAD_TASK_PREDOWNLOAD_SUFFIX: "Pré-téléchargement",
  DOWNLOAD_TASK_EXPAND: "Afficher les détails",
  DOWNLOAD_TASK_COLLAPSE: "Masquer les détails",
  DOWNLOAD_TASK_ENGINE: "Moteur de téléchargement",
  DOWNLOAD_TASK_UNKNOWN_SIZE: "Inconnu",
  SETTING_GAME_VERSION_NOT_INSTALLED: "Not installed",
  NOTIFICATION_TASK_COMPLETED: "Tâche terminée avec succès",
  NOTIFICATION_TASK_CANCELLED: "Tâche annulée",
  NOTIFICATION_TASK_FAILED:
    "Échec de la tâche. Consultez les journaux pour plus de détails.",
  NOTIFICATION_TASK_FAILED_TITLE: "Échec de la tâche",
  NOTIFICATION_AUTHORIZATION_CANCELLED:
    "La tâche a échoué, car l’autorisation a été annulée.",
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
  CHECK_UPDATE_FAILED: "Échec de la vérification des mises à jour",
  CHECK_UPDATE_FAILED_DESC:
    "Impossible de se connecter au serveur GitHub ({0})",
  CHECK_GAME_UPDATE_FAILED: "Échec de la vérification des mises à jour du jeu",
  CHECK_GAME_UPDATE_FAILED_DESC:
    "Impossible de se connecter au serveur de mise à jour. Vérifiez votre connexion réseau et réessayez.",
  GAME_VERSION_INVALID: "Version du jeu invalide",
  GAME_VERSION_UNREADABLE:
    "Impossible de lire la version du jeu installée. Vous devrez peut-être réparer ou mettre à jour les fichiers de votre jeu.",
};
