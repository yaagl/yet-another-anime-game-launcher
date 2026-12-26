import { zh_CN } from "./zh_CN";
import { en } from "@locale/en";

export const fr_FR: typeof zh_CN = {
  CHECKING_GAME: "Vérification du jeu",
  RESUME: "Reprendre",
  PAUSE: "Mettre en pause",
  PAUSING: "Mise en pause…",
  PAUSED: "En pause",
  TIME_REMAINING: "{0}s restantes",
  CONTENT_LANG_ID: "fr-fr",
  LAUNCH: "Lancer le jeu",
  INSTALL: "Télécharger",
  UPDATING: "Mise à jour",
  DOWNLOADING: "Téléchargement",
  FIXING_FILES: "Correction des fichiers de jeu {0}/{1}",
  PATCHING: "Ajout de correctifs sur les fichiers du jeu",
  GAME_RUNNING: "Le jeu est lancé (NE FERMEZ PAS LE LANCEUR)",
  REVERT_PATCHING: "Réversion des correctifs",
  SCANNING_FILES:
    "Vérification de l’intégrité des fichiers de jeu. Fichiers terminés {0}/{1}",
  DOWNLOADING_ENVIRONMENT: "Téléchargement des fichiers d'environnement",
  DOWNLOADING_ENVIRONMENT_SPEED:
    "Téléchargement des fichiers d'environnement ({0}/s)",
  EXTRACT_ENVIRONMENT: "Extraction de l'environnement",
  CONFIGURING_ENVIRONMENT: "Configuration de l'environnement",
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

  NEW_VERSION_AVAILABLE: "Une nouvelle mise à jour est disponible",
  NEW_VERSION_AVAILABLE_DESC:
    "Voulez-vous mettre à jour le lanceur vers la version {0}?\n Changements:\n{1}",

  DOWNLOADING_UPDATE_FILE: "Téléchargement des fichiers de mise à jour",

  UPGRADE_FUNCTION_TBD: "Actuellement, la mise à jour n’est pas mise en œuvre.",

  DECOMPRESS_FILE_PROGRESS: "Décompression des fichiers",
  ALLOCATING_FILE: "Allocation des fichiers sur le disque",
  DOWNLOADING_FILE_PROGRESS: "Téléchargement du fichier: {0} ({2}/{3}) {1}/s",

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
  SETTING_TURN_OFF_AC_PATCH: "Désactiver le patch AC",
  SETTING_CUSTOM_RESOLUTION: "Résolution personnalisée",
  SETTING_SAVE: "Sauvegarder",
  SETTING_CANCEL: "Annuler",

  SETTING_CHECK_INTEGRITY: "Vérifier l'intégrité",
  SETTING_GAME_INSTALL_DIR: "Répertoire d’installation du jeu",
  // 0.0.27
  SETTING_WINE_VERSION_CONFIRM: "Cliquez ici pour confirmer la modification.",
  SETTING_QUICK_ACTIONS: "Actions rapides",
  SETTING_GENERAL: "Général",
  SETTING_GAME: "Jeu",
  LANGUAGE_LOCALE_NAME: "Français",
  SETTING_UI_LOCALE: "Langue de l’interface utilisateur du lanceur",
  SETTING_RESTART_TO_TAKE_EFFECT:
    "Cette action prendra effet après le redémarrage.",
  SETTING_OPEN_CMD: "Lancer l’outil de ligne de commande Wine",
  SETTING_OPEN_GAME_INSTALL_DIR: "Ouvrir le répertoire d’installation du jeu",
  SETTING_OPEN_YAAGL_DIR: "Ouvrir le répertoire de données de YAAGL",
  SETTING_YAAGL_VERSION: "Version de YAAGL",

  SETTING_FPS_UNLOCK: "Déverrouiller la limite de FPS",
  SETTING_FPS_UNLOCK_DEFAULT: "Désactivée",

  SETTING_ADVANCED: "Avancé",
  SETTING_ADVANCED_ALERT:
    "NE CHANGEZ RIEN, à moins que vous sachiez ce que vous faites.",
  SETTING_ADVANCED_VISIBLE:
    "Les paramètres avancés sont maintenant disponibles.",

  NO_ENOUGH_DISKSPACE: "Pas assez d’espace libre sur le disque.",
  NO_ENOUGH_DISKSPACE_DESC:
    "Au moins {0}GiB ({1}GB) d’espace libre est nécessaire sur votre disque.",

  UPDATE: "Mettre à jour le jeu",
  GAME_VERSION_TOO_OLD_DESC:
    "Votre version actuelle du jeu ({0}) est trop ancienne pour être mise à jour progressivement. Veuillez réinstaller le jeu.",

  PREDOWNLOAD_READY: "Prétéléchargement {0}",

  COMMUNITY_WARNING: "Avertissement Communautaire",
  COMMUNITY_WINE_ALERT:
    "La sélection actuelle est la version communautaire, cette version n’est pas officiellement prise en charge, veuillez ne pas signaler de problèmes",

  SETTING_BLOCK_NET: "Launch Fix(block hosts)",
  SETTING_TIMEOUT_FIX: "Timeout Fix",
  SETTING_D3D12: "DirectX 12 (D3DMetal)",
  SETTING_D3D12_RUN:
    "Exécuter avec DX12 (macOS 27 recommandé, déconseillé aux utilisateurs ayant 16Go de RAM ou moins)",
  SETTING_CROSSARCH: "Apple CrossArchitecture",
  SETTING_CROSSARCH_RUN:
    "Exécuter le code x64 avec Apple CrossArchitecture au lieu de FEX (versions de Wine compatibles uniquement)",
  SETTING_LICENSES: en.SETTING_LICENSES, // TODO: Translate
  SETTING_ENABLE_HDR: "Activer le HDR",

  SETTING_PROXY_ENABLED: en.SETTING_PROXY_ENABLED, // TODO: Translate
  SETTING_PROXY_HOST: en.SETTING_PROXY_HOST, // TODO: Translate
  SETTING_PROXY_DESC: en.SETTING_PROXY_DESC, // TODO: Translate

  SETTING_TURN_ON_STEAM_PATCH: en.SETTING_TURN_ON_STEAM_PATCH, // TODO: Translate

  UPDATE_PROMPT_IGNORE: "Ignorer la mise à jour",
  SETTING_CHECK_UPDATE: "Rechercher des mises à jour YAAGL",
  ALREADY_LATEST_VERSION: "Vous utilisez déjà la dernière version.",
  D3DMETAL_LICENSE_TITLE: "Contrat de licence de Game Porting Toolkit {0}",
  D3DMETAL_LICENSE_LOADING: en.D3DMETAL_LICENSE_LOADING,
  D3DMETAL_LICENSE_ERROR: en.D3DMETAL_LICENSE_ERROR,
  D3DMETAL_LICENSE_RETRY: en.D3DMETAL_LICENSE_RETRY,
  D3DMETAL_LICENSE_ACKNOWLEDGE: en.D3DMETAL_LICENSE_ACKNOWLEDGE,
  D3DMETAL_LICENSE_ACCEPT: en.D3DMETAL_LICENSE_ACCEPT,

  UPDATE_LAUNCHER: "Mettre à jour le lanceur",
  GAME_VERSION_INVALID: "Version du jeu invalide",
  GAME_VERSION_UNREADABLE:
    "Impossible de lire la version du jeu installée. Vous devrez peut-être réparer ou mettre à jour les fichiers de votre jeu.",
  GAME_VERSION: "Version du jeu : ",
  SETTING_APPLY_RECOMMENDED_SETTINGS: "Appliquer les paramètres recommandés",
  SETTING_RECOMMENDED_SETTINGS_APPLIED: "Paramètres recommandés appliqués !",
  SETTING_RECOMMENDED_SETTINGS_APPLIED_DESC:
    "Veuillez fermer et redémarrer Yaagl pour appliquer les modifications.",
  SETTING_UNINSTALL_YAAGL: "Désinstaller complètement Yaagl",
  SETTING_UNINSTALL_YAAGL_DESC:
    "Êtes-vous sûr de vouloir désinstaller complètement Yaagl ? Cela supprimera toute la configuration, les préfixes Wine et les données. Vos fichiers de jeu NE SERONT PAS supprimés. Yaagl se fermera immédiatement. N'oubliez pas de supprimer manuellement l'application Yaagl.app de votre dossier Applications par la suite.",
  SETUP_TITLE: "Configuration initiale",
  SETUP_DESC:
    "Choisissez comment vous souhaitez configurer l'environnement Wine avant le téléchargement.",
  SETUP_RECOMMENDED: "Paramètres recommandés",
  SETUP_CUSTOM: "Paramètres personnalisés",
  SETUP_CONTINUE: "Continuer",
  FORCE_CLOSE: "Forcer la fermeture",
  SETTING_DXMT_MAX_FRAMERATE:
    "Taux de rafraîchissement du moniteur personnalisé (Hz)",
  SETTING_DXMT_MAX_FRAMERATE_DESC:
    "Activez et entrez le taux de rafraîchissement de votre moniteur (ex. 144 pour un écran 144Hz) si vos FPS sont bloqués sous 60.",
  SETTING_GAME_CONTROLLER_FIX:
    "Correctif de manette de jeu (peut ne pas fonctionner avec toutes les manettes)",
  SETTING_GAME_RUNNING_NOTICE:
    "Le jeu est actuellement en cours d'exécution. Les modifications des paramètres ne prendront effet qu'après avoir complètement fermé et relancé le jeu. Certaines actions ne sont pas disponibles pendant l'exécution du jeu.",
  CLOSE_LAUNCHER_CONFIRM_TITLE: "Fermer le lanceur ?",
  CLOSE_LAUNCHER_GAME_RUNNING_DESC:
    "Le jeu est actuellement en cours d'exécution. Fermer le lanceur maintenant empêchera l'annulation des correctifs du jeu jusqu'à la prochaine ouverture du lanceur. Voulez-vous vraiment le fermer ?",
  CLOSE_LAUNCHER_BUSY_DESC:
    "Une opération est actuellement en cours. Fermer le lanceur maintenant peut laisser des fichiers dans un état incomplet. Voulez-vous vraiment le fermer ?",
  SETTING_COPY_LOGS: "Copier les journaux",
  SETTING_COPY_LOGS_LAUNCHER: "Lanceur",
  SETTING_COPY_LOGS_GAME: "Jeu",
  SETTING_COPY_LOGS_SUCCESS: "Journaux copiés dans le presse-papiers",
  SETTING_COPY_LOGS_SUCCESS_DESC: "{0} copié. Collez avec ⌘V pour partager.",
  SETTING_COPY_LOGS_EMPTY: "Aucun fichier journal trouvé.",
  SETTING_COPY_LOGS_FAILED: "Échec de la copie des journaux",
  SETTING_GAME_LAUNCH_ARGS: "Arguments de lancement personnalisés",
  SETTING_GAME_LAUNCH_ARGS_DESC:
    "Arguments de ligne de commande supplémentaires transmis à l'exécutable du jeu (laisser vide par défaut), par exemple -job-worker-count 6 ou -monitor 1.",
};
