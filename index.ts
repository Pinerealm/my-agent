import { generateText } from "ai";
import { google } from "@ai-sdk/google";

// Specify the model to use for text generation and the prompt
const { text } = await generateText({
    model: google("gemini-2.5-flash"),
    prompt: "What is an AI agent?",
})

console.log(text);
