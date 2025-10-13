import { GoogleGenAI } from "@google/genai";
import { Department } from '../types';

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const generateConfirmationMessage = async (department: Department, timeSlot: string, sportName: string): Promise<string> => {
  const prompt = `You are a friendly and encouraging sports coordinator at AIMS INSTITUTES. A student from the ${department} department just booked the ${sportName} area for the ${timeSlot} slot. Generate a short, fun, and positive confirmation message for them of about 20 words. Example: "Awesome! The ${department} champs have secured the ${timeSlot} slot for ${sportName}. Get ready to play!"`;

  // Create a timeout promise that rejects after 2 seconds
  const timeoutPromise = new Promise<string>((_, reject) => 
    setTimeout(() => reject(new Error('Confirmation message generation timeout')), 2000)
  );

  try {
    // Race between the AI generation and the timeout
    const response = await Promise.race([
      ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: prompt,
        config: {
          thinkingConfig: { thinkingBudget: 0 } 
        }
      }),
      timeoutPromise
    ]);

    // Handle both string and object responses
    const text = typeof response === 'string' ? response : response.text;
    if (text) {
      return text.trim();
    }
    throw new Error("Empty response from API");
  } catch (error) {
    console.error("Error generating confirmation message:", error);
    // Return a graceful fallback message
    return `Slot for ${timeSlot} for ${sportName} booked successfully for ${department}! Have a great time!`;
  }
};