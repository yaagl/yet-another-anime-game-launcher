import { SuppportedContentLangId } from "./supported-content-lang-id";

export const zh_CN = {
  CHECKING_GAME: "正在检查游戏",
  RESUME: "继续",
  PAUSE: "暂停",
  PAUSING: "正在暂停…",
  PAUSED: "已暂停",
  TIME_REMAINING: "剩余 {0} 秒",
  CONTENT_LANG_ID: "zh-cn" as SuppportedContentLangId,
  LAUNCH: "开始游戏",
  INSTALL: "下载",
  UPDATING: "正在更新",
  DOWNLOADING: "正在下载",
  FIXING_FILES: "正在修复第{0}个文件，共{1}个",
  PATCHING: "正在应用补丁",
  GAME_RUNNING: "游戏正在运行中（请勿关闭启动器）",
  REVERT_PATCHING: "正在还原补丁",
  SCANNING_FILES: "确认游戏文件完整性中。正在扫描第{0}个文件，共{1}个",
  DOWNLOADING_ENVIRONMENT: "正在下载配置环境所需文件",
  DOWNLOADING_ENVIRONMENT_SPEED:
    "正在下载配置环境所需文件（当前速度: 每秒{0}）",
  EXTRACT_ENVIRONMENT: "正在解压配置环境所需文件",
  CONFIGURING_ENVIRONMENT: "正在配置环境",
  RESTART_TO_INSTALL: "重启以完成更新",
  PATH_INVALID: "路径无效",
  PLEASE_SELECT_A_DIR: "请选择一个路径",
  PATH_INVALID_ASCII_ONLY: "请选择只包含ASCII字符（英文+半角符号）的路径",
  PATH_INVALID_FORBIDDEN_DIR:
    "请选择不存在于「桌面」「文档」或「下载」目录之下的路径",
  NOT_SUPPORTED_YET: "尚未支持",
  PLEASE_WAIT_FOR_LAUNCHER_UPDATE:
    "当前启动器还不支持启动{0}版本。请等待后续更新。",
  UNSUPPORTED_VERSION: "不支持的版本",
  SELECT_INSTALLATION_DIR:
    "选择游戏的安装目录。\n如果你已安装游戏，请选择游戏.exe文件所在的位置",
  CANT_OPEN_GAME_FILE: "无法读取游戏文件",
  CANT_OPEN_GAME_FILE_DESC:
    '启动器无法打开游戏文件。\n但不用着急，此对话框关闭后你可以再次手动选择游戏安装目录。\n\n如果此对话框反复出现，请检查启动器是否具有足够的权限访问游戏目录（macOS部分文件夹，如"下载"，需要特殊的权限设置）。',
  GAME_DIR_CHANGED: "路径不一致",
  GAME_DIR_CHANGED_DESC:
    "似乎跟你上次设置的游戏目录不一致。本操作无效，但之后你仍可以重新设置。",
  NEW_VERSION_AVAILABLE: "启动器有新版本可用",
  NEW_VERSION_AVAILABLE_DESC: "你希望更新到最新{0}版本吗?\n更新内容:\n{1}",
  DOWNLOADING_UPDATE_FILE: "正在下载更新文件",

  // FIXME
  UPGRADE_FUNCTION_TBD: "启动器尚未实装升级功能。",

  DECOMPRESS_FILE_PROGRESS: "正在解压文件",
  ALLOCATING_FILE: "正在分配磁盘空间",
  DOWNLOADING_FILE_PROGRESS: "正在下载游戏文件：{0} ({2}/{3}) 速度：每秒{1}",

  BACKUP_USER_DATA: "正在备份用户数据",
  RECOVER_BACKUP_USER_DATA: "正在还原备份用户数据",

  INSTALL_DONE: "安装成功",

  RELAUNCH_REQUIRED: "启动器需要重启",
  RELAUNCH_REQUIRED_DESC: "需要重启以更新wine版本",

  SETTING: "设置",
  SETTING_WINE_VERSION: "Wine 版本",
  SETTING_ASYNC_DXVK: "DXVK Shader异步编译",
  SETTING_ENABLED: "启用",
  SETTING_DXVK_HUD: "DXVK HUD",
  SETTING_DXVK_HUD_NONE: "不显示",
  SETTING_DXVK_HUD_FPS: "显示FPS",
  SETTING_DXVK_HUD_ALL: "显示所有信息",
  SETTING_MTL_HUD: "Metal HUD",
  SETTING_RETINA: "Retina 模式",
  SETTING_LEFT_CMD: "映射左 CMD 键为 CTRL 键",
  SETTING_TURN_OFF_AC_PATCH: "关闭AC补丁",
  SETTING_CUSTOM_RESOLUTION: "自定义分辨率",
  SETTING_SAVE: "保存",
  SETTING_CANCEL: "取消",

  SETTING_GAME_INSTALL_DIR: "游戏安装路径",
  SETTING_CHECK_INTEGRITY: "检查文件完整性",

  SETTING_WINE_VERSION_CONFIRM: "点击确认修改",
  SETTING_QUICK_ACTIONS: "快速操作",
  SETTING_GENERAL: "通用",
  SETTING_GAME: "游戏",
  LANGUAGE_LOCALE_NAME: "简体中文",
  SETTING_UI_LOCALE: "启动器界面语言",
  SETTING_RESTART_TO_TAKE_EFFECT: "此设置将从下次启动生效",
  SETTING_OPEN_CMD: "打开Wine命令行工具",
  SETTING_OPEN_GAME_INSTALL_DIR: "打开游戏安装目录",
  SETTING_OPEN_YAAGL_DIR: "打开YAAGL数据目录",
  SETTING_YAAGL_VERSION: "YAAGL版本",

  SETTING_FPS_UNLOCK: "帧率限制解锁",
  SETTING_FPS_UNLOCK_DEFAULT: "不解锁",

  SETTING_ADVANCED: "高级设置",
  SETTING_ADVANCED_ALERT: "在不清楚作用的情况下，请不要改动任何设置。",
  SETTING_ADVANCED_VISIBLE: "高级设置已解锁。",

  NO_ENOUGH_DISKSPACE: "磁盘空间不足",
  NO_ENOUGH_DISKSPACE_DESC: "解压安装需要至少{0}GiB ({1}GB)的剩余空间",

  UPDATE: "更新游戏",
  GAME_VERSION_TOO_OLD_DESC:
    "当前游戏版本({0})太过久远，无法增量更新。请重新安装游戏。",

  PREDOWNLOAD_READY: "预载{0}版本",

  COMMUNITY_WARNING: "社区版警告",
  COMMUNITY_WINE_ALERT:
    "当前选择为社区版本，此版本不受官方支持，请不要报告任何问题",

  SETTING_BLOCK_NET: "Launch Fix(block hosts)",
  SETTING_TIMEOUT_FIX: "Timeout Fix",
  SETTING_D3D12: "DirectX 12 (D3DMetal)",
  SETTING_D3D12_RUN:
    "使用 DX12 运行（建议使用 macOS 27，不建议 RAM 为 16GB 或更少的用户使用）",
  SETTING_CROSSARCH: "Apple CrossArchitecture",
  SETTING_CROSSARCH_RUN:
    "使用 Apple CrossArchitecture 代替 FEX 运行 x64 代码（仅限受支持的 Wine 版本）",
  SETTING_LICENSES: "Licenses", // TODO: Translate
  SETTING_ENABLE_HDR: "启用 HDR",

  SETTING_PROXY_ENABLED: "Enable HTTP Proxy", // TODO: Translate
  SETTING_PROXY_HOST: "HTTP Proxy Host", // TODO: Translate
  SETTING_PROXY_DESC:
    "The proxy only applies to the game, not to the whole launcher.", // TODO: Translate

  SETTING_TURN_ON_STEAM_PATCH: "Enable Steam Patch", // TODO: Translate

  UPDATE_PROMPT_IGNORE: "忽略此更新",
  SETTING_CHECK_UPDATE: "检查 YAAGL 更新",
  ALREADY_LATEST_VERSION: "您已在使用最新版本。",
  D3DMETAL_LICENSE_TITLE: "Game Porting Toolkit {0} 许可协议",
  D3DMETAL_LICENSE_LOADING: "正在获取并验证许可协议…",
  D3DMETAL_LICENSE_ERROR: "无法获取或验证许可协议。安装尚未开始。",
  D3DMETAL_LICENSE_RETRY: "重试",
  D3DMETAL_LICENSE_ACKNOWLEDGE: "我已阅读并同意 Apple 软件许可协议。",
  D3DMETAL_LICENSE_ACCEPT: "同意并安装",

  UPDATE_LAUNCHER: "更新启动器",
  GAME_VERSION_INVALID: "游戏版本无效",
  GAME_VERSION_UNREADABLE:
    "无法读取已安装的游戏版本。您可能需要修复或更新游戏文件。",
  GAME_VERSION: "游戏版本：",
  SETTING_APPLY_RECOMMENDED_SETTINGS: "应用推荐设置",
  SETTING_RECOMMENDED_SETTINGS_APPLIED: "推荐设置已应用！",
  SETTING_RECOMMENDED_SETTINGS_APPLIED_DESC: "请关闭并重启 Yaagl 以应用更改。",
  SETTING_UNINSTALL_YAAGL: "彻底卸载 Yaagl",
  SETTING_UNINSTALL_YAAGL_DESC:
    "你确定要彻底卸载 Yaagl 吗？这将删除所有配置、Wine 容器及数据。你的游戏文件不会被删除。Yaagl 将立即关闭并清除数据。请记得在此之后手动删除应用程序文件夹中的 Yaagl.app。",
  SETUP_TITLE: "初始设置",
  SETUP_DESC: "在下载环境文件之前，请选择您的配置方式。",
  SETUP_RECOMMENDED: "推荐设置",
  SETUP_CUSTOM: "自定义设置",
  SETUP_CONTINUE: "继续并安装",
  FORCE_CLOSE: "强制关闭",
  SETTING_DXMT_MAX_FRAMERATE: "自定义显示器刷新率 (Hz)",
  SETTING_DXMT_MAX_FRAMERATE_DESC:
    "如果高刷屏幕下帧率受限（如 144Hz 屏幕被锁 48 FPS），请启用并输入您的显示器刷新率（例如 144）。",
  SETTING_GAME_CONTROLLER_FIX: "游戏手柄修复（可能不适用于所有手柄）",
  SETTING_GAME_RUNNING_NOTICE:
    "游戏正在运行中。对设置的更改仅在游戏完全关闭并重新启动后生效。游戏运行期间部分操作不可用。",
  CLOSE_LAUNCHER_CONFIRM_TITLE: "关闭启动器？",
  CLOSE_LAUNCHER_GAME_RUNNING_DESC:
    "游戏正在运行中。现在关闭启动器将导致游戏补丁无法还原，直到下次打开启动器为止。确定要关闭吗？",
  CLOSE_LAUNCHER_BUSY_DESC:
    "当前有操作正在进行中。现在关闭启动器可能导致文件处于不完整状态。确定要关闭吗？",
  SETTING_COPY_LOGS: "复制日志",
  SETTING_COPY_LOGS_LAUNCHER: "启动器",
  SETTING_COPY_LOGS_GAME: "游戏",
  SETTING_COPY_LOGS_SUCCESS: "已将日志文件复制到剪贴板",
  SETTING_COPY_LOGS_SUCCESS_DESC: "已复制 {0}。按 ⌘V 粘贴分享。",
  SETTING_COPY_LOGS_EMPTY: "未找到日志文件。",
  SETTING_COPY_LOGS_FAILED: "复制日志文件失败",
  SETTING_GAME_LAUNCH_ARGS: "自定义启动参数",
  SETTING_GAME_LAUNCH_ARGS_DESC:
    "启动游戏时附加的命令行参数（留空为默认），例如 -job-worker-count 6 或 -monitor 1。",
};
