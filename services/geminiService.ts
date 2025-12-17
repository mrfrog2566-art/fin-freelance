import { GoogleGenAI, Chat, LiveServerMessage } from "@google/genai";
import { TOOLS_DECLARATION, SYSTEM_INSTRUCTION } from "../constants";
import { Transaction, SavingsGoal } from "../types";

// We maintain the chat instance outside the component to persist session during re-renders if needed,
// though inside a Ref in React is usually safer for SPA. Here we'll generate it on demand or pass it.

export const initializeGeminiChat = () => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) {
    console.error("API Key is missing");
    return null;
  }
  
  const ai = new GoogleGenAI({ apiKey });
  const chat = ai.chats.create({
    model: "gemini-2.5-flash",
    config: {
      systemInstruction: SYSTEM_INSTRUCTION,
      tools: [{ functionDeclarations: TOOLS_DECLARATION }],
    },
  });

  return chat;
};

// Types for our internal tool handlers
interface ToolHandlers {
  addTransaction: (data: { type: string; amount: number; category: string; description?: string }) => void;
  addSavingsGoal: (data: { name: string; targetAmount: number }) => void;
  getFinancialSummary: () => { balance: number; incomeTotal: number; expenseTotal: number };
}

export const sendMessageToGemini = async (
  chat: Chat,
  message: string,
  toolHandlers: ToolHandlers
): Promise<string> => {
  try {
    // 1. Send user message
    const result = await chat.sendMessage({ message });
    
    // 2. Check for function calls
    const candidates = result.candidates;
    if (!candidates || candidates.length === 0) return "ขออภัยครับ เกิดข้อผิดพลาดในการเชื่อมต่อ";

    const content = candidates[0].content;
    const parts = content.parts;

    // Iterate parts to find function calls
    for (const part of parts) {
      if (part.functionCall) {
        const { name, args } = part.functionCall;
        let functionResponseResult: any = { result: "Success" };

        console.log(`🤖 Tool Call: ${name}`, args);

        // Execute local logic based on tool name
        if (name === "add_transaction") {
            const type = args['type'] as string;
            // Normalize type
            const finalType = type.toLowerCase().includes('income') || type.includes('รายรับ') ? 'income' : 'expense';
            
            toolHandlers.addTransaction({
              type: finalType,
              amount: Number(args['amount']),
              category: args['category'] as string,
              description: args['description'] as string || 'General'
            });
            functionResponseResult = { result: `Transaction recorded: ${finalType} ${args['amount']} THB` };
        } else if (name === "add_savings_goal") {
            toolHandlers.addSavingsGoal({
              name: args['name'] as string,
              targetAmount: Number(args['targetAmount'])
            });
            functionResponseResult = { result: `Savings goal created: ${args['name']}` };
        } else if (name === "get_financial_summary") {
            const summary = toolHandlers.getFinancialSummary();
            functionResponseResult = summary;
        }

        // 3. Send Function Response back to Gemini
        const responsePart = {
            functionResponse: {
                name: name,
                response: functionResponseResult
            }
        };

        const finalResult = await chat.sendMessage({ message: [responsePart] }); // Send response part as array
        return finalResult.text || "ดำเนินการเรียบร้อยครับ";
      }
    }

    // If no tool call, just return text
    return result.text || "ไม่สามารถตอบกลับได้ในขณะนี้";

  } catch (error) {
    console.error("Gemini Error:", error);
    return "ขออภัยครับ ระบบขัดข้องชั่วคราว ลองใหม่อีกครั้งนะครับ";
  }
};