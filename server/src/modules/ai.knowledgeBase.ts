export interface KnowledgeEntry {
  topic: string;
  keywords: string[];
  answerEn: string;
  answerHi: string;
}

export const KNOWLEDGE_BASE: KnowledgeEntry[] = [
  {
    topic: "STAMP_DUTY",
    keywords: ["stamp duty", "duty rate", "stamp"],
    answerEn:
      "Stamp duty on KANHAIYA is calculated at 7% of the property value, with an additional 1% registration fee. Use the Rate Calculator page for an exact estimate based on your district and property type.",
    answerHi:
      "KANHAIYA पर स्टाम्प ड्यूटी संपत्ति मूल्य के 7% पर और 1% अतिरिक्त पंजीकरण शुल्क के साथ गणना की जाती है। सटीक अनुमान के लिए Rate Calculator पेज का उपयोग करें।",
  },
  {
    topic: "REGISTRATION_PROCESS",
    keywords: ["how to register", "registration process", "register property", "steps to register"],
    answerEn:
      "Property registration is a 4-step process: 1) Buyer & seller personal info, 2) Property details (district, area, value), 3) Document upload, 4) Review & submit. After submission your application goes through document verification, payment, and officer approval before a certificate is issued.",
    answerHi:
      "संपत्ति पंजीकरण एक 4-चरणीय प्रक्रिया है: 1) खरीदार और विक्रेता की जानकारी, 2) संपत्ति विवरण, 3) दस्तावेज़ अपलोड, 4) समीक्षा और सबमिट। जमा करने के बाद आपका आवेदन दस्तावेज़ सत्यापन, भुगतान और अधिकारी अनुमोदन से गुजरता है।",
  },
  {
    topic: "REQUIRED_DOCUMENTS",
    keywords: ["documents needed", "required documents", "what documents", "document list"],
    answerEn:
      "You'll typically need: Sale Deed/Agreement, Aadhaar Card, PAN Card, Property Title Documents, Passport-size photos, Address Proof, Encumbrance Certificate, and Property Tax Receipt. Exact requirements can vary by property type.",
    answerHi:
      "आमतौर पर आपको चाहिए: बिक्री विलेख/समझौता, आधार कार्ड, पैन कार्ड, संपत्ति स्वामित्व दस्तावेज़, पासपोर्ट साइज़ फोटो, पता प्रमाण, भार मुक्ति प्रमाणपत्र, और संपत्ति कर रसीद।",
  },
  {
    topic: "LAND_RECORD_SEARCH",
    keywords: ["land record", "khata", "khasra", "ror", "jamabandi", "bhu naksha"],
    answerEn:
      "You can search land records (ROR, Khata/Khasra, Ownership, Map) on the Land Records page by district and Khata/Plot/Owner name. Note: this demonstration portal shows sample data — for legally valid records, visit your district's official land records portal.",
    answerHi:
      "आप Land Records पेज पर जिला और खाता/प्लॉट/स्वामी नाम से भूमि रिकॉर्ड खोज सकते हैं। ध्यान दें: यह डेमो पोर्टल नमूना डेटा दिखाता है — कानूनी रूप से मान्य रिकॉर्ड के लिए, अपने जिले के आधिकारिक पोर्टल पर जाएं।",
  },
  {
    topic: "GOVERNMENT_SCHEME",
    keywords: ["scheme", "yojana", "pm awas", "government scheme"],
    answerEn:
      "Government scheme details shown on this portal (like housing schemes) are illustrative announcements for this demo. For current, official scheme eligibility and applications, please check your district administration's official website.",
    answerHi:
      "इस पोर्टल पर दिखाई गई सरकारी योजना की जानकारी डेमो के लिए उदाहरणात्मक है। वर्तमान, आधिकारिक योजना पात्रता और आवेदन के लिए, कृपया अपने जिला प्रशासन की आधिकारिक वेबसाइट देखें।",
  },
  {
    topic: "APPOINTMENT",
    keywords: ["appointment", "book slot", "token number", "office visit"],
    answerEn:
      "You can book an appointment at your registration office from the E-Services menu once your application and payment are complete. You'll receive a token number for your visit.",
    answerHi:
      "आवेदन और भुगतान पूरा होने के बाद आप E-Services मेनू से अपने पंजीकरण कार्यालय में अपॉइंटमेंट बुक कर सकते हैं। आपको अपनी विज़िट के लिए एक टोकन नंबर मिलेगा।",
  },
];

export const FALLBACK_ANSWER_EN =
  "I don't have verified information on that in my current knowledge base. Please contact support at help@kanhaiya.gov.in or 1800-XXX-XXXX, or check with your district registration office.";
export const FALLBACK_ANSWER_HI =
  "मेरे पास इस बारे में सत्यापित जानकारी नहीं है। कृपया help@kanhaiya.gov.in या 1800-XXX-XXXX पर सहायता से संपर्क करें, या अपने जिला पंजीकरण कार्यालय से जांच करें।";
