import { GoogleGenAI, Type, Schema } from "@google/genai";

// Initialize Gemini AI
// CRITICAL: API Key from process.env.API_KEY
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

/**
 * Generates a list of service suggestions based on a plain text problem description.
 * e.g., "Customer says the brakes are squeaking and the car pulls to the left"
 */
export const getServiceSuggestions = async (problemDescription: string): Promise<any[]> => {
  try {
    const schema: Schema = {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          serviceName: {
            type: Type.STRING,
            description: "The name of the recommended service or part.",
          },
          estimatedCost: {
            type: Type.NUMBER,
            description: "An estimated unit price for this service in USD.",
          },
          reasoning: {
            type: Type.STRING,
            description: "Brief explanation why this is needed.",
          },
          type: {
            type: Type.STRING,
            enum: ["SERVICE", "PART"],
            description: "Whether this is a labor service or a physical part."
          }
        },
        required: ["serviceName", "estimatedCost", "reasoning", "type"],
      },
    };

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: `The customer has reported the following issue with their vehicle/device: "${problemDescription}". 
      Analyze this issue and suggest a list of likely line items (services or parts) needed to fix it. 
      Be professional and realistic with estimated costs.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: schema,
        temperature: 0.4, 
      },
    });

    const text = response.text;
    if (!text) return [];
    return JSON.parse(text);

  } catch (error) {
    console.error("Error fetching suggestions from Gemini:", error);
    return [];
  }
};

/**
 * Generates a professional invoice note/summary based on the items.
 */
export const generateInvoiceNote = async (customerName: string, items: any[]): Promise<string> => {
  try {
    const itemDescriptions = items.map(i => i.description).join(", ");
    
    const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: `Write a short, polite, and professional closing note for a service invoice.
        Customer Name: ${customerName}
        Services Performed: ${itemDescriptions}
        
        The note should thank them for their business and briefly mention the work done. Keep it under 50 words.`,
    });

    return response.text || "Thank you for your business.";
  } catch (error) {
    console.error("Error generating note:", error);
    return "Thank you for your business.";
  }
}
