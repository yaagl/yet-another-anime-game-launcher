import { zh_CN } from "./zh_CN";
import { en } from "./en";

export const ja_JP: typeof zh_CN = {
  CHECKING_GAME: "ゲームを確認中",
  RESUME: "再開",
  PAUSE: "一時停止",
  PAUSING: "一時停止中…",
  PAUSED: "一時停止中",
  TIME_REMAINING: "残り {0} 秒",
  CONTENT_LANG_ID: "ja-jp",
  LAUNCH: "ゲーム開始",
  INSTALL: "ダウンロード",
  UPDATING: "更新中",
  DOWNLOADING: "ダウンロード中",
  FIXING_FILES: "ゲームファイルを修復中{0}/{1}",
  PATCHING: "ゲームファイルをパッチ中",
  GAME_RUNNING: "ゲーム実行中 (ランチャーを閉じないでください)",
  REVERT_PATCHING: "パッチを元に戻し中",
  SCANNING_FILES: "ゲームファイルの整合性を確認中. 完了ファイル{0}/{1}",
  DOWNLOADING_ENVIRONMENT: "環境ファイルダウンロード中",
  DOWNLOADING_ENVIRONMENT_SPEED: "環境ファイルダウンロード中({0}/秒)",
  EXTRACT_ENVIRONMENT: "環境解凍中",
  CONFIGURING_ENVIRONMENT: "環境構成中",
  RESTART_TO_INSTALL: "プログラム再起動",
  PATH_INVALID: "パスが無効です",
  PLEASE_SELECT_A_DIR: "パスを選択してください",
  PATH_INVALID_ASCII_ONLY:
    "パスにはASCII文字のみが含まれていることを確認してください。",
  PATH_INVALID_FORBIDDEN_DIR:
    "「デスクトップ」、「ダウンロード」又は「書類」以外パスを選択してください",
  NOT_SUPPORTED_YET: "非対応機能です",
  PLEASE_WAIT_FOR_LAUNCHER_UPDATE:
    "ただ今、ランチャーはバージョン {0} に対応していません。今後の更新をお待ちください。",
  UNSUPPORTED_VERSION: "非対応バージョンです",
  SELECT_INSTALLATION_DIR:
    "ゲームディレクトリを選択してください。\nゲームを既にインストールしている場合は、ゲームの実行ファイルが保存されている場所を選択してください。",
  CANT_OPEN_GAME_FILE: "ゲームファイルにアクセスできませんでした。",
  CANT_OPEN_GAME_FILE_DESC:
    "ランチャーがゲームファイルにアクセスできませんでした。\nこのダイアログボックスを閉じた後、ゲームのインストール先を変更してください。\n\nこのダイアログボックスが繰り返し表示される場合は、ランチャーがゲームディレクトリにアクセスする権限を持っていることを確認してください。",
  GAME_DIR_CHANGED: "ゲームディレクトリのパスが変更されました。",
  GAME_DIR_CHANGED_DESC:
    "ゲームパスを変更しました。この操作は非対応ですが、後で調整できます。",

  NEW_VERSION_AVAILABLE: "新しいアップデートが利用可能です",
  NEW_VERSION_AVAILABLE_DESC:
    "ランチャーをバージョン {0} に更新しますか？\n 更新内容:\n{1}",

  DOWNLOADING_UPDATE_FILE: "更新ファイルダウンロード中",

  UPGRADE_FUNCTION_TBD: "ただ今、更新機能は実装されていません。",

  DECOMPRESS_FILE_PROGRESS: "ファイル解凍中",
  ALLOCATING_FILE: "ディクス上ファイルを割り当て中",
  DOWNLOADING_FILE_PROGRESS: "ファイルダウンロード中: {0} ({2}/{3}) {1}/秒",

  BACKUP_USER_DATA: "ユーザーデータバックアップ中",
  RECOVER_BACKUP_USER_DATA: "バックアップ復元中",

  INSTALL_DONE: "完了",

  RELAUNCH_REQUIRED: "ランチャーの再起動が必要です",
  RELAUNCH_REQUIRED_DESC:
    "Wineのインストールを完了するために、ランチャーが再起動します。",

  SETTING: "設定",
  SETTING_WINE_VERSION: "Wineディストリビューション",
  SETTING_ASYNC_DXVK: "DXVK 非同期シェーダーコンパイル",
  SETTING_ENABLED: "有効",
  SETTING_DXVK_HUD: "DXVK HUD",
  SETTING_DXVK_HUD_NONE: "なし",
  SETTING_DXVK_HUD_FPS: "FPSのみ",
  SETTING_DXVK_HUD_ALL: "全部",
  SETTING_MTL_HUD: "Metal HUD",
  SETTING_RETINA: "Retinaモード",
  SETTING_LEFT_CMD: "左CMDキーをCTRLキーにマップ",
  SETTING_TURN_OFF_AC_PATCH: "ACパッチを無効にする",
  SETTING_CUSTOM_RESOLUTION: "カスタム解像度",
  SETTING_SAVE: "保存",
  SETTING_CANCEL: "キャンセル",

  SETTING_CHECK_INTEGRITY: "整合性確認",
  SETTING_GAME_INSTALL_DIR: "ゲームインストールディレクトリ",
  // 0.0.27
  SETTING_WINE_VERSION_CONFIRM:
    "変更を確認するには、ここをクリックしてください。",
  SETTING_QUICK_ACTIONS: "クイックアクション",
  SETTING_GENERAL: "全般",
  SETTING_GAME: "ゲーム",
  LANGUAGE_LOCALE_NAME: "日本語",
  SETTING_UI_LOCALE: "ランチャー言語",
  SETTING_RESTART_TO_TAKE_EFFECT: "再起動後に有効になります。",
  SETTING_OPEN_CMD: "Wineコマンドラインツールを起動",
  SETTING_OPEN_GAME_INSTALL_DIR: "ゲームインストールディレクトリを開く",
  SETTING_OPEN_YAAGL_DIR: "YAAGLデータディレクトリを開く",
  SETTING_YAAGL_VERSION: "YAAGLバージョン",

  SETTING_FPS_UNLOCK: "FPS制限解除",
  SETTING_FPS_UNLOCK_DEFAULT: "無効",

  SETTING_ADVANCED: "詳細",
  SETTING_ADVANCED_ALERT:
    "何が起きるか分からない場合は、絶対に何も変更しないでください。",
  SETTING_ADVANCED_VISIBLE: "詳細設定が利用可能になりました。",

  NO_ENOUGH_DISKSPACE: "ディスクの空き容量が足りません。",
  NO_ENOUGH_DISKSPACE_DESC:
    "ディスクに少なくとも {0}GiB（{1}GB）の空き容量が必要です。",

  UPDATE: "ゲーム更新",
  GAME_VERSION_TOO_OLD_DESC:
    "現在お使いゲームバージョン（{0}）は古すぎるため、増分更新を行うことができません。ゲームを再インストールしてください。",

  PREDOWNLOAD_READY: "事前ダウンロード{0}",

  COMMUNITY_WARNING: "コミュニティ警告",
  COMMUNITY_WINE_ALERT:
    "現在選択されているのはコミュニティ版です。このバージョンは公式にサポートされていませんので、不具合の報告はご遠慮ください。",

  SETTING_BLOCK_NET: "起動修正（ホストのブロック）",
  SETTING_TIMEOUT_FIX: "タイムアウト修正",
  SETTING_D3D12: "DirectX 12 (D3DMetal)",
  SETTING_D3D12_RUN:
    "DX12で実行（macOS 27を推奨、RAMが16GB以下のユーザーには非推奨）",
  SETTING_CROSSARCH: "Apple CrossArchitecture",
  SETTING_CROSSARCH_RUN:
    "x64コードをFEXの代わりにApple CrossArchitectureで実行（対応するWineバージョンのみ）",
  SETTING_LICENSES: "ライセンス",
  SETTING_ENABLE_HDR: "HDR有効",

  SETTING_PROXY_ENABLED: "HTTPプロキシ有効",
  SETTING_PROXY_HOST: "HTTPプロキシホスト",
  SETTING_PROXY_DESC:
    "このプロキシ設定はゲームのみに適用され、ランチャー全体には適用されません。",

  SETTING_TURN_ON_STEAM_PATCH: "Steamパッチ有効",

  UPDATE_PROMPT_IGNORE: "更新無視",
  SETTING_CHECK_UPDATE: "YAAGL更新を確認する",
  ALREADY_LATEST_VERSION: "既に最新バージョンを使用しています。",
  D3DMETAL_LICENSE_TITLE: "Game Porting Toolkit {0} 使用許諾契約",
  D3DMETAL_LICENSE_LOADING: en.D3DMETAL_LICENSE_LOADING,
  D3DMETAL_LICENSE_ERROR: en.D3DMETAL_LICENSE_ERROR,
  D3DMETAL_LICENSE_RETRY: en.D3DMETAL_LICENSE_RETRY,
  D3DMETAL_LICENSE_ACKNOWLEDGE: en.D3DMETAL_LICENSE_ACKNOWLEDGE,
  D3DMETAL_LICENSE_ACCEPT: en.D3DMETAL_LICENSE_ACCEPT,

  UPDATE_LAUNCHER: "ランチャー更新",
  GAME_VERSION_INVALID: "無効なゲームバージョン",
  GAME_VERSION_UNREADABLE:
    "インストールされているゲームのバージョンを読み取れませんでした。ゲームファイルを修復または更新する必要があるかもしれません。",
  GAME_VERSION: "ゲームバージョン：",
  SETTING_APPLY_RECOMMENDED_SETTINGS: "推奨設定を適用",
  SETTING_RECOMMENDED_SETTINGS_APPLIED: "推奨設定が適用されました！",
  SETTING_RECOMMENDED_SETTINGS_APPLIED_DESC:
    "変更を適用するには、Yaagl を再起動してください。",
  SETTING_UNINSTALL_YAAGL: "Yaaglを完全にアンインストール",
  SETTING_UNINSTALL_YAAGL_DESC:
    "Yaaglを完全にアンインストールしてもよろしいですか？これにより、すべての設定、Wine プレフィックス、およびデータが削除されます。ゲームファイルは削除されません。Yaaglは直ちに終了します。後でアプリケーションフォルダから Yaagl.app を手動で削除することを忘れないでください。",
  SETUP_TITLE: "初期設定",
  SETUP_DESC:
    "環境ファイルをダウンロードする前に、設定方法を選択してください。",
  SETUP_RECOMMENDED: "推奨設定",
  SETUP_CUSTOM: "カスタム設定",
  SETUP_CONTINUE: "続行",
  FORCE_CLOSE: "強制終了",
  SETTING_DXMT_MAX_FRAMERATE: "カスタムモニターリフレッシュレート (Hz)",
  SETTING_DXMT_MAX_FRAMERATE_DESC:
    "FPSが60未満に制限される場合（144Hzモニターで48FPSになるなど）、有効にしてモニターのリフレッシュレート（例：144）を入力してください。",
  SETTING_GAME_CONTROLLER_FIX:
    "ゲームコントローラーの修正（すべてのコントローラーで動作するとは限りません）",
  SETTING_GAME_RUNNING_NOTICE:
    "ゲームは現在実行中です。設定の変更は、ゲームを完全に終了して再起動した後にのみ反映されます。ゲームの実行中は一部の操作を利用できません。",
  CLOSE_LAUNCHER_CONFIRM_TITLE: "ランチャーを閉じますか？",
  CLOSE_LAUNCHER_GAME_RUNNING_DESC:
    "ゲームは現在実行中です。今ランチャーを閉じると、次回ランチャーを起動するまでゲームパッチが復元されません。本当に閉じますか？",
  CLOSE_LAUNCHER_BUSY_DESC:
    "現在処理を実行中です。今ランチャーを閉じると、ファイルが不完全な状態になる可能性があります。本当に閉じますか？",
  SETTING_COPY_LOGS: "ログをコピー",
  SETTING_COPY_LOGS_LAUNCHER: "ランチャー",
  SETTING_COPY_LOGS_GAME: "ゲーム",
  SETTING_COPY_LOGS_SUCCESS: "ログをクリップボードにコピーしました",
  SETTING_COPY_LOGS_SUCCESS_DESC:
    "{0} をコピーしました。⌘V で貼り付けて共有できます。",
  SETTING_COPY_LOGS_EMPTY: "ログファイルが見つかりません。",
  SETTING_COPY_LOGS_FAILED: "ログのコピーに失敗しました",
  SETTING_GAME_LAUNCH_ARGS: "カスタム起動引数",
  SETTING_GAME_LAUNCH_ARGS_DESC:
    "ゲーム実行時に追加で渡すコマンドライン引数（空欄でデフォルト）。例: -job-worker-count 6、-monitor 1",
};
