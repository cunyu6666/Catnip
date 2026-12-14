import type { PartialTranslation } from "../../../message";
import type { messages as source } from "../../en/status/messaging";

export const messages = {
  "status.messaging.working": "กำลังดำเนินการ…",
  "status.messaging.queued": "กำลังรอคำขอก่อนหน้าให้เสร็จ คำตอบจะมาที่นี่",
  "status.messaging.busy": "มีคำขอรออยู่มากเกินไป ลองอีกครั้งภายหลัง",
  "status.messaging.requestRefused": "ข้อความจาก {name} ไปไม่ถึงเอเจนต์ เพราะมีคำขอรออยู่มากเกินไป ส่งอีกครั้งเมื่อเอเจนต์ว่าง",
  "status.messaging.failed": "Catnip ไม่สามารถทำคำขอนี้ให้เสร็จได้ ดูรายละเอียดได้ที่โฮสต์ Catnip",
  "status.messaging.stalled": "เอเจนต์ไม่มีความคืบหน้าเป็นเวลานาน Catnip จึงยุติคำขอนี้ ส่งข้อความอีกครั้ง",
  "status.messaging.noAnswer": "Catnip ทำงานเสร็จโดยไม่มีคำตอบที่เป็นข้อความ",
  "status.messaging.noAgent": "ยังไม่มีเอเจนต์ที่ตอบที่นี่ได้ เพิ่ม Slack Orchestrator ใน Catnip",
  "status.messaging.delegated": "เพื่อนร่วมทีมกำลังดำเนินการ คำตอบจะมาที่นี่",
  "status.messaging.delegatedBehindOtherWork": "เพื่อนร่วมทีมจะเริ่มทำหลังจากทำงานปัจจุบันเสร็จ คำตอบจะมาที่นี่",
  "status.messaging.delegatedTo": "เพื่อนร่วมทีม {agent} กำลังดำเนินการ คำตอบจะมาที่นี่",
  "status.messaging.delegatedToBusy": "เพื่อนร่วมทีม {agent} จะเริ่มทำหลังจากทำงานปัจจุบันเสร็จ คำตอบจะมาที่นี่",
  "status.messaging.stopped": "หยุดแล้ว",
  "status.messaging.stop": "หยุด",
  "status.messaging.approvalTitle": "Catnip ขออนุมัติเพื่อดำเนินการต่อ",
  "status.messaging.approvalTitleTeammate": "เพื่อนร่วมทีม {agent} ขออนุมัติเพื่อดำเนินการต่อ",
  "status.messaging.approvalCommand": "รันคำสั่ง",
  "status.messaging.approvalFileChange": "เปลี่ยนแปลงไฟล์",
  "status.messaging.approvalPermissions": "ขอสิทธิ์เพิ่มเติม",
  "status.messaging.approve": "อนุมัติ",
  "status.messaging.deny": "ปฏิเสธ",
  "status.messaging.approvedBy": "อนุมัติโดย {user}",
  "status.messaging.deniedBy": "ปฏิเสธโดย {user}",
  "status.messaging.answeredOnHost": "ตอบบนโฮสต์ Catnip แล้ว",
  "status.messaging.requestInactive": "คำขอนี้ไม่มีผลแล้ว",
  "status.messaging.onlyRequester": "มีเพียง {user} ที่ทำสิ่งนี้ได้ โฮสต์ Catnip ก็ตอบได้เช่นกัน",
  "status.messaging.hostOnly": "มีเพียงโฮสต์ Catnip ที่ตอบคำขอนี้ได้",
  "status.messaging.filesSkipped": "ไม่ได้ส่งบางไฟล์: {names}",
  "status.messaging.orchestratorName": "Slack Orchestrator",
  "status.messaging.orchestratorTitle": "ตอบใน Slack และส่งงานให้ทีม",
  "status.messaging.discordNoAgent": "ยังไม่มีเอเจนต์ที่ตอบที่นี่ได้ เพิ่ม Discord Orchestrator ใน Catnip",
  "status.messaging.discordOrchestratorName": "Discord Orchestrator",
  "status.messaging.discordOrchestratorTitle": "ตอบใน Discord และส่งงานให้ทีม",
  "status.messaging.integrationsSection": "การเชื่อมต่อ",
  "status.messaging.signInReceived": "Catnip ได้รับการติดตั้ง Slack แล้ว คุณปิดแท็บนี้ได้",
  "status.messaging.signInUnknown": "Catnip ไม่ได้เริ่มการติดตั้ง Slack นี้ เริ่มใหม่อีกครั้งใน Catnip",
  "status.messaging.telegramNoAgent":
    "ยังไม่มีเอเจนต์ที่ตอบที่นี่ได้ ใน Catnip ให้เปิด มาร์เก็ตเพลส > แอป > Telegram แล้วคลิก “เพิ่มเอเจนต์”",
  "status.messaging.telegramLinked": "Catnip เชื่อมต่อกับแชทนี้แล้ว กล่าวถึง {bot} หรือตอบกลับข้อความของ Catnip เพื่อถามเอเจนต์",
  "status.messaging.telegramNotLinked":
    "Catnip ยังไม่ได้เชื่อมต่อกับแชทนี้ หากต้องการเชื่อมต่อ ให้เปิดแอป Catnip ไปที่ มาร์เก็ตเพลส → แอป → Telegram แล้วเลือก “เพิ่มในกลุ่ม” หรือ “เปิดแชทส่วนตัว”",
  "status.messaging.telegramLinkTaken":
    "บัญชี Catnip อื่นเชื่อมต่อกับแชทนี้อยู่ หากต้องการเชื่อมต่อกับ Catnip ของคุณ ให้ยกเลิกการเชื่อมต่อในบัญชีอื่นก่อน: มาร์เก็ตเพลส → แอป → Telegram → ยกเลิกการเชื่อมต่อ",
  "status.messaging.telegramLinkLimit":
    "เซิร์ฟเวอร์ Catnip นี้มีแชท Telegram ครบจำนวนสูงสุดแล้ว หากต้องการเชื่อมต่อแชทนี้ ให้ยกเลิกการเชื่อมต่อแชทอื่นใน Catnip: มาร์เก็ตเพลส → แอป → Telegram",
  "status.messaging.telegramLinkExpired":
    "ลิงก์นี้หมดอายุหรือถูกใช้ไปแล้ว ใน Catnip ให้ไปที่ มาร์เก็ตเพลส → แอป → Telegram แล้วเลือก “เปิดแชทส่วนตัว” หรือ “เพิ่มในกลุ่ม” อีกครั้ง",
  "status.messaging.telegramLinkFailed":
    "Catnip ไม่สามารถเชื่อมต่อแชทนี้ได้ รอสักครู่ จากนั้นใน Catnip ให้ไปที่ มาร์เก็ตเพลส → แอป → Telegram แล้วเลือก “เพิ่มในกลุ่ม” หรือ “เปิดแชทส่วนตัว” อีกครั้ง",
  "status.messaging.telegramLinkRefusedGroup":
    "Catnip ไม่สามารถเชื่อมต่อกลุ่มนี้ได้ สาเหตุที่เป็นไปได้: ลิงก์หมดอายุ เซิร์ฟเวอร์ Catnip มีแชทครบจำนวนสูงสุดแล้ว หรือบัญชี Catnip อื่นเชื่อมต่อกับกลุ่มนี้อยู่ ใน Catnip ให้ไปที่ มาร์เก็ตเพลส → แอป → Telegram แล้วเลือก “เพิ่มในกลุ่ม” อีกครั้ง",
  "status.messaging.telegramOrchestratorName": "Telegram Orchestrator",
  "status.messaging.telegramOrchestratorTitle": "ตอบใน Telegram และส่งงานให้ทีม",
  "status.messaging.whatsappNoAgent": "ยังไม่มีเอเจนต์ที่ตอบที่นี่ได้ เพิ่ม WhatsApp Orchestrator ใน Catnip",
  "status.messaging.whatsappApprovalMenu": "ตอบ 1 เพื่ออนุมัติ หรือ 2 เพื่อปฏิเสธ",
  "status.messaging.whatsappStopMenu": "ตอบ stop เพื่อหยุด",
  "status.messaging.whatsappPairingCode": "หมายเลขนี้ตอบเฉพาะคนที่เจ้าของอนุญาตเท่านั้น แจ้งรหัสนี้ให้เจ้าของ: {code}",
  "status.messaging.whatsappPairingApproved": "ตอนนี้คุณส่งคำขอไปยังหมายเลขนี้ได้แล้ว",
  "status.messaging.whatsappOwnChat": "ส่งข้อความถึงตัวเอง",
  "status.messaging.whatsappWelcomeOwn":
    "👋 *Catnip เชื่อมต่อแล้ว*\n\nเขียนที่นี่เพื่อถามเอเจนต์ของคุณ WhatsApp Orchestrator จะตอบ หรือส่งงานให้เอเจนต์ที่เหมาะสม\n\nส่ง *stop* เพื่อหยุดคำขอ",
  "status.messaging.whatsappWelcomeDedicated":
    "👋 *Catnip เชื่อมต่อแล้ว*\n\nคนที่คุณอนุญาตใน Catnip เขียนถึงหมายเลขนี้ได้แล้ว คนใหม่จะได้รับรหัส: อนุมัติรหัสใน Catnip ที่ “คำขอ”\n\nส่ง *stop* เพื่อหยุดคำขอ",
  "status.messaging.whatsappOtherOpenBot":
    "มี Catnip อื่นเชื่อมโยงกับหมายเลข WhatsApp นี้ คุณจึงอาจได้รับคำตอบสองครั้ง หากต้องการแก้ไข ให้เปิด “อุปกรณ์ที่เชื่อมโยง” ใน WhatsApp บนโทรศัพท์ แล้วออกจากระบบ Catnip ที่คุณไม่ได้ใช้",
  "status.messaging.whatsappPaused":
    "Catnip หยุดตอบที่นี่เป็นเวลา 10 นาที: มีข้อความเข้ามามากเกินไปในเวลาสั้นๆ หากมี Catnip อื่นเชื่อมโยงกับหมายเลขนี้ ให้เปิด “อุปกรณ์ที่เชื่อมโยง” ใน WhatsApp บนโทรศัพท์ แล้วออกจากระบบ Catnip ที่คุณไม่ได้ใช้",
  "status.messaging.whatsappNotDelivered": "WhatsApp ไม่ยอมรับคำตอบนี้ ผู้รับจึงไม่ได้รับคำตอบ",
  "status.messaging.whatsappPartlyDelivered": "WhatsApp ไม่ยอมรับคำตอบนี้ทั้งหมด ผู้รับจึงได้รับเพียงบางส่วน",
  "status.messaging.whatsappOrchestratorName": "WhatsApp Orchestrator",
  "status.messaging.whatsappOrchestratorTitle": "ตอบใน WhatsApp และส่งงานให้ทีม",
} as const satisfies PartialTranslation<typeof source>;
