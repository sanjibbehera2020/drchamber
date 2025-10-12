import { GoogleGenerativeAI } from "@google/generative-ai";

const GEMINI_API_KEY = "AIzaSyDyH53Y3dUYy_8ocNigWq0jkTAhMPzaZXs";
const genAI = new GoogleGenerativeAI(GEMINI_API_KEY);

export default async function sendMessage(message: string): Promise<string> {
  try {
    const model = genAI.getGenerativeModel({ model: "gemini-1.0-pro" });
    const result = await model.generateContent(message);
    const response = await result.response;
    const text = response.text();
    return text;
  } catch (error) {
    console.error("Error sending message to Gemini API:", error);
    throw new Error("Could not get a response from the chatbot.");
  }
}
