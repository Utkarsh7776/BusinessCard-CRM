// backend/utils/ocrParser.js
import axios from "axios";
import fs from "fs";
import FormData from "form-data";

const OCR_SPACE_API_KEY = process.env.OCR_API_KEY;

export const parseOCR = async (imagePath) => {
  if (!OCR_SPACE_API_KEY || OCR_SPACE_API_KEY === "YOUR_API_KEY_HERE") {
    console.error("OCR Error: OCR_SPACE_API_KEY is missing.");
    return "ERROR: API KEY MISSING";
  }

  try {
    const formData = new FormData();
    // Hint to the API that this is an image by providing a filename
    formData.append("file", fs.createReadStream(imagePath), { filename: "scan.jpg" });
    formData.append("language", "eng");
    formData.append("isOverlayRequired", "false");
    formData.append("scale", "true"); // Improve accuracy for small text
    formData.append("detectOrientation", "true"); // Handle rotated cards

    const response = await axios.post(
      "https://api.ocr.space/parse/image",
      formData,
      {
        headers: {
          ...formData.getHeaders(),
          apikey: OCR_SPACE_API_KEY,
        },
        timeout: 40000, // 40s timeout for scaled images
      }
    );

    // Diagnostic logging
    if (response.data.IsErroredOnProcessing) {
      console.error("OCR API Error Result:", response.data.ErrorMessage);
      return `ERROR: ${response.data.ErrorMessage?.[0] || "Processing Failed"}`;
    }

    const rawText = response.data.ParsedResults?.[0]?.ParsedText;

    if (!rawText) {
      console.warn("OCR API returned empty text. Response:", JSON.stringify(response.data));
      return "ERROR: NO TEXT DETECTED";
    }

    console.log("OCR Extracted Text Successfully.");
    return rawText;
  } catch (err) {
    const errMsg = err.response?.data?.ErrorMessage?.[0] || err.message;
    console.error("OCR Connection Error:", errMsg);
    return `ERROR: ${errMsg}`;
  }
};
