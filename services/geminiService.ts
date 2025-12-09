import { GoogleGenAI, Type, Modality } from "@google/genai";
import type { StoryInput, StoryboardResponse } from '../types';

const API_KEY = process.env.API_KEY;
if (!API_KEY) {
  throw new Error("API_KEY environment variable not set");
}

const ai = new GoogleGenAI({ apiKey: API_KEY });

// Helper to map Persian style names to detailed English prompts
function getEnglishStyleDescription(persianStyle: string): string {
  switch (persianStyle) {
    case 'فیلم سینمایی':
      return "Cinematic Movie Still, 4k, highly detailed, photorealistic, dramatic lighting, shallow depth of field, realistic textures";
    case 'انیمیشن دو بعدی':
      return "High Quality 2D Vector Animation, flat vivid colors, clean thick lines, modern cartoon style, no shading";
    case 'انیمه':
      return "Anime Style, Studio Ghibli inspired, lush detailed backgrounds, cel-shaded characters, expressive eyes, vibrant colors";
    case 'انیمیشن سه بعدی':
    default:
      return "3D Pixar Animation Style, volumetric lighting, 3D render, soft rounded shapes, high fidelity, c4d render, cute features";
  }
}

export async function generateStoryboardFromInputs(inputs: StoryInput): Promise<StoryboardResponse> {
  const englishStyleDescriptor = getEnglishStyleDescription(inputs.imageStyle);

  const prompt = `
    **نقش:** شما یک کارگردان هنری ارشد و متخصص استوری‌برد هستید. خروجی شما باید JSON باشد.

    **هدف اصلی:** ساخت استوری‌برد برای یک داستان با **ثبات تصویری کامل**. یعنی شخصیت‌ها و محیط باید در تمام تصاویر یکسان باشند.

    **اطلاعات پروژه:**
    - سبک درخواستی کاربر: ${inputs.imageStyle}
    - **ترجمه سبک به انگلیسی (برای پرامپت):** ${englishStyleDescriptor}
    - مکان‌ها: ${inputs.locations.join(', ')}
    - تعداد صحنه: ${inputs.numScenes}

    **شخصیت‌ها:**
    ${inputs.characters}
    ---
    ${inputs.characterDetails}
    ---
    
    **داستان و آموزش:**
    متن: ${inputs.storyText}
    نکات: ${inputs.storyDetails}
    آموزش: ${inputs.educationalText}

    **دستورالعمل‌های حیاتی برای خروجی JSON:**

    1. **کلید \`styleGuideEnglish\` (بسیار مهم):**
       - این متن مستقیماً به ابتدای پرامپت ساخت تصویر اضافه می‌شود.
       - باید شامل موارد زیر باشد:
         - **Style Definition:** دقیقاً عبارت "${englishStyleDescriptor}" را بنویسید.
         - **Character Consistency:** برای هر شخصیت اصلی، دقیقاً مشخص کنید چه پوشیده است (رنگ و نوع لباس)، رنگ مو، مدل مو و ویژگی‌های صورت. بنویسید "Always wearing...".
         - **Setting:** اتمسفر کلی و رنگ‌بندی محیط را مشخص کنید.
       - مثال: "Style: 3D Pixar Animation. Characters: Ali is a young boy with curly black hair, always wearing a red hoodie and blue jeans. Sara has straight brown hair and a green dress. Setting: Bright sunny school yard."

    2. **کلید \`scenes\`:**
       - دقیقاً **${inputs.numScenes}** صحنه تولید کنید.
       - \`sceneDescriptionPersian\`: توضیح جذاب فارسی برای کودک.
       - \`imagePromptEnglish\`: فقط اکشن یا حالت خاص آن صحنه را بنویسید. **هرگز** ویژگی‌های ظاهری شخصیت‌ها را دوباره توصیف نکنید (چون در Style Guide آمده است)، مگر اینکه لباسشان تغییر کند (که نباید بکند).
       - مثال پرامپت: "Ali is laughing while pointing at the whiteboard, cinematic angle." (بدون تکرار "wearing red hoodie").

    **قالب خروجی:**
    فقط یک شیء JSON معتبر بازگردانید.
  `;

  const responseSchema = {
    type: Type.OBJECT,
    properties: {
      styleGuideEnglish: {
        type: Type.STRING,
        description: "A strict, detailed English master prompt describing the art style and EXACT character appearance (clothes, hair) that must remain constant across all images.",
      },
      scenes: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            sceneNumber: {
              type: Type.INTEGER,
              description: "The scene number, starting from 1.",
            },
            sceneDescriptionPersian: {
              type: Type.STRING,
              description: "Scene description in Persian for children.",
            },
            imagePromptEnglish: {
              type: Type.STRING,
              description: "Specific action and emotion for this scene in English. Do not repeat static character details.",
            },
          },
          required: ["sceneNumber", "sceneDescriptionPersian", "imagePromptEnglish"],
        },
      },
    },
    required: ["styleGuideEnglish", "scenes"],
  };

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: responseSchema,
        temperature: 0.7, // Lower temperature for more consistent instructions
      },
    });

    const jsonText = response.text.trim();
    const parsedData = JSON.parse(jsonText);
    return parsedData as StoryboardResponse;
  } catch (error) {
    console.error("Error calling Gemini API:", error);
    throw new Error("Failed to generate storyboard from Gemini API.");
  }
}

export async function generateImageFromPrompt(prompt: string): Promise<string> {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [{ text: prompt }],
      },
      config: {
        responseModalities: [Modality.IMAGE],
      },
    });

    const imagePart = response?.candidates?.[0]?.content?.parts?.find(part => part.inlineData);

    if (imagePart && imagePart.inlineData) {
      const base64ImageBytes: string = imagePart.inlineData.data;
      return `data:image/png;base64,${base64ImageBytes}`;
    }
    
    // Check for safety ratings if no image is found
    const safetyRatings = response?.candidates?.[0]?.safetyRatings;
    if (safetyRatings && safetyRatings.some(rating => rating.blocked)) {
      console.warn("Image generation was blocked due to safety ratings:", safetyRatings);
      throw new Error("ساخت تصویر به دلیل فیلترهای ایمنی مسدود شد.");
    }

    throw new Error("No image data found in response.");

  } catch (error) {
    console.error("Error generating image:", error);
    if (error instanceof Error && error.message.includes('429')) {
      throw new Error("Rate limit exceeded. Please wait a moment and try again.");
    }
    throw new Error(error instanceof Error ? error.message : "Failed to generate image from Gemini API.");
  }
}