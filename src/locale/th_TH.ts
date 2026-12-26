import { zh_CN } from "./zh_CN";
import { en } from "@locale/en";

export const th_TH: typeof zh_CN = {
  CHECKING_GAME: "กำลังตรวจสอบเกม",
  RESUME: "ดำเนินการต่อ",
  PAUSE: "หยุดชั่วคราว",
  PAUSING: "กำลังหยุดชั่วคราว…",
  PAUSED: "หยุดชั่วคราวแล้ว",
  TIME_REMAINING: "เหลือ {0} วินาที",
  CONTENT_LANG_ID: "th-th",
  LAUNCH: "เริ่มเกม",
  INSTALL: "ดาวน์โหลด",
  UPDATING: "กำลังอัปเดต",
  DOWNLOADING: "กำลังดาวน์โหลด",
  FIXING_FILES: "กำลังซ่อมแซมไฟล์เกม {0}/{1}",
  PATCHING: "กำลังแก้ไขไฟล์เกม",
  GAME_RUNNING: "เกมกำลังทำงาน (ห้ามปิดลันเชอร์เด็ดขาด)",
  REVERT_PATCHING: "กำลังย้อนคืนแพตช์",
  SCANNING_FILES: "กำลังตรวจสอบความสมบูรณ์ของไฟล์เกม, สำเร็จไปแล้ว {0}/{1}",
  DOWNLOADING_ENVIRONMENT: "กำลังดาวน์โหลดไฟล์ระบบ",
  DOWNLOADING_ENVIRONMENT_SPEED: "กำลังดาวน์โหลดไฟล์ระบบ ({0}/s)",
  EXTRACT_ENVIRONMENT: "กำลังแตกไฟล์ระบบ",
  CONFIGURING_ENVIRONMENT: "กำลังตั้งค่าไฟล์ระบบ",
  RESTART_TO_INSTALL: "รีสตาร์ทโปรแกรม",
  PATH_INVALID: "ตำแหน่งไฟล์ไม่ถูกต้อง",
  PLEASE_SELECT_A_DIR: "กรุณาเลือกตำแหน่งไฟล์",
  PATH_INVALID_ASCII_ONLY: "กรุณาเลือกตำแหน่งไฟล์ที่มีตัวอักษร ASCII เท่านั้น",
  PATH_INVALID_FORBIDDEN_DIR:
    'กรุณาเลือกตำแหน่งไฟล์ที่ไม่ได้อยู่ใน "Desktop", "Downloads" หรือ "Documents"',
  NOT_SUPPORTED_YET: "ยังไม่รองรับ",
  PLEASE_WAIT_FOR_LAUNCHER_UPDATE:
    "ขณะนี้ลันเชอร์ยังไม่รองรับเวอร์ชัน {0} โปรดรอการอัปเดตเพิ่มเติม",
  UNSUPPORTED_VERSION: "เวอร์ชันไม่รองรับ",
  SELECT_INSTALLATION_DIR:
    "กรุณาเลือกไดเรกทอรีสำหรับติดตั้งเกม\nหากคุณติดตั้งเกมเรียบร้อยแล้ว, ให้เลือกตำแหน่งของไฟล์ที่ใช้สำหรับรันเกม",
  CANT_OPEN_GAME_FILE: "ไม่สามารถเข้าถึงไฟล์เกมได้",
  CANT_OPEN_GAME_FILE_DESC:
    "ลันเชอร์ไม่สามารถเข้าถึงไฟล์เกมได้\nกรุณาปรับเปลี่ยนไดเรกทอรีติดตั้งเกมหลังจากนี้\n\nหากข้อความนี้ปรากฏขึ้นซ้ำๆ, โปรดตรวจสอบให้แน่ใจว่าลันเชอร์ได้รับสิทธิ์ในการเข้าถึงไดเรกทอรีของเกม",
  GAME_DIR_CHANGED: "ตำแหน่งไปยังไดเรกทอรีเกมมีการเปลี่ยนแปลง",
  GAME_DIR_CHANGED_DESC:
    "ตรวจพบการเปลี่ยนแปลงตำแหน่งของเกม โปรดระบุตำแหน่งใหม่ในการตั้งค่าเพื่อให้ทำงานได้อย่างถูกต้อง",

  NEW_VERSION_AVAILABLE: "มีการอัปเดตเวอร์ชันใหม่",
  NEW_VERSION_AVAILABLE_DESC:
    "ต้องการอัปเดตเป็นเวอร์ชัน {0} หรือไม่?\n\nเปลี่ยนแปลง:\n{1}",

  DOWNLOADING_UPDATE_FILE: "กำลังดาวน์โหลดไฟล์อัปเดต",

  UPGRADE_FUNCTION_TBD: "ฟังก์ชันอัปเดตยังไม่พร้อมใช้งานในขณะนี้",

  DECOMPRESS_FILE_PROGRESS: "กำลังแตกไฟล์",
  ALLOCATING_FILE: "กำลังจัดสรรพื้นที่ไฟล์บนดิสก์",
  DOWNLOADING_FILE_PROGRESS: "กำลังดาวน์โหลดไฟล์: {0} ({2}/{3}) {1}/s",

  BACKUP_USER_DATA: "กำลังสำรองข้อมูลผู้ใช้",
  RECOVER_BACKUP_USER_DATA: "กำลังกู้คืนข้อมูลสำรอง",

  INSTALL_DONE: "เสร็จสิ้น",

  RELAUNCH_REQUIRED: "ต้องรีสตาร์ทโปรแกรม",
  RELAUNCH_REQUIRED_DESC:
    "ลันเชอร์จะทำการรีสตาร์ทเพื่อดำเนินการติดตั้ง wine ให้เสร็จสมบูรณ์",

  SETTING: "ตั้งค่า",
  SETTING_WINE_VERSION: "Wine Distribution",
  SETTING_ASYNC_DXVK: "DXVK Asynchronous Shader Compiling",
  SETTING_ENABLED: "เปิดใช้งาน",
  SETTING_DXVK_HUD: "DXVK HUD",
  SETTING_DXVK_HUD_NONE: "ไม่แสดง",
  SETTING_DXVK_HUD_FPS: "แสดงเฉพาะ FPS",
  SETTING_DXVK_HUD_ALL: "แสดงทั้งหมด",
  SETTING_MTL_HUD: "Metal HUD",
  SETTING_RETINA: "โหมด Retina",
  SETTING_LEFT_CMD: "แมปปุ่ม CMD ซ้ายเป็น CTRL",
  SETTING_TURN_OFF_AC_PATCH: "ปิดการใช้งานแพตช์ AC",
  SETTING_CUSTOM_RESOLUTION: "Custom resolution",
  SETTING_SAVE: "บันทึก",
  SETTING_CANCEL: "ยกเลิก",

  SETTING_CHECK_INTEGRITY: "ตรวจสอบความสมบูรณ์ของไฟล์",
  SETTING_GAME_INSTALL_DIR: "ไดเรกทอรีติดตั้งเกม",
  // 0.0.27
  SETTING_WINE_VERSION_CONFIRM: "ยืนยัน",
  SETTING_QUICK_ACTIONS: "Quick Actions",
  SETTING_GENERAL: "ทั่วไป",
  SETTING_GAME: "เกม",
  LANGUAGE_LOCALE_NAME: "ไทย",
  SETTING_UI_LOCALE: "ภาษาของลันเชอร์",
  SETTING_RESTART_TO_TAKE_EFFECT: "การตั้งค่านี้จะมีผลหลังจากรีสตาร์ท",
  SETTING_OPEN_CMD: "เปิด Wine Command Line Tool",
  SETTING_OPEN_GAME_INSTALL_DIR: "เปิดไดเรกทอรีติดตั้งเกม",
  SETTING_OPEN_YAAGL_DIR: "เปิดไดเรกทอรีข้อมูล YAAGL",
  SETTING_YAAGL_VERSION: "เวอร์ชัน YAAGL",

  SETTING_FPS_UNLOCK: "ปลดล็อกจำกัด FPS",
  SETTING_FPS_UNLOCK_DEFAULT: "ปิดใช้งาน",

  SETTING_ADVANCED: "ขั้นสูง",
  SETTING_ADVANCED_ALERT:
    "อย่าเปลี่ยนแปลงอะไรเด็ดขาด, เว้นแต่คุณจะรู้ว่ากำลังทำอะไรอยู่",
  SETTING_ADVANCED_VISIBLE: "การตั้งค่าขั้นสูงพร้อมใช้งานแล้ว",

  NO_ENOUGH_DISKSPACE: "มีพื้นที่บนดิสก์ไม่เพียงพอ",
  NO_ENOUGH_DISKSPACE_DESC: "ต้องการพื้นที่ว่างบนดิสก์อย่างน้อย {0}GiB ({1}GB)",

  UPDATE: "อัปเดตเกม",
  GAME_VERSION_TOO_OLD_DESC:
    "เนื่องจากเวอร์ชันเกม ({0}) เก่าเกินไป จึงไม่สามารถอัปเดตแพตช์ได้ กรุณาติดตั้งเกมใหม่ทั้งหมด",

  PREDOWNLOAD_READY: "ดาวน์โหลดล่วงหน้า {0}",

  COMMUNITY_WARNING: "คำเตือนจากชุมชน",
  COMMUNITY_WINE_ALERT:
    "เวอร์ชันที่เลือกคือเวอร์ชันจากชุมชน ซึ่งไม่ได้รับการสนับสนุนอย่างเป็นทางการ กรุณาอย่ารายงานปัญหาใดๆ มา",

  SETTING_BLOCK_NET: "Launch Fix(block hosts)",
  SETTING_TIMEOUT_FIX: "Timeout Fix",
  SETTING_D3D12: "DirectX 12 (D3DMetal)",
  SETTING_D3D12_RUN:
    "เรียกใช้ด้วย DX12 (แนะนำ macOS 27, ไม่แนะนำสำหรับผู้ใช้ที่มี RAM 16GB หรือน้อยกว่า)",
  SETTING_CROSSARCH: "Apple CrossArchitecture",
  SETTING_CROSSARCH_RUN:
    "เรียกใช้โค้ด x64 ด้วย Apple CrossArchitecture แทน FEX (เฉพาะ Wine เวอร์ชันที่รองรับ)",
  SETTING_LICENSES: en.SETTING_LICENSES, // TODO: Translate
  SETTING_ENABLE_HDR: "เปิดใช้ HDR",

  SETTING_PROXY_ENABLED: en.SETTING_PROXY_ENABLED, // TODO: Translate
  SETTING_PROXY_HOST: en.SETTING_PROXY_HOST, // TODO: Translate
  SETTING_PROXY_DESC: en.SETTING_PROXY_DESC, // TODO: Translate

  SETTING_TURN_ON_STEAM_PATCH: en.SETTING_TURN_ON_STEAM_PATCH, // TODO: Translate

  UPDATE_PROMPT_IGNORE: "ละเว้นการอัปเดต",
  SETTING_CHECK_UPDATE: "ตรวจสอบการอัปเดต YAAGL",
  ALREADY_LATEST_VERSION: "คุณใช้เวอร์ชันล่าสุดอยู่แล้ว",
  D3DMETAL_LICENSE_TITLE: "ข้อตกลงสิทธิ์การใช้งาน Game Porting Toolkit {0}",
  D3DMETAL_LICENSE_LOADING: en.D3DMETAL_LICENSE_LOADING,
  D3DMETAL_LICENSE_ERROR: en.D3DMETAL_LICENSE_ERROR,
  D3DMETAL_LICENSE_RETRY: en.D3DMETAL_LICENSE_RETRY,
  D3DMETAL_LICENSE_ACKNOWLEDGE: en.D3DMETAL_LICENSE_ACKNOWLEDGE,
  D3DMETAL_LICENSE_ACCEPT: en.D3DMETAL_LICENSE_ACCEPT,

  UPDATE_LAUNCHER: "อัปเดต Launcher",
  GAME_VERSION_INVALID: "เวอร์ชันเกมไม่ถูกต้อง",
  GAME_VERSION_UNREADABLE:
    "ไม่สามารถอ่านเวอร์ชันเกมที่ติดตั้งได้ คุณอาจต้องซ่อมแซมหรืออัปเดตไฟล์เกมของคุณ",
  GAME_VERSION: "เวอร์ชันเกม: ",
  SETTING_APPLY_RECOMMENDED_SETTINGS: "ใช้การตั้งค่าที่แนะนำ",
  SETTING_RECOMMENDED_SETTINGS_APPLIED: "ใช้การตั้งค่าที่แนะนำแล้ว!",
  SETTING_RECOMMENDED_SETTINGS_APPLIED_DESC:
    "โปรดปิดและเริ่ม Yaagl ใหม่เพื่อใช้การเปลี่ยนแปลง",
  SETTING_UNINSTALL_YAAGL: "ถอนการติดตั้ง Yaagl อย่างสมบูรณ์",
  SETTING_UNINSTALL_YAAGL_DESC:
    "คุณแน่ใจหรือไม่ว่าต้องการถอนการติดตั้ง Yaagl อย่างสมบูรณ์ การดำเนินการนี้จะลบการกำหนดค่า, Wine prefixes และข้อมูลทั้งหมด ไฟล์เกมของคุณจะไม่ถูกลบ Yaagl จะปิดทันที โปรดจำไว้ว่าต้องลบแอป Yaagl.app ออกจากโฟลเดอร์ Applications ของคุณด้วยตนเองในภายหลัง",
  SETUP_TITLE: "การตั้งค่าเริ่มต้น",
  SETUP_DESC: "เลือกวิธีที่คุณต้องการตั้งค่าระบบ Wine ก่อนดาวน์โหลด",
  SETUP_RECOMMENDED: "การตั้งค่าที่แนะนำ",
  SETUP_CUSTOM: "การตั้งค่าแบบกำหนดเอง",
  SETUP_CONTINUE: "ดำเนินการต่อ",
  FORCE_CLOSE: "บังคับปิด",
  SETTING_DXMT_MAX_FRAMERATE: "กำหนดอัตรารีเฟรชหน้าจอเอง (Hz)",
  SETTING_DXMT_MAX_FRAMERATE_DESC:
    "เปิดใช้งานและป้อนอัตรารีเฟรชของจอภาพ (เช่น 144 สำหรับหน้าจอ 144Hz) หาก FPS ของคุณถูกจำกัดไว้ต่ำกว่า 60",
  SETTING_GAME_CONTROLLER_FIX: "แก้ไขจอยเกม (อาจใช้ไม่ได้กับจอยเกมทุกรุ่น)",
  SETTING_GAME_RUNNING_NOTICE:
    "เกมกำลังทำงานอยู่ การเปลี่ยนแปลงการตั้งค่าจะมีผลหลังจากปิดเกมอย่างสมบูรณ์และเปิดเกมใหม่อีกครั้งเท่านั้น บางการดำเนินการไม่สามารถใช้งานได้ขณะเกมกำลังทำงาน",
  CLOSE_LAUNCHER_CONFIRM_TITLE: "ปิดตัวเรียกใช้งานหรือไม่?",
  CLOSE_LAUNCHER_GAME_RUNNING_DESC:
    "เกมกำลังทำงานอยู่ การปิดตัวเรียกใช้งานตอนนี้จะทำให้ไม่สามารถย้อนกลับแพตช์ของเกมได้จนกว่าจะเปิดตัวเรียกใช้งานครั้งถัดไป คุณแน่ใจหรือไม่ว่าต้องการปิด?",
  CLOSE_LAUNCHER_BUSY_DESC:
    "กำลังมีการดำเนินการอยู่ การปิดตัวเรียกใช้งานตอนนี้อาจทำให้ไฟล์อยู่ในสถานะที่ไม่สมบูรณ์ คุณแน่ใจหรือไม่ว่าต้องการปิด?",
  SETTING_COPY_LOGS: "คัดลอกบันทึก",
  SETTING_COPY_LOGS_LAUNCHER: "ตัวเปิด",
  SETTING_COPY_LOGS_GAME: "เกม",
  SETTING_COPY_LOGS_SUCCESS: "คัดลอกไฟล์บันทึกไปยังคลิปบอร์ดแล้ว",
  SETTING_COPY_LOGS_SUCCESS_DESC: "คัดลอก {0} แล้ว กด ⌘V เพื่อวางและแชร์",
  SETTING_COPY_LOGS_EMPTY: "ไม่พบไฟล์บันทึก",
  SETTING_COPY_LOGS_FAILED: "ไม่สามารถคัดลอกไฟล์บันทึกได้",
  SETTING_GAME_LAUNCH_ARGS: "อาร์กิวเมนต์เริ่มต้นแบบกำหนดเอง",
  SETTING_GAME_LAUNCH_ARGS_DESC:
    "อาร์กิวเมนต์บรรทัดคำสั่งเพิ่มเติมสำหรับไฟล์เรียกใช้เกม (เว้นว่างไว้เพื่อใช้ค่าเริ่มต้น) เช่น -job-worker-count 6 หรือ -monitor 1",
};
