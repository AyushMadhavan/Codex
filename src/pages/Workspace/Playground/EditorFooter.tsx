import React, { useState, useEffect } from "react";
import { BsChevronUp, BsChevronDown } from "react-icons/bs";
import { GoogleGenerativeAI } from "@google/generative-ai";
import { DBProblem } from "@/utils/types/problem";

type EditorFooterProps = {
  handleSubmit: () => void;
  problem: DBProblem;
};

interface ChatMessage {
  role: "user" | "model";
  text: string;
}

const EditorFooter: React.FC<EditorFooterProps> = ({ handleSubmit, problem }) => {
  const [isChatboxOpen, setIsChatboxOpen] = useState<boolean>(false);
  const [isClosing, setIsClosing] = useState<boolean>(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [userInput, setUserInput] = useState<string>("");
  const [isLoading, setIsLoading] = useState<boolean>(false);

  // Initialize Google Gemini API with validation
  const apiKey = process.env.NEXT_PUBLIC_GEMINI_API_KEY;
  if (!apiKey) {
    console.error("Gemini API key is missing!");
    useEffect(() => {
      setMessages((prev) => [
        ...prev,
        { role: "model", text: "API key is missing. Please contact support." },
      ]);
    }, []);
  }
  const genAI = new GoogleGenerativeAI(apiKey || "");
  const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

  // Format the problem details to send to the AI
  const problemContext = `
Problem: ${problem.Title}
Difficulty: ${problem.Difficulty}
Description: ${problem.Description}

Examples:
${
  problem.Example && problem.Example.length > 0
    ? problem.Example.map((input: string, index: number) => {
        const output = problem.outputs && problem.outputs[index] ? problem.outputs[index] : "Not provided";
        const explanation = problem.Explanations && problem.Explanations[index] ? problem.Explanations[index] : "Not provided";
        return `
Example ${index + 1}:
Input: ${input}
Output: ${output}
Explanation: ${explanation}
`;
      }).join("\n")
    : "No examples provided."
}

Constraints:
${
  problem.Constraints && problem.Constraints.length > 0
    ? problem.Constraints.map((constraint) => `- ${constraint}`).join("\n")
    : "No constraints provided."
}
  `.trim();

  // Toggle chatbox visibility with animation
  const toggleChatbox = () => {
    if (isChatboxOpen) {
      setIsClosing(true);
    } else {
      setIsChatboxOpen(true);
      setIsClosing(false);
      setMessages([]); // Reset messages when opening
    }
  };

  // Handle animation end to fully close the chatbox
  const handleAnimationEnd = () => {
    if (isClosing) {
      setIsChatboxOpen(false);
      setIsClosing(false);
    }
  };

  // Utility function for timeout
  const withTimeout = (promise: Promise<any>, timeoutMs: number) => {
    return Promise.race([
      promise,
      new Promise((_, reject) => {
        setTimeout(() => reject(new Error("Request timed out")), timeoutMs);
      }),
    ]);
  };

  // Handle sending a message to Gemini API with retry
  const sendMessage = async () => {
    if (!userInput.trim()) return;

    const userMessage: ChatMessage = { role: "user", text: userInput };
    setMessages((prev) => [...prev, userMessage]);
    setUserInput("");
    setIsLoading(true);

    const maxRetries = 2;
    for (let attempt = 1; attempt <= maxRetries; attempt++) {
      try {
        const chatHistory = messages.map((msg) => ({
          role: msg.role,
          parts: [{ text: msg.text }],
        }));

        const chat = model.startChat({
          history: [
            {
              role: "user",
              parts: [
                {
                  text: `System Instruction: You are a coding assistant helping with the following problem:\n\n${problemContext}\n\nProvide accurate and concise assistance based on this problem. Do NOT provide the direct code solution to the problem, as the user is expected to write the code themselves. Instead, offer explanations, hints, pseudocode, or step-by-step guidance to help the user solve the problem on their own.`,
                },
              ],
            },
            {
              role: "model",
              parts: [
                {
                  text: "Understood! I'm ready to assist with the problem. I will provide explanations, hints, or pseudocode to help you solve it, but I won't give the direct code solution. Please ask your question or share your approach.",
                },
              ],
            },
            ...chatHistory,
          ],
          generationConfig: {
            maxOutputTokens: 500,
          },
        });

        const result = await withTimeout(chat.sendMessage(userInput), 10000); // 10-second timeout
        const responseText = await result.response.text();

        const aiMessage: ChatMessage = { role: "model", text: responseText };
        setMessages((prev) => [...prev, aiMessage]);
        break; // Exit loop on success
      } catch (error) {
        console.error(`Attempt ${attempt} failed:`, error);
        if (attempt === maxRetries) {
          const errorMessage: ChatMessage = {
            role: "model",
            text: `Sorry, I encountered an error after ${maxRetries} attempts. Please try again later or check your network.`,
          };
          setMessages((prev) => [...prev, errorMessage]);
        }
      }
    }

    setIsLoading(false);
  };

  // Handle Enter key press to send message
  const handleKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" && !isLoading) {
      sendMessage();
    }
  };

  // Auto-scroll to the latest message
  useEffect(() => {
    const chatContainer = document.getElementById("chat-container");
    if (chatContainer) {
      chatContainer.scrollTop = chatContainer.scrollHeight;
    }
  }, [messages]);

  return (
    <div className="flex bg-dark-layer-1 absolute bottom-0 z-10 w-full">
      <div className="mx-5 my-[10px] flex justify-between w-full">
        <div className="mr-2 flex flex-1 flex-nowrap items-center space-x-4">
          <button className="ai-button" onClick={toggleChatbox}>
            AI {isChatboxOpen ? <BsChevronDown className="ml-2" /> : <BsChevronUp className="ml-2" />}
          </button>
        </div>
        <div className="ml-auto flex items-center space-x-4">
          <button
            className="px-3 py-1.5 text-sm font-medium items-center whitespace-nowrap transition-all focus:outline-none inline-flex bg-dark-fill-3 hover:bg-dark-fill-2 text-dark-label-2 rounded-lg"
            onClick={handleSubmit}
          >
            Run
          </button>
          <button
            className="px-3 py-1.5 font-medium items-center transition-all focus:outline-none inline-flex text-sm text-white bg-dark-green-s hover:bg-green-3 rounded-lg"
            onClick={handleSubmit}
          >
            Submit
          </button>
        </div>
      </div>

      {isChatboxOpen && (
        <div
          className={`absolute bottom-5 h-[70vh] w-[400px] left-0 right-10 mx-10 my-10 rounded-lg z-10 chatbox ${
            isClosing ? "chatbox-closing" : ""
          }`}
          onAnimationEnd={handleAnimationEnd}
        >
          <div className="flex flex-col h-full">
            <div className="p-4 border-b border-dark-layer-1">
              <h3 className="text-lg font-semibold text-white">CodeX AI</h3>
              <p className="text-sm text-dark-label-2">Ask me anything about your problem!</p>
            </div>
            <div id="chat-container" className="flex-grow overflow-y-auto p-5 space-y-4 chat-messages">
              {messages.length === 0 ? (
                <div className="text-dark-label-2 text-center">
                  Start a conversation with the CodeX AI!
                </div>
              ) : (
                messages.map((message, index) => (
                  <div
                    key={index}
                    className={`flex ${
                      message.role === "user" ? "justify-end" : "justify-start"
                    } message ${message.role === "user" ? "user" : "ai"}`}
                  >
                    <div className="max-w-xs px-4 py-2 rounded-lg">{message.text}</div>
                  </div>
                ))
              )}
              {isLoading && (
                <div className="flex justify-start">
                  <div className="max-w-xs px-4 py-2 rounded-lg thinking">Thinking...</div>
                </div>
              )}
            </div>
            <div className="p-4 flex items-center space-x-2 chat-input">
              <input
                type="text"
                value={userInput}
                onChange={(e) => setUserInput(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder="Ask the AI anything..."
                className="flex-1 px-4 py-2 rounded-lg text-dark-label-2 focus:outline-none"
                disabled={isLoading}
              />
              <button
                onClick={sendMessage}
                disabled={isLoading}
                className="px-4 py-2 text-white rounded-lg"
              >
                Send
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default EditorFooter;