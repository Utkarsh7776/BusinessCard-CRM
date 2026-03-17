import Card from "../models/Card.js";
import Lead from "../models/Lead.js";
import { parseOCR } from "../utils/ocrParser.js";

// -------------------------
// Upload / Create Card
// -------------------------
export const uploadCard = async (req, res) => {
  try {
    const frontFile = req.files?.front?.[0];
    const backFile = req.files?.back?.[0];

    if (!frontFile) return res.status(400).json({ error: "Front side image is required" });

    // 1. Extract full text using OCR.space
    let rawText = await parseOCR(frontFile.path);

    if (rawText.startsWith("ERROR:")) {
      console.error("Front Scan failed:", rawText);
      return res.status(422).json({
        error: "Scanning failed properly reading front side. " + rawText.replace("ERROR:", "").trim()
      });
    }

    // Process back side if provided
    if (backFile) {
      console.log("Found back side image, processing...");
      const backText = await parseOCR(backFile.path);
      if (!backText.startsWith("ERROR:")) {
        rawText += "\n" + backText;
      } else {
        console.warn("Back side scanning failed, continuing with front only:", backText);
      }
    }

    console.log("Raw OCR Text:", rawText);

    // 2. Split text into lines, clean noise, and filter
    const noiseChars = /[|*~_(){}\[\]]/g;
    const lines = rawText.split("\n")
      .map(line => line.replace(noiseChars, "").trim())
      .filter(line => line.length >= 1);

    console.log("Analyzing extracted lines:", lines);

    // 3. Extraction Targets
    let name = "";
    let email = "";
    let phone = "";
    let website = "";
    let company = "";
    let jobTitle = "";
    let address = "";

    const contactKeywords = ["mob", "tel", "email", "www", "http", "cell", "fax", "phone", "@"];

    // Expanded Company Keywords (Prioritizing brands from user screenshots)
    const companyKeywords = ["pvt", "ltd", "limited", "private", "solutions", "technologies", "tech", "inc", "corp", "corporation", "enterprises", "services", "consulting", "consultancy", "group", "systems", "industries", "software", "agency", "associates", "legal", "concepts", "communication", "creative", "digital", "global", "international", "refactor", "concept"];

    // Exhaustive Job Title Keywords (100+ Roles)
    const jobKeywords = [
      "manager", "director", "engineer", "ceo", "cto", "cfo", "coo", "founder", "lead", "specialist", "consultant", "developer",
      "president", "vp", "executive", "analyst", "owner", "partner", "co-founder", "cofounder", "co founder", "assistant", "assistent",
      "associate", "head", "chief", "officer", "proprietor", "coordinator", "technician", "designer", "architect", "accountant",
      "administrator", "hr", "sales", "marketing", "bdm", "supervisor", "expert", "clerk", "secretary", "representative", "principal",
      "managing", "general", "senior", "junior", "trainee", "intern", "producer", "editor", "writer", "freelancer", "chairman",
      "chairwoman", "scientist", "researcher", "educator", "professor", "teacher", "trainer", "instructor", "coach", "counselor",
      "advisor", "agent", "broker", "investor", "strategist", "planner", "stylist", "artist", "photographer", "videographer",
      "musician", "performer", "actor", "actress", "model", "chef", "cook", "baker", "driver", "pilot", "captain", "soldier",
      "police", "firefighter", "nurse", "doctor", "physician", "surgeon", "dentist", "pharmacist", "attorney", "lawyer", "solicitor",
      "notary", "auditor"
    ];

    const addressKeywords = ["road", "street", "sector", "nagar", "lane", "block", "floor", "building", "st.", "rd.", "ave", "highway", "area", "dist", "plot", "city", "state", "pin", "india", "bhopal"];

    // 4. Capture Regex-based fields first (High Confidence)
    const emailMatch = rawText.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/);
    email = emailMatch ? emailMatch[0].toLowerCase() : "";

    const mobileRegex = /(?:\+?\d{1,3}[\s.-]?)?\(?\d{2,5}\)?[\s.-]?\d{3,5}[\s.-]?\d{4}/;
    const simplePhoneRegex = /(\+?\d{1,3}[\s-]?)?(\d{10,12})/;
    const phoneMatches = rawText.match(new RegExp(mobileRegex.source, 'g')) ||
      rawText.match(new RegExp(simplePhoneRegex.source, 'g')) || [];
    phone = phoneMatches[0] || "";

    const websiteMatch = rawText.match(/(?:https?:\/\/)?(?:www\.)?[\w-]+\.[a-z]{2,6}(?:\/[\w.-]*)*\b/i);
    website = websiteMatch ? websiteMatch[0].toLowerCase() : "";

    const categorizedLines = new Set();

    // STABILIZATION: Lock in lines containing high-confidence data
    for (const line of lines) {
      const lower = line.toLowerCase();
      if (email && lower.includes(email)) categorizedLines.add(line);
      if (phone && line.includes(phone)) categorizedLines.add(line);
      if (website && lower.includes(website)) categorizedLines.add(line);
    }

    // 5. Multi-Pass Categorization Priority

    // Pass 1: Global Keyword Capture for Job Title (If any keyword matches a line, it's a job title)
    const jobRegex = /(?:manager|director|engineer|ceo|cto|cfo|coo|founder|lead|specialist|consultant|developer|president|vp|executive|analyst|owner|partner|head|chief|officer|assistant|assistent|associate|representative|proprietor|coordinator|technician|designer|architect|accountant|administrator|hr|sales|marketing|bdm|supervisor|expert|clerk|secretary|principal|managing|general|senior|junior|trainee|intern|producer|editor|writer|freelancer|chairman|chairwoman|scientist|researcher|educator|professor|teacher|trainer|instructor|coach|counselor|advisor|agent|broker|investor|strategist|planner|stylist|artist|photographer|videographer|musician|performer|actor|actress|model|chef|cook|baker|driver|pilot|captain|soldier|police|firefighter|nurse|doctor|physician|surgeon|dentist|pharmacist|attorney|lawyer|solicitor|notary|auditor)/i;
    for (const line of lines) {
      if (categorizedLines.has(line)) continue;
      const lower = line.toLowerCase();
      const hasJobKeyword = jobKeywords.some(kw => lower.includes(kw)) || jobRegex.test(lower);
      const isContactMarker = lower.includes("@") || lower.includes("www") || lower.includes("http") || /\d{8,}/.test(line);

      if (hasJobKeyword && !isContactMarker && line.length < 80) {
        jobTitle = line;
        categorizedLines.add(line);
        console.log("-> Categorized as Job Title (Keyword Match):", line);
        break;
      }
    }

    // Pass 2: Company (Explicit corporate suffix)
    for (const line of lines) {
      if (categorizedLines.has(line)) continue;
      const lower = line.toLowerCase();
      if ((lower.includes("pvt") || lower.includes("ltd") || lower.includes("inc") || lower.includes("limited")) && !lower.includes("@")) {
        company = line;
        categorizedLines.add(line);
        console.log("-> Categorized as Company (Explicit):", line);
        break;
      }
    }

    // Pass 3: Company (Heuristic Keywords)
    if (!company) {
      for (const line of lines) {
        if (categorizedLines.has(line)) continue;
        const lower = line.toLowerCase();
        if (companyKeywords.some(kw => lower.includes(kw)) && !lower.includes("@")) {
          company = line;
          categorizedLines.add(line);
          console.log("-> Categorized as Company (Heuristic):", line);
          break;
        }
      }
    }

    // NEW PASS: Domain Intelligence (Extract Company from Website/Email if still empty)
    if (!company && (website || email)) {
      const source = website || email;
      const domainMatch = source.match(/(?:@|www\.)?([a-zA-Z0-9-]+)\./);
      if (domainMatch && domainMatch[1] && !["gmail", "yahoo", "outlook", "hotmail", "mail", "icloud"].includes(domainMatch[1])) {
        const domainCompany = domainMatch[1].charAt(0).toUpperCase() + domainMatch[1].slice(1);
        company = domainCompany;
        console.log("-> Guessed Company from Domain:", domainCompany);
      }
    }

    // Pass 4: Address
    for (const line of lines) {
      if (categorizedLines.has(line)) continue;
      const lower = line.toLowerCase();
      if (addressKeywords.some(kw => lower.includes(kw)) && !lower.includes("@") && !lower.includes("www")) {
        address = line;
        categorizedLines.add(line);
        console.log("-> Categorized as Address:", line);
        break;
      }
    }

    // 6. Identity and Unassigned Catch-all

    // Explicit Labels
    for (const line of lines) {
      const lower = line.toLowerCase();
      if (lower.startsWith("name:") || lower.startsWith("person:") || lower.startsWith("owner:")) {
        name = line.split(":")[1].replace(/^[:\s-]+/, "").trim();
        categorizedLines.add(line);
        console.log("-> Categorized as Name (Label):", line);
        break;
      }
    }

    // Heuristic Name/Identity Grab (First 5 lines)
    if (!name) {
      for (let i = 0; i < Math.min(lines.length, 5); i++) {
        const line = lines[i];
        if (categorizedLines.has(line)) continue;
        const lower = line.toLowerCase();
        const isContact = contactKeywords.some(kw => lower.includes(kw));
        const hasDigits = /\d{5,}/.test(line);

        if (!isContact && !hasDigits && line.length < 40) {
          name = line;
          categorizedLines.add(line);
          console.log("-> Categorized as Name (Greedy):", line);

          // AGGRESSIVE PROXIMITY PASS: If Job Title is still empty, grab the very next unused line
          if (!jobTitle) {
            for (let j = i + 1; j < Math.min(lines.length, i + 3); j++) {
              const next = lines[j];
              if (categorizedLines.has(next)) continue;
              const nLower = next.toLowerCase();
              const isC = contactKeywords.some(kw => nLower.includes(kw));
              const hasD = /\d{5,}/.test(next);
              if (!isC && !hasD && next.length < 50) {
                jobTitle = next;
                categorizedLines.add(next);
                console.log("-> Categorized as Job Title (Aggressive Proximity):", next);
                break;
              }
            }
          }
          break;
        }
      }
    }

    // Residual Company (Top-of-card brand names)
    if (!company) {
      for (let i = 0; i < Math.min(lines.length, 4); i++) {
        const line = lines[i];
        if (categorizedLines.has(line)) continue;
        if (line.length < 60 && !line.includes("@") && !/\d{5,}/.test(line)) {
          company = line;
          categorizedLines.add(line);
          console.log("-> Categorized as Company (Residual):", line);
          break;
        }
      }
    }

    // 7. Cleanup, Fallbacks and Store
    if ((!name || name === company) && email) {
      const emailUser = email.split('@')[0];
      if (emailUser.length > 2 && !["info", "admin", "sales", "contact", "support"].some(x => emailUser.includes(x))) {
        name = emailUser.split(/[._-]/).map(p => p.charAt(0).toUpperCase() + p.slice(1)).join(' ');
        console.log("-> Guessed Name from Email:", name);
      }
    }

    if (!name && lines.length > 0) {
      name = lines[0];
    }

    const cleanField = (val) => val ? val.replace(/^[:\-\s]+/, "").trim() : "";

    const card = await Card.create({
      name: cleanField(name) || "Unnamed Contact",
      email,
      phone,
      company: cleanField(company),
      jobTitle: cleanField(jobTitle),
      website,
      address: cleanField(address),
      rawText,
      status: "Lead",
      source: "Business Card Scan",
      owner: req.user.id,
      converted: false,
    });

    res.status(201).json(card);
  } catch (err) {
    console.error("Extraction error:", err);
    res.status(500).json({ error: err.message });
  }
};

// Standard CRUD operations
export const getCards = async (req, res) => {
  try {
    res.json(await Card.find().sort({ createdAt: -1 }).populate('owner', 'email'));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};


export const updateCard = async (req, res) => {
  try {
    const updated = await Card.findOneAndUpdate(
      { _id: req.params.id, owner: req.user.id },
      req.body,
      { new: true }
    );
    if (!updated) return res.status(404).json({ error: "Not found or unauthorized" });

    // Sync to Lead: Try by cardId first, then by email as fallback
    let leadSyncQuery = { cardId: updated._id };
    if (!updated.cardId) {
      // In case we are updating an old Card that doesn't have its Lead searched yet
      // we search by email
      leadSyncQuery = { $or: [{ cardId: updated._id }, { email: updated.email }] };
    }

    await Lead.findOneAndUpdate(
      leadSyncQuery,
      {
        name: updated.name,
        company: updated.company,
        jobTitle: updated.jobTitle,
        email: updated.email,
        phone: updated.phone,
        website: updated.website,
        address: updated.address,
        owner: updated.owner,
        assignedTo: updated.assignedTo,
        field: updated.field
      }
    );

    res.json(updated);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

export const deleteCard = async (req, res) => {
  try {
    const deleted = await Card.findOneAndDelete({ _id: req.params.id, owner: req.user.id });
    if (!deleted) return res.status(404).json({ error: "Not found or unauthorized" });
    res.json({ message: "Deleted" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
