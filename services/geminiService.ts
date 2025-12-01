import { GoogleGenAI } from "@google/genai";

const apiKey = process.env.API_KEY || '';
const ai = new GoogleGenAI({ apiKey });

// Using the Nano Banana model as requested/mapped in guidelines
const MODEL_NAME = 'gemini-2.5-flash-image';

/**
 * Helper to resize/compress image before sending to API to avoid payload size limits.
 * Converts to JPEG to save space.
 */
const resizeImage = (base64Str: string, maxWidth = 1024): Promise<string> => {
  return new Promise((resolve) => {
    // If not in browser environment, return original
    if (typeof window === 'undefined' || typeof document === 'undefined') {
      resolve(base64Str);
      return;
    }

    const img = new Image();
    img.src = base64Str;
    img.crossOrigin = "Anonymous"; // Handle cross-origin if necessary

    img.onload = () => {
      let width = img.width;
      let height = img.height;

      // Calculate new dimensions
      if (width > maxWidth || height > maxWidth) {
        if (width > height) {
          height = Math.round(height * (maxWidth / width));
          width = maxWidth;
        } else {
          width = Math.round(width * (maxWidth / height));
          height = maxWidth;
        }
      } else {
        // Even if dimensions are okay, convert to JPEG to ensure consistent compression/type
        // unless it's very small.
        if (base64Str.length < 500000) { 
             resolve(base64Str);
             return;
        }
      }

      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        resolve(base64Str);
        return;
      }
      
      // Draw white background to handle transparency if converting to jpeg
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, width, height);
      
      ctx.drawImage(img, 0, 0, width, height);
      
      // Export as JPEG with 0.85 quality to ensure payload is manageable
      resolve(canvas.toDataURL('image/jpeg', 0.85));
    };

    img.onerror = (e) => {
      console.warn("Failed to load image for resizing, using original.", e);
      resolve(base64Str);
    };
  });
};

const extractImageData = (base64Image: string) => {
  const matches = base64Image.match(/^data:(image\/[a-zA-Z+]+);base64,(.+)$/);
  if (matches && matches.length === 3) {
    return {
      mimeType: matches[1],
      data: matches[2]
    };
  }
  // Fallback
  return {
    mimeType: 'image/png',
    data: base64Image.replace(/^data:image\/(png|jpeg|jpg|webp);base64,/, '')
  };
};

/**
 * Generates an outfit based on one or more input images and a specific style.
 */
export const generateOutfit = async (
  base64Images: string[],
  style: string
): Promise<string> => {
  if (!apiKey) throw new Error("API Key not found");
  if (base64Images.length === 0) throw new Error("No images provided");

  // Process all images
  const imageParts = await Promise.all(base64Images.map(async (img) => {
    const optimized = await resizeImage(img);
    const { mimeType, data } = extractImageData(optimized);
    return {
      inlineData: {
        mimeType,
        data,
      },
    };
  }));

  const prompt = `
    Task: Generate a high-quality fashion flat-lay image.
    Input: Use the clothing item(s) in the provided image(s) as the centerpieces. Combine them into a cohesive look.
    Action: Create a complete "${style}" outfit by keeping the provided items and adding matching missing pieces (shoes, accessories, bottoms/tops as needed).
    Style Requirement: Photorealistic, clean neutral background.
    Output format: Image only.
  `;

  try {
    const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: [
        {
          role: 'user',
          parts: [
            ...imageParts, // Add all images first
            { text: prompt },
          ],
        }
      ],
    });

    const candidate = response.candidates?.[0];
    
    if (!candidate) {
       throw new Error("No candidates returned from the model.");
    }

    if (candidate.finishReason === 'SAFETY') {
        throw new Error("Generation blocked by safety filters. Please try a different image.");
    }
    
    const parts = candidate.content?.parts;
    if (!parts || parts.length === 0) {
      throw new Error(`No content generated. (Reason: ${candidate.finishReason || 'Unknown'})`);
    }

    let generatedImageBase64 = '';

    for (const part of parts) {
      if (part.inlineData && part.inlineData.data) {
        generatedImageBase64 = part.inlineData.data;
        break;
      }
    }

    if (!generatedImageBase64) {
      const textPart = parts.find(p => p.text);
      if (textPart) {
         console.warn("Model returned text instead of image:", textPart.text);
         // Provide a snippet of the text response to help user understand why
         const reason = textPart.text.length > 60 ? textPart.text.substring(0, 60) + '...' : textPart.text;
         throw new Error(`AI returned text: "${reason}". Try a clearer image or different style.`);
      }
      throw new Error("No image data found in response.");
    }

    return `data:image/png;base64,${generatedImageBase64}`;

  } catch (error) {
    console.error("Error generating outfit:", error);
    throw error;
  }
};

/**
 * Edits an existing outfit image based on a text prompt.
 */
export const editOutfit = async (
  base64Image: string,
  instruction: string
): Promise<string> => {
  if (!apiKey) throw new Error("API Key not found");

  const optimizedImage = await resizeImage(base64Image);
  const { mimeType, data } = extractImageData(optimizedImage);

  try {
    const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: [
        {
          role: 'user',
          parts: [
            {
              inlineData: {
                mimeType,
                data,
              },
            },
            { text: `Edit this image: ${instruction}. Maintain the photorealistic flat-lay style. Output image only.` },
          ],
        }
      ],
    });

    const candidate = response.candidates?.[0];
    if (!candidate) throw new Error("No candidates returned.");
    
    if (candidate.finishReason === 'SAFETY') {
        throw new Error("Edit blocked by safety filters.");
    }

    const parts = candidate.content?.parts;
    if (!parts || parts.length === 0) {
      throw new Error(`No content generated. (Reason: ${candidate.finishReason || 'Unknown'})`);
    }

    let generatedImageBase64 = '';

    for (const part of parts) {
      if (part.inlineData && part.inlineData.data) {
        generatedImageBase64 = part.inlineData.data;
        break;
      }
    }

    if (!generatedImageBase64) {
       const textPart = parts.find(p => p.text);
       if (textPart) {
         console.warn("Model returned text:", textPart.text);
         const reason = textPart.text.length > 60 ? textPart.text.substring(0, 60) + '...' : textPart.text;
         throw new Error(`AI returned text: "${reason}". Try a different instruction.`);
       }
      throw new Error("No image data found in response.");
    }

    return `data:image/png;base64,${generatedImageBase64}`;

  } catch (error) {
    console.error("Error editing outfit:", error);
    throw error;
  }
};

export interface TryOnParams {
  gender: string;
  country: string;
  bodyType: string;
  time: string;
  scene: string;
  customScene?: string;
}

/**
 * Generates a try-on image of a model wearing the outfit.
 */
export const generateTryOn = async (
  base64Image: string,
  style: string,
  params: TryOnParams
): Promise<string> => {
  if (!apiKey) throw new Error("API Key not found");

  // Resize explicitly for Try On as inputs can be large generated images
  const optimizedImage = await resizeImage(base64Image, 1024);
  const { mimeType, data } = extractImageData(optimizedImage);

  // Determine actual scene description
  const sceneDescription = params.scene === 'Custom' && params.customScene 
    ? params.customScene 
    : params.scene;

  // Construct a prompt that asks to put the items on a model with detailed specs
  const prompt = `
    Generate a photorealistic fashion portrait based on the attached outfit image.
    
    CRITICAL CONSTRAINT: 
    - The model MUST wear the EXACT outfit shown in the input flat-lay image.
    - ALL items from the input image (tops, bottoms, shoes, bags, accessories) MUST be visible in the final photo.
    - Do not crop the image tightly; use a full-body shot or wide framing to ensure shoes and headwear are included.
    
    MODEL:
    - Gender: ${params.gender}
    - Ethnicity/Region: ${params.country}
    - Body Type: ${params.bodyType}
    - Pose: Natural standing or walking pose, showcasing the full outfit.
    
    ATTIRE:
    - Style: ${style}.
    - Ensure color consistency with the input image.
    
    SETTING:
    - Location: ${sceneDescription}
    - Lighting: ${params.time}
    
    Output: High-quality image only.
  `;

  try {
    const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: [
        {
          role: 'user',
          parts: [
            {
              inlineData: {
                mimeType,
                data,
              },
            },
            { text: prompt },
          ],
        }
      ],
    });

    const candidate = response.candidates?.[0];
    if (!candidate) throw new Error("No candidates returned.");
    
    if (candidate.finishReason === 'SAFETY') {
        throw new Error("Try-on generation blocked by safety filters.");
    }

    const parts = candidate.content?.parts;
    if (!parts || parts.length === 0) {
      throw new Error(`No content generated. (Reason: ${candidate.finishReason || 'Unknown'})`);
    }

    let generatedImageBase64 = '';

    for (const part of parts) {
      if (part.inlineData && part.inlineData.data) {
        generatedImageBase64 = part.inlineData.data;
        break;
      }
    }

    if (!generatedImageBase64) {
       const textPart = parts.find(p => p.text);
       if (textPart) {
         console.warn("Model returned text:", textPart.text);
         const reason = textPart.text.length > 60 ? textPart.text.substring(0, 60) + '...' : textPart.text;
         throw new Error(`AI returned text: "${reason}". Please try again.`);
       }
      throw new Error("No image data found in response.");
    }

    return `data:image/png;base64,${generatedImageBase64}`;

  } catch (error) {
    console.error("Error generating try-on:", error);
    throw error;
  }
};