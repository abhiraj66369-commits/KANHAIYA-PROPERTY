/** Bihar districts → tehsils → villages, used by CascadingSelect on the client
 *  and validated against server-side in rate-calculator + property services.
 *  This is representative sample data — extend via admin panel in a later phase. */
export const BIHAR_LOCATIONS: Record<string, Record<string, string[]>> = {
  Patna: {
    "Patna Sadar": ["Danapur", "Phulwari Sharif", "Bihta"],
    "Patna City": ["Gulzarbagh", "Alamganj", "Marufganj"],
    Barh: ["Barh Town", "Mokama", "Bakhtiyarpur"],
  },
  Gaya: {
    "Gaya Sadar": ["Bodh Gaya", "Manpur", "Buniyadganj"],
    Sherghati: ["Sherghati Town", "Dumaria", "Imamganj"],
  },
  Muzaffarpur: {
    "Muzaffarpur Sadar": ["Kanti", "Bochaha", "Saraiya"],
    Kanti: ["Kanti Town", "Paroo"],
  },
  Bhagalpur: {
    "Bhagalpur Sadar": ["Nathnagar", "Sultanganj", "Kahalgaon"],
  },
  Darbhanga: {
    "Darbhanga Sadar": ["Benipur", "Bahadurpur", "Singhwara"],
  },
};

export const DISTRICTS = Object.keys(BIHAR_LOCATIONS);

/** Market rate per sq. ft. by district — demo/sample rates.
 *  Server is the only place these are read for actual fee calculation. */
export const DISTRICT_MARKET_RATE: Record<string, number> = {
  Patna: 4500,
  Gaya: 2200,
  Muzaffarpur: 2600,
  Bhagalpur: 2100,
  Darbhanga: 1900,
};

export const STAMP_DUTY_RATE = 0.07; // 7%
export const REGISTRATION_FEE_RATE = 0.01; // 1%

export const REQUIRED_DOCUMENT_TYPES = [
  { key: "SALE_DEED", label: "Sale Deed / Agreement", accept: ".pdf,.doc,.docx", required: true },
  { key: "AADHAAR", label: "Aadhaar Card", accept: ".jpg,.jpeg,.png,.pdf", required: true },
  { key: "PAN", label: "PAN Card", accept: ".jpg,.jpeg,.png,.pdf", required: true },
  { key: "PROPERTY_TITLE", label: "Property Title Document", accept: ".pdf", required: false },
  { key: "PASSPORT_PHOTO", label: "Passport Size Photo", accept: ".jpg,.jpeg,.png", required: true },
  { key: "ADDRESS_PROOF", label: "Address Proof", accept: ".jpg,.jpeg,.png,.pdf", required: false },
  { key: "ENCUMBRANCE_CERTIFICATE", label: "Encumbrance Certificate", accept: ".pdf", required: false },
  { key: "PROPERTY_TAX_RECEIPT", label: "Property Tax Receipt", accept: ".pdf", required: false },
] as const;
