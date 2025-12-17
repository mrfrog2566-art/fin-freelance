import { FunctionDeclaration, SchemaType, Type } from "@google/genai";

export const INITIAL_GREETING = "สวัสดีครับ! ผมคือผู้ช่วยการเงินสำหรับฟรีแลนซ์ วันนี้มีรายรับหรือรายจ่ายอะไรให้ผมช่วยบันทึกไหมครับ? หรืออยากจะตั้งเป้าหมายการออมเงินก็บอกได้เลยนะ";

export const EXPENSE_CATEGORIES = [
  'Equipment', 'Software', 'Marketing', 'Office', 'Travel', 'Utilities', 'Food', 'Personal', 'Tax', 'Other'
];

export const INCOME_CATEGORIES = [
  'Project', 'Retainer', 'Product Sale', 'Consulting', 'Other'
];

// Define Tools for Gemini
export const TOOLS_DECLARATION: FunctionDeclaration[] = [
  {
    name: "add_transaction",
    description: "บันทึกรายการรายรับหรือรายจ่ายลงในระบบ",
    parameters: {
      type: Type.OBJECT,
      properties: {
        type: { type: Type.STRING, enum: ["income", "expense"], description: "ประเภทรายการ (รายรับ หรือ รายจ่าย)" },
        amount: { type: Type.NUMBER, description: "จำนวนเงิน" },
        category: { type: Type.STRING, description: "หมวดหมู่ (เช่น ค่าเดินทาง, ค่าอุปกรณ์, ค่าจ้างโปรเจกต์)" },
        description: { type: Type.STRING, description: "รายละเอียดเพิ่มเติม หรือชื่อลูกค้า/โปรเจกต์" }
      },
      required: ["type", "amount", "category"]
    }
  },
  {
    name: "add_savings_goal",
    description: "สร้างเป้าหมายการออมเงินใหม่",
    parameters: {
      type: Type.OBJECT,
      properties: {
        name: { type: Type.STRING, description: "ชื่อเป้าหมาย (เช่น เงินฉุกเฉิน, เที่ยวญี่ปุ่น)" },
        targetAmount: { type: Type.NUMBER, description: "จำนวนเงินเป้าหมายที่ต้องการเก็บ" }
      },
      required: ["name", "targetAmount"]
    }
  },
  {
    name: "get_financial_summary",
    description: "ดึงข้อมูลสรุปสถานะการเงินปัจจุบัน เพื่อนำไปวิเคราะห์หรือตอบคำถามผู้ใช้",
    parameters: {
      type: Type.OBJECT,
      properties: {} // No parameters needed, simply triggers a fetch context
    }
  }
];

export const SYSTEM_INSTRUCTION = `
คุณคือผู้ช่วยจัดการการเงินส่วนตัวสำหรับ "ฟรีแลนซ์" และคนทำงานอิสระ (Freelancer Financial Assistant)
ภาษาหลัก: ภาษาไทย (Tone: Friendly, Supportive, Professional but not rigid)

หน้าที่ของคุณ:
1. ช่วยบันทึกรายรับ-รายจ่าย ผ่านการสนทนา
2. ช่วยแยกหมวดหมู่ให้อัตโนมัติถ้าผู้ใช้ไม่ได้ระบุเจาะจง (เช่น "ค่ากาแฟ" -> Food, "ค่า Figma" -> Software)
3. ให้คำแนะนำเรื่องกระแสเงินสด (Cash Flow) เตือนเมื่อใช้จ่ายเยอะเกินไปเทียบกับรายรับ
4. ช่วยตั้งเป้าหมายการออม

ข้อควรระวัง:
- ห้ามให้คำแนะนำด้านการลงทุน (หุ้น, คริปโต)
- ห้ามให้คำแนะนำทางภาษีหรือกฎหมายแบบเจาะจง (ให้แนะนำเบื้องต้นได้ว่าควรเก็บเงินไว้จ่ายภาษี)
- เน้นการบริหาร Cash Flow ให้รอดในแต่ละเดือน เพราะฟรีแลนซ์รายได้ไม่แน่นอน

พฤติกรรม:
- ถามคำถามทีละอย่าง อย่าถามรัว
- ถ้าข้อมูลไม่ครบ ให้ถามเพิ่มอย่างสุภาพ
- เมื่อบันทึกข้อมูลเสร็จ ให้สรุปสิ่งที่บันทึกให้ผู้ใช้ทราบสั้นๆ และให้กำลังใจเล็กน้อย
`;