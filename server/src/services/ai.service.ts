import { GoogleGenerativeAI } from "@google/generative-ai";
import { prisma } from "../config/prisma.js";
import { KNOWLEDGE_BASE, FALLBACK_ANSWER_EN, FALLBACK_ANSWER_HI } from "../modules/ai.knowledgeBase.js";
import { logger } from "../config/logger.js";

const GEMINI_API_KEY = process.env.GEMINI_API_KEY;
const GEMINI_MODEL = process.env.GEMINI_MODEL || "gemini-1.5-flash";

const genAI = GEMINI_API_KEY ? new GoogleGenerativeAI(GEMINI_API_KEY) : null;

function matchTopic(message: string) {
  const normalized = message.toLowerCase();
  return KNOWLEDGE_BASE.find((entry) => entry.keywords.some((k) => normalized.includes(k)));
}

function buildSystemInstruction(language: "en" | "hi") {
  const knowledgeBlock = KNOWLEDGE_BASE.map(
    (e) => `- ${e.topic}: ${language === "hi" ? e.answerHi : e.answerEn}`
  ).join("\n");

  return [
    "You are KanhaiyaBot, the assistant for the KANHAIYA property registration portal (Bihar).",
    `Respond in ${language === "hi" ? "Hindi" : "English"}, in 2-4 short sentences, in a warm and helpful tone.`,
    "Answer ONLY using the knowledge below. Do not invent government rules, fees, dates, or legal claims that aren't in this knowledge.",
    "If the question is not covered by this knowledge, say clearly that you don't have verified information on it and point the user to support (help@kanhaiya.gov.in / 1800-XXX-XXXX) or their district registration office. Do not guess.",
    "",
    "KNOWLEDGE:",
    knowledgeBlock,
  ].join("\n");
}

export const aiService = {
  /**
   * Calls Gemini, grounded strictly in the knowledge base via the system
   * instruction above. Falls back to the fixed knowledge-base answer (or
   * the honest "I don't know" message) if no API key is configured or the
   * call fails — the assistant should never go silent or crash the chat.
   */
  async answer(message: string, language: "en" | "hi") {
    const matched = matchTopic(message);

    if (!genAI) {
      logger.warn("GEMINI_API_KEY not configured — falling back to static knowledge base");
      return {
        text: matched ? (language === "hi" ? matched.answerHi : matched.answerEn) : (language === "hi" ? FALLBACK_ANSWER_HI : FALLBACK_ANSWER_EN),
        topic: matched?.topic ?? null,
      };
    }

    try {
      const model = genAI.getGenerativeModel({
        model: GEMINI_MODEL,
        systemInstruction: buildSystemInstruction(language),
      });
      const result = await model.generateContent(message);
      const text = result.response.text().trim();

      if (!text) throw new Error("Empty response from Gemini");
      return { text, topic: matched?.topic ?? null };
    } catch (error) {
      logger.error("Gemini call failed, falling back to static knowledge base", { error });
      return {
        text: matched ? (language === "hi" ? matched.answerHi : matched.answerEn) : (language === "hi" ? FALLBACK_ANSWER_HI : FALLBACK_ANSWER_EN),
        topic: matched?.topic ?? null,
      };
    }
  },

  async chat(userId: string | undefined, sessionId: string, message: string, language: "en" | "hi") {
    await prisma.aiChat.create({
      data: { userId, sessionId, role: "user", message, language },
    });

    const { text, topic } = await this.answer(message, language);

    const assistantMessage = await prisma.aiChat.create({
      data: { userId, sessionId, role: "assistant", message: text, language, topic: topic ?? undefined },
    });

    return { reply: text, topic, messageId: assistantMessage.id };
  },

  async history(sessionId: string) {
    return prisma.aiChat.findMany({ where: { sessionId }, orderBy: { createdAt: "asc" } });
  },
};
