import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { AxiosError } from "axios";
import { Stepper } from "../components/common/forms/Stepper";
import { CascadingSelect } from "../components/common/inputs/CascadingSelect";
import { DocumentUploadCard } from "../components/common/forms/DocumentUploadCard";
import { rateCalculatorApi } from "../services/api/rateCalculatorApi";
import { propertyApi, documentApi, type PropertyRegistrationInput } from "../services/api/propertyApi";
import { useCurrentUser } from "../store/authStore";
import { REQUIRED_DOCUMENT_TYPES } from "@shared/constants/locations";

const STEPS = [{ label: "Personal Info" }, { label: "Property Details" }, { label: "Documents" }, { label: "Review & Submit" }];

const PROPERTY_TYPES = [
  { value: "RESIDENTIAL", label: "Residential" },
  { value: "COMMERCIAL", label: "Commercial" },
  { value: "AGRICULTURAL", label: "Agricultural" },
  { value: "FLAT_APARTMENT", label: "Flat/Apartment" },
  { value: "INDUSTRIAL", label: "Industrial" },
];

const inputClass = "w-full rounded-lg border border-border-200 px-3 py-2.5 text-sm focus-visible:border-primary-600";
const labelClass = "mb-1 block text-sm font-medium text-ink-700";

const SidebarHelp = () => (
  <div className="space-y-6">
    <div className="card p-6">
      <h3 className="mb-3 font-semibold text-ink-900">Required Documents</h3>
      <ul className="space-y-2 text-sm text-ink-600">
        {REQUIRED_DOCUMENT_TYPES.map((d) => (
          <li key={d.key} className="flex items-center gap-2">
            <span className="text-primary-600">✓</span> {d.label}
          </li>
        ))}
      </ul>
    </div>
    <div className="rounded-2xl bg-primary-600 p-6 text-white">
      <h3 className="mb-2 font-semibold">Need Help?</h3>
      <p className="mb-3 text-sm text-primary-100">Chat with our AI assistant for guidance on property registration.</p>
      <p className="text-sm">📞 1800-XXX-XXXX (Toll Free)</p>
      <p className="text-sm">✉️ help@kanhaiya.gov.in</p>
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
  const [applicationCode, setApplicationCode] = useState<string | null>(null);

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
      setApplicationCode(result.application.applicationCode);
      setStep(2); // move to Documents step now that we have a propertyId to attach uploads to
    } catch (err) {
      setSubmitError(err instanceof AxiosError ? err.response?.data?.message ?? "Submission failed" : "Submission failed");
    } finally {
      setSubmitting(false);
    }
  }

  if (applicationCode && confirmed) {
    return (
      <div className="container py-16 text-center">
        <div className="card mx-auto max-w-md p-10">
          <span className="mb-4 inline-flex h-14 w-14 items-center justify-center rounded-full bg-success-50 text-2xl text-success-600">✓</span>
          <h1 className="text-xl font-bold text-ink-900">Application Submitted</h1>
          <p className="mt-2 text-sm text-ink-600">
            Your application <strong>{applicationCode}</strong> has been submitted and is now under document verification.
          </p>
          <button
            onClick={() => navigate("/dashboard")}
            className="mt-6 rounded-lg bg-primary-600 px-6 py-2.5 text-sm font-semibold text-white hover:bg-primary-700"
          >
            Go to Dashboard
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="container py-8">
      <h1 className="text-2xl font-bold text-ink-900">Property Registration</h1>
      <p className="mb-6 text-sm text-ink-600">Complete all steps to register your property</p>

      <Stepper steps={STEPS} currentStep={step} />

      <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
        <div className="card p-6">
          {step === 0 && (
            <div className="space-y-6">
              <div>
                <h2 className="mb-4 font-semibold text-ink-900">Buyer's Personal Information</h2>
                <div className="space-y-4">
                  <div>
                    <label className={labelClass}>Full Name *</label>
                    <input disabled value={user?.fullName ?? ""} className={`${inputClass} bg-surface-50`} />
                  </div>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label className={labelClass}>Email Address *</label>
                      <input disabled value={user?.email ?? ""} className={`${inputClass} bg-surface-50`} />
                    </div>
                    <div>
                      <label className={labelClass}>Phone Number *</label>
                      <input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+91 XXXXXXXXXX" className={inputClass} />
                    </div>
                  </div>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label className={labelClass}>Aadhaar Number *</label>
                      <input value={aadhaar} onChange={(e) => setAadhaar(e.target.value)} placeholder="XXXX XXXX XXXX" className={inputClass} />
                    </div>
                    <div>
                      <label className={labelClass}>PAN Number *</label>
                      <input value={pan} onChange={(e) => setPan(e.target.value)} placeholder="XXXXXXXXXX" className={inputClass} />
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

              <div className="border-t border-border-200 pt-6">
                <h2 className="mb-4 font-semibold text-ink-900">Seller's Information</h2>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className={labelClass}>Seller's Full Name *</label>
                    <input value={sellerFullName} onChange={(e) => setSellerFullName(e.target.value)} placeholder="Seller name" className={inputClass} />
                  </div>
                  <div>
                    <label className={labelClass}>Seller's Phone *</label>
                    <input value={sellerPhone} onChange={(e) => setSellerPhone(e.target.value)} placeholder="Seller phone" className={inputClass} />
                  </div>
                </div>
              </div>

              <div className="flex justify-end pt-4">
                <button
                  onClick={() => setStep(1)}
                  disabled={!sellerFullName || !sellerPhone}
                  className="rounded-lg bg-primary-600 px-6 py-2.5 text-sm font-semibold text-white hover:bg-primary-700 disabled:opacity-60"
                >
                  Next Step →
                </button>
              </div>
            </div>
          )}

          {step === 1 && locationData && (
            <div className="space-y-4">
              <h2 className="font-semibold text-ink-900">Property Details</h2>
              <CascadingSelect
                locations={locationData.locations}
                district={district}
                tehsil={tehsil}
                village={village}
                onDistrictChange={(d) => { setDistrict(d); setTehsil(""); setVillage(""); }}
                onTehsilChange={(t) => { setTehsil(t); setVillage(""); }}
                onVillageChange={setVillage}
                required
              />
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className={labelClass}>Property Type *</label>
                  <select value={propertyType} onChange={(e) => setPropertyType(e.target.value)} className={inputClass}>
                    <option value="">Select Type</option>
                    {PROPERTY_TYPES.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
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
                <textarea value={fullAddress} onChange={(e) => setFullAddress(e.target.value)} rows={3} placeholder="Enter complete address" className={inputClass} />
              </div>

              <div className="flex justify-between pt-4">
                <button onClick={() => setStep(0)} className="rounded-lg border border-border-200 px-6 py-2.5 text-sm font-semibold text-ink-700 hover:bg-surface-50">
                  Previous
                </button>
                <button
                  onClick={handleSubmit}
                  disabled={!district || !tehsil || !village || !propertyType || !areaSqFt || !propertyValue || !fullAddress || submitting}
                  className="rounded-lg bg-primary-600 px-6 py-2.5 text-sm font-semibold text-white hover:bg-primary-700 disabled:opacity-60"
                >
                  {submitting ? "Submitting…" : "Next Step →"}
                </button>
              </div>
              {submitError && <p className="text-sm text-danger-600">{submitError}</p>}
            </div>
          )}

          {step === 2 && propertyId && (
            <div className="space-y-6">
              <h2 className="font-semibold text-ink-900">Upload Documents</h2>
              <div className="grid gap-6 sm:grid-cols-2">
                {REQUIRED_DOCUMENT_TYPES.map((doc) => (
                  <DocumentUploadCard
                    key={doc.key}
                    label={doc.label}
                    accept={doc.accept}
                    required={doc.required}
                    onFileSelected={(file) => documentApi.upload(propertyId, doc.key, file).then(() => undefined)}
                  />
                ))}
              </div>
              <div className="rounded-lg bg-primary-50 px-4 py-3 text-xs text-primary-700">
                All documents must be clear and readable. Max file size: 5MB per file. Supported formats: PDF, JPG, PNG, DOC.
              </div>
              <div className="flex justify-end pt-2">
                <button onClick={() => setStep(3)} className="rounded-lg bg-primary-600 px-6 py-2.5 text-sm font-semibold text-white hover:bg-primary-700">
                  Next Step →
                </button>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-6">
              <h2 className="font-semibold text-ink-900">Review & Submit</h2>
              <div className="rounded-xl bg-surface-50 p-4">
                <p className="mb-2 text-sm font-semibold text-ink-900">Property Information</p>
                <p className="text-sm text-ink-600">District: {district} • Type: {propertyType} • Area: {areaSqFt} sq.ft • Value: ₹{propertyValue}</p>
              </div>
              <label className="flex items-start gap-2 text-sm text-ink-700">
                <input type="checkbox" checked={declared} onChange={(e) => setDeclared(e.target.checked)} className="mt-1" />
                I hereby declare that all information provided is true and correct. I agree to the terms & conditions of KANHAIYA Property Registration Portal.
              </label>
              <div className="flex justify-between pt-2">
                <button onClick={() => setStep(2)} className="rounded-lg border border-border-200 px-6 py-2.5 text-sm font-semibold text-ink-700 hover:bg-surface-50">
                  Previous
                </button>
                <button
                  onClick={() => setConfirmed(true)}
                  disabled={!declared}
                  className="rounded-lg bg-primary-600 px-6 py-2.5 text-sm font-semibold text-white hover:bg-primary-700 disabled:opacity-60"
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
  );
}
