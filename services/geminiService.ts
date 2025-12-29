import { GoogleGenAI } from "@google/genai";
import { Task, Goal, Transaction } from "../types";

// Fix: Strictly using process.env.API_KEY directly for initialization as per guidelines
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const getAdvancedCoachAdvice = async (
  tasks: Task[],
  goals: Goal[],
  transactions: Transaction[]
) => {
  try {
    const context = {
      currentTime: new Date().toLocaleString('uz-UZ'),
      taskSummary: {
        total: tasks.length,
        completed: tasks.filter(t => t.status === 'done').length,
        urgent: tasks.filter(t => t.priority === 'urgent').length
      },
      goalSummary: goals.map(g => ({ title: g.title, progress: g.progress })),
      financeSummary: transactions.slice(0, 5)
    };

    // Fix: Using correct model and ensuring response is accessed via .text property
    const response = await ai.models.generateContent({
      model: "gemini-3-pro-preview",
      contents: `Siz mening shaxsiy Life Coach (Hayot Murabbiyi) va strategik maslahatchimsiz. 
      Mening joriy holatim: ${JSON.stringify(context)}.
      Iltimos, menga bugun uchun:
      1. Motivatsion, ammo qat'iy maslahat.
      2. Vazifalarim va maqsadlarim orasidagi bog'liqlik bo'yicha tahlil.
      3. Moliyaviy intizom bo'yicha bitta muhim eslatma bering.
      O'zbek tilida, juda qisqa va professional tilda javob bering.`,
      config: {
        thinkingConfig: { thinkingBudget: 4000 }
      }
    });

    return response.text || "Yangi marralar sari olg'a!";
  } catch (error) {
    console.error("Gemini Coaching Error:", error);
    return "Hozir murabbiy band, lekin siz to'xtamang!";
  }
};