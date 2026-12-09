import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { AxiosError } from "axios";
import { motion } from "framer-motion";
import { CheckCircle2, CloudUpload, FileCheck2, Mail, Phone } from "lucide-react";
import { Stepper } from "../components/common/forms/Stepper";
import { CascadingSelect } from "../components/common/inputs/CascadingSelect";
import { DocumentUploadCard } from "../components/common/forms/DocumentUploadCard";
import { rateCalculatorApi } from "../services/api/rateCalculatorApi";
import { propertyApi, documentApi, type PropertyRegistrationInput, type UploadedDocument } from "../services/api/propertyApi";
import { useCurrentUser } from "../store/authStore";
import { REQUIRED_DOCUMENT_TYPES } from "@shared/constants/locations";
import { BRANDING } from "../constants/branding";

const STEPS = [
  { label: "Personal Info" },
  { label: "Property Details" },
  { label: "Document Images" },
  { label: "Review & Submit" },
];

const PROPERTY_TYPES = [
  { value: "RESIDENTIAL", label: "Residential" },
  { value: "COMMERCIAL", label: "Commercial" },
  { value: "AGRICULTURAL", label: "Agricultural" },
  { value: "FLAT_APARTMENT", label: "Flat/Apartment" },
  { value: "INDUSTRIAL", label: "Industrial" },
];

const inputClass =
  "w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 transition focus:border-primary-600 focus:outline-none focus:ring-4 focus:ring-primary-600/10";
const labelClass = "mb-1.5 block text-sm font-medium text-slate-700";

const SidebarHelp = () => (
  <div className="space-y-6">
    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <h3 className="mb-3 font-bold text-slate-900">Required Document Images</h3>
      <p className="mb-3 text-xs text-slate-500">
        All documents are uploaded as clear images (JPG/PNG/WEBP) directly to secure Cloudinary storage.
      </p>
      <ul className="space-y-2 text-sm text-slate-600">
        {REQUIRED_DOCUMENT_TYPES.map((d) => (
          <li key={d.key} className="flex items-center gap-2">
            <span className="text-primary-600">✓</span>
            <span>
              {d.label}
              {d.required && <span className="ml-1 text-xs text-red-500">*</span>}
            </span>
          </li>
        ))}
      </ul>
    </div>
    <div className="rounded-2xl bg-gradient-to-br from-primary-600 to-indigo-700 p-6 text-white shadow-sm">
      <h3 className="mb-2 font-bold">Need Help?</h3>
      <p className="mb-4 text-sm text-blue-100">
        Contact our {BRANDING.headOffice} support desk or use our AI assistant for instant guidance.
      </p>
      <div className="space-y-2 text-sm">
        <a href={`tel:+91${BRANDING.phone}`} className="flex items-center gap-2 hover:underline">
          <Phone className="h-4 w-4" aria-hidden="true" />
          {BRANDING.phoneDisplay}
        </a>
        <a href={`mailto:${BRANDING.email}`} className="flex items-center gap-2 break-all hover:underline">
          <Mail className="h-4 w-4" aria-hidden="true" />
          {BRANDING.email}
        </a>
      </div>
    </div>
  </div>
);

export function PropertyRegistrationPage() {
  const user = useCurrentUser();
  const navigate = useNavigate();
  const { data: locationData } = useQuery({ queryKey: ["locations"], queryFn: rateCalculatorApi.getLocations });

  const [step, setStep] = useState(0);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [propertyId, setPropertyId] = useState<string | null>(null);
  const [applicationId, setApplicationId] = useState<string | null>(null);
  const [applicationCode, setApplicationCode] = useState<string | null>(null);
  const [uploadedDocs, setUploadedDocs] = useState<Record<string, UploadedDocument>>({});

  // Step 1: personal / buyer+seller info
  const [phone, setPhone] = useState("");
  const [aadhaar, setAadhaar] = useState("");
  const [pan, setPan] = useState("");
  const [buyerType, setBuyerType] = useState("Male");
  const [sellerFullName, setSellerFullName] = useState("");
  const [sellerPhone, setSellerPhone] = useState("");

  // Step 2: property details
  const [district, setDistrict] = useState("");
  const [tehsil, setTehsil] = useState("");
  const [village, setVillage] = useState("");
  const [propertyType, setPropertyType] = useState("");
  const [areaSqFt, setAreaSqFt] = useState("");
  const [propertyValue, setPropertyValue] = useState("");
  const [khataNumber, setKhataNumber] = useState("");
  const [khasraNumber, setKhasraNumber] = useState("");
  const [fullAddress, setFullAddress] = useState("");

  const [declared, setDeclared] = useState(false);
  const [confirmed, setConfirmed] = useState(false);

  async function handleSubmit() {
    setSubmitError(null);
    setSubmitting(true);
    try {
      const input: PropertyRegistrationInput = {
        propertyType,
        district,
        tehsil,
        village,
        khataNumber: khataNumber || undefined,
        khasraNumber: khasraNumber || undefined,
        areaSqFt: Number(areaSqFt),
        propertyValue: Number(propertyValue),
        fullAddress,
        sellerFullName,
        sellerPhone,
      };
      const result = await propertyApi.register(input);
      setPropertyId(result.property.id);
      setApplicationId(result.application.id);
      setApplicationCode(result.application.applicationCode);
      setStep(2);
    } catch (err) {
      setSubmitError(err instanceof AxiosError ? err.response?.data?.message ?? "Submission failed" : "Submission failed");
    } finally {
      setSubmitting(false);
    }
  }

  if (applicationCode && confirmed) {
    return (
      <div className="container py-16 text-center">
        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          className="mx-auto max-w-lg rounded-3xl border border-slate-200 bg-white p-10 shadow-lg"
        >
          <span className="mb-4 inline-flex h-16 w-16 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
            <CheckCircle2 className="h-9 w-9" aria-hidden="true" />
          </span>
          <h1 className="text-2xl font-bold text-slate-900">Application Submitted Successfully!</h1>
          <p className="mt-2 text-sm text-slate-600">
            Your application <strong className="text-primary-700">{applicationCode}</strong> and{" "}
            <strong>{Object.keys(uploadedDocs).length}</strong> document image(s) have been sent to Admin for review.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            {applicationId && (
              <button
                onClick={() => navigate(`/applications/${applicationId}`)}
                className="rounded-xl bg-primary-600 px-6 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-primary-700"
              >
                Open Response Tracker
              </button>
            )}
            <button
              onClick={() => navigate("/dashboard")}
              className="rounded-xl border border-slate-200 bg-white px-6 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              Go to Dashboard
            </button>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50/70 py-8">
      <div className="container">
        <h1 className="text-3xl font-bold text-slate-900">Property Registration</h1>
        <p className="mb-6 text-sm text-slate-600">
          Complete all steps below. Your details and Cloudinary document images go directly to Admin for verification.
        </p>

        <Stepper steps={STEPS} currentStep={step} />

        <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
            {step === 0 && (
              <div className="space-y-6">
                <div>
                  <h2 className="mb-4 text-lg font-bold text-slate-900">Buyer&apos;s Personal Information</h2>
                  <div className="space-y-4">
                    <div>
                      <label className={labelClass}>Full Name *</label>
                      <input disabled value={user?.fullName ?? ""} className={`${inputClass} bg-slate-50 text-slate-500`} />
                    </div>
                    <div className="grid gap-4 sm:grid-cols-2">
                      <div>
                        <label className={labelClass}>Email Address *</label>
                        <input disabled value={user?.email ?? ""} className={`${inputClass} bg-slate-50 text-slate-500`} />
                      </div>
                      <div>
                        <label className={labelClass}>Phone Number *</label>
                        <input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="10-digit mobile" className={inputClass} />
                      </div>
                    </div>
                    <div className="grid gap-4 sm:grid-cols-2">
                      <div>
                        <label className={labelClass}>Aadhaar Number *</label>
                        <input value={aadhaar} onChange={(e) => setAadhaar(e.target.value)} placeholder="XXXX XXXX XXXX" className={inputClass} />
                      </div>
                      <div>
                        <label className={labelClass}>PAN Number *</label>
                        <input value={pan} onChange={(e) => setPan(e.target.value)} placeholder="ABCDE1234F" className={inputClass} />
                      </div>
                    </div>
                    <div>
                      <label className={labelClass}>Buyer Type *</label>
                      <select value={buyerType} onChange={(e) => setBuyerType(e.target.value)} className={inputClass}>
                        <option>Male</option>
                        <option>Female</option>
                        <option>Other</option>
                      </select>
                    </div>
                  </div>
                </div>

                <div className="border-t border-slate-200 pt-6">
                  <h2 className="mb-4 text-lg font-bold text-slate-900">Seller&apos;s Information</h2>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label className={labelClass}>Seller&apos;s Full Name *</label>
                      <input value={sellerFullName} onChange={(e) => setSellerFullName(e.target.value)} placeholder="Seller full name" className={inputClass} />
                    </div>
                    <div>
                      <label className={labelClass}>Seller&apos;s Phone (10 digits) *</label>
                      <input value={sellerPhone} onChange={(e) => setSellerPhone(e.target.value)} placeholder="e.g. 9876543210" className={inputClass} />
                    </div>
                  </div>
                </div>

                <div className="flex justify-end pt-4">
                  <button
                    onClick={() => setStep(1)}
                    disabled={!sellerFullName || !sellerPhone}
                    className="rounded-xl bg-primary-600 px-6 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-primary-700 disabled:opacity-60"
                  >
                    Next Step →
                  </button>
                </div>
              </div>
            )}

            {step === 1 && locationData && (
              <div className="space-y-4">
                <h2 className="text-lg font-bold text-slate-900">Property Details</h2>
                <CascadingSelect
                  locations={locationData.locations}
                  district={district}
                  tehsil={tehsil}
                  village={village}
                  onDistrictChange={(d) => {
                    setDistrict(d);
                    setTehsil("");
                    setVillage("");
                  }}
                  onTehsilChange={(t) => {
                    setTehsil(t);
                    setVillage("");
                  }}
                  onVillageChange={setVillage}
                  required
                />
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className={labelClass}>Property Type *</label>
                    <select value={propertyType} onChange={(e) => setPropertyType(e.target.value)} className={inputClass}>
                      <option value="">Select Type</option>
                      {PROPERTY_TYPES.map((t) => (
                        <option key={t.value} value={t.value}>
                          {t.label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className={labelClass}>Area (Sq. Ft.) *</label>
                    <input type="number" value={areaSqFt} onChange={(e) => setAreaSqFt(e.target.value)} placeholder="Enter area in sq ft" className={inputClass} />
                  </div>
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className={labelClass}>Property Value (₹) *</label>
                    <input type="number" value={propertyValue} onChange={(e) => setPropertyValue(e.target.value)} placeholder="Market value" className={inputClass} />
                  </div>
                  <div>
                    <label className={labelClass}>Khata Number</label>
                    <input value={khataNumber} onChange={(e) => setKhataNumber(e.target.value)} placeholder="Enter Khata number" className={inputClass} />
                  </div>
                </div>
                <div>
                  <label className={labelClass}>Khasra Number</label>
                  <input value={khasraNumber} onChange={(e) => setKhasraNumber(e.target.value)} placeholder="Enter Khasra number" className={inputClass} />
                </div>
                <div>
                  <label className={labelClass}>Complete Property Address *</label>
                  <textarea value={fullAddress} onChange={(e) => setFullAddress(e.target.value)} rows={3} placeholder="Enter complete address (min 10 characters)" className={inputClass} />
                </div>

                <div className="flex justify-between pt-4">
                  <button
                    onClick={() => setStep(0)}
                    className="rounded-xl border border-slate-200 px-6 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    Previous
                  </button>
                  <button
                    onClick={handleSubmit}
                    disabled={!district || !tehsil || !village || !propertyType || !areaSqFt || !propertyValue || !fullAddress || submitting}
                    className="rounded-xl bg-primary-600 px-6 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-primary-700 disabled:opacity-60"
                  >
                    {submitting ? "Saving Property…" : "Next: Upload Images →"}
                  </button>
                </div>
                {submitError && <p className="text-sm font-medium text-red-600">{submitError}</p>}
              </div>
            )}

            {step === 2 && propertyId && (
              <div className="space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="text-lg font-bold text-slate-900">Upload Document Images</h2>
                    <p className="text-xs text-slate-500">Application {applicationCode} • Stored securely on Cloudinary</p>
                  </div>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-primary-700">
                    <CloudUpload className="h-3.5 w-3.5" aria-hidden="true" />
                    Images Only (JPG / PNG / WEBP)
                  </span>
                </div>

                <div className="grid gap-5 sm:grid-cols-2">
                  {REQUIRED_DOCUMENT_TYPES.map((doc) => (
                    <DocumentUploadCard
                      key={doc.key}
                      label={doc.label}
                      accept={doc.accept}
                      required={doc.required}
                      onFileSelected={async (file) => {
                        const uploaded = await documentApi.upload(propertyId, doc.key, file);
                        setUploadedDocs((prev) => ({ ...prev, [doc.key]: uploaded }));
                        return uploaded;
                      }}
                    />
                  ))}
                </div>

                <div className="rounded-xl border border-blue-200 bg-blue-50 px-4 py-3 text-xs font-medium text-blue-800">
                  All documents must be clear, readable photos/images (JPG, PNG, or WEBP • Max 5MB per image). PDFs are disabled — please upload images only.
                </div>
                <div className="flex justify-end pt-2">
                  <button
                    onClick={() => setStep(3)}
                    className="rounded-xl bg-primary-600 px-6 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-primary-700"
                  >
                    Next: Review &amp; Submit →
                  </button>
                </div>
              </div>
            )}

            {step === 3 && (
              <div className="space-y-6">
                <h2 className="text-lg font-bold text-slate-900">Review &amp; Confirm Submission</h2>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                    <p className="mb-1 text-xs font-bold uppercase tracking-wider text-slate-500">Property Summary</p>
                    <p className="text-sm font-semibold text-slate-900">
                      {district}, {tehsil}, {village}
                    </p>
                    <p className="mt-1 text-xs text-slate-600">
                      Type: {propertyType} • Area: {areaSqFt} sq.ft • Value: ₹{Number(propertyValue).toLocaleString("en-IN")}
                    </p>
                    <p className="mt-1 text-xs text-slate-600">Seller: {sellerFullName} ({sellerPhone})</p>
                  </div>
                  <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                    <p className="mb-1 text-xs font-bold uppercase tracking-wider text-slate-500">Uploaded Images</p>
                    <p className="flex items-center gap-1.5 text-sm font-semibold text-emerald-700">
                      <FileCheck2 className="h-4 w-4" aria-hidden="true" />
                      {Object.keys(uploadedDocs).length} image(s) uploaded to Cloudinary
                    </p>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {Object.values(uploadedDocs).map((d) => (
                        <img
                          key={d.id}
                          src={d.fileUrl}
                          alt={d.fileName}
                          className="h-10 w-10 rounded-lg border border-slate-200 object-cover"
                        />
                      ))}
                    </div>
                  </div>
                </div>

                <label className="flex items-start gap-2.5 text-sm text-slate-700">
                  <input type="checkbox" checked={declared} onChange={(e) => setDeclared(e.target.checked)} className="mt-1 h-4 w-4 rounded border-slate-300" />
                  I hereby declare that all information provided is true and correct. I agree to the terms &amp; conditions of KANHAIYA Property Registration Portal.
                </label>

                <div className="flex justify-between pt-2">
                  <button
                    onClick={() => setStep(2)}
                    className="rounded-xl border border-slate-200 px-6 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    Previous
                  </button>
                  <button
                    onClick={() => setConfirmed(true)}
                    disabled={!declared}
                    className="rounded-xl bg-primary-600 px-6 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-primary-700 disabled:opacity-60"
                  >
                    Confirm Submission
                  </button>
                </div>
              </div>
            )}
          </div>

          <SidebarHelp />
        </div>
      </div>
    </div>
  );
}
