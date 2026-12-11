export interface BiharDistrict {
  nameEn: string;
  nameHi: string;
  division: string;
}

export const BIHAR_DISTRICTS: BiharDistrict[] = [
  { nameEn: "Araria", nameHi: "अररिया", division: "Purnia" },
  { nameEn: "Arwal", nameHi: "अरवल", division: "Magadh" },
  { nameEn: "Aurangabad", nameHi: "औरंगाबाद", division: "Magadh" },
  { nameEn: "Banka", nameHi: "बांका", division: "Bhagalpur" },
  { nameEn: "Begusarai", nameHi: "बेगूसराय", division: "Munger" },
  { nameEn: "Bhagalpur", nameHi: "भागलपुर", division: "Bhagalpur" },
  { nameEn: "Bhojpur", nameHi: "भोजपुर", division: "Patna" },
  { nameEn: "Buxar", nameHi: "बक्सर", division: "Patna" },
  { nameEn: "Darbhanga", nameHi: "दरभंगा", division: "Darbhanga" },
  { nameEn: "East Champaran", nameHi: "पूर्वी चंपारण", division: "Tirhut" },
  { nameEn: "Gaya", nameHi: "गया", division: "Magadh" },
  { nameEn: "Gopalganj", nameHi: "गोपालगंज", division: "Saran" },
  { nameEn: "Jamui", nameHi: "जमुई", division: "Munger" },
  { nameEn: "Jehanabad", nameHi: "जहानाबाद", division: "Magadh" },
  { nameEn: "Kaimur", nameHi: "कैमूर", division: "Patna" },
  { nameEn: "Katihar", nameHi: "कटिहार", division: "Purnia" },
  { nameEn: "Khagaria", nameHi: "खगड़िया", division: "Munger" },
  { nameEn: "Kishanganj", nameHi: "किशनगंज", division: "Purnia" },
  { nameEn: "Lakhisarai", nameHi: "लखीसराय", division: "Munger" },
  { nameEn: "Madhepura", nameHi: "मधेपुरा", division: "Kosi" },
  { nameEn: "Madhubani", nameHi: "मधुबनी", division: "Darbhanga" },
  { nameEn: "Munger", nameHi: "मुंगेर", division: "Munger" },
  { nameEn: "Muzaffarpur", nameHi: "मुजफ्फरपुर", division: "Tirhut" },
  { nameEn: "Nalanda", nameHi: "नालंदा", division: "Patna" },
  { nameEn: "Nawada", nameHi: "नवादा", division: "Magadh" },
  { nameEn: "Patna", nameHi: "पटना", division: "Patna" },
  { nameEn: "Purnia", nameHi: "पूर्णिया", division: "Purnia" },
  { nameEn: "Rohtas", nameHi: "रोहतास", division: "Patna" },
  { nameEn: "Saharsa", nameHi: "सहरसा", division: "Kosi" },
  { nameEn: "Samastipur", nameHi: "समस्तीपुर", division: "Darbhanga" },
  { nameEn: "Saran", nameHi: "सारण", division: "Saran" },
  { nameEn: "Sheikhpura", nameHi: "शेखपुरा", division: "Munger" },
  { nameEn: "Sheohar", nameHi: "शिवहर", division: "Tirhut" },
  { nameEn: "Sitamarhi", nameHi: "सीतामढ़ी", division: "Tirhut" },
  { nameEn: "Siwan", nameHi: "सीवान", division: "Saran" },
  { nameEn: "Supaul", nameHi: "सुपौल", division: "Kosi" },
  { nameEn: "Vaishali", nameHi: "वैशाली", division: "Tirhut" },
  { nameEn: "West Champaran", nameHi: "पश्चिमी चंपारण", division: "Tirhut" },
];

export function formatDistrictLabel(districtEn: string, lang: "en" | "hi"): string {
  if (lang === "en") return districtEn;
  const match = BIHAR_DISTRICTS.find(
    (d) => d.nameEn.toLowerCase() === districtEn.toLowerCase(),
  );
  return match ? match.nameHi : districtEn;
}

