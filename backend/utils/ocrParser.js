import Tesseract from "tesseract.js";

export const parseBusinessCard = async (imagePath) => {
  try {
    const { data: { text } } = await Tesseract.recognize(imagePath, 'eng');
    const lines = text.split('\n').map(l => l.trim()).filter(l => l.length > 0);

    const emailRegex = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/;
    const phoneRegex = /[\+]?[(]?[0-9]{3}[)]?[-\s\.]?[0-9]{3}[-\s\.]?[0-9]{4,6}/;

    // Return is now correctly placed inside the function block
    return {
      name: lines[0] || "Unknown",
      email: text.match(emailRegex)?.[0] || "",
      phone: text.match(phoneRegex)?.[0] || "",
      company: lines[1] || "Unknown Company",
      jobTitle: lines[2] || "Manager",
      source: "Business Card Scan",
      rawText: text
    };
  } catch (error) {
    console.error("OCR Error:", error);
    throw error;
  }
};