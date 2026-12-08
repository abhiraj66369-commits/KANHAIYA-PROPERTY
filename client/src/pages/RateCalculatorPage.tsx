import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Calculator } from "lucide-react";
import { CascadingSelect } from "../components/common/inputs/CascadingSelect";
import { rateCalculatorApi, type RateCalculationResult } from "../services/api/rateCalculatorApi";
import { AxiosError } from "axios";

const PROPERTY_TYPES = [
  { value: "RESIDENTIAL", label: "Residential" },
  { value: "COMMERCIAL", label: "Commercial" },
  { value: "AGRICULTURAL", label: "Agricultural" },
  { value: "FLAT_APARTMENT", label: "Flat/Apartment" },
  { value: "INDUSTRIAL", label: "Industrial" },
];

function formatInr(value: number) {
  return `₹${value.toLocaleString("en-IN")}`;
}

export function RateCalculatorPage() {
  const { data: locationData } = useQuery({
    queryKey: ["locations"],
    queryFn: rateCalculatorApi.getLocations,
  });

  const [district, setDistrict] = useState("");
  const [tehsil, setTehsil] = useState("");
  const [village, setVillage] = useState("");
  const [propertyType, setPropertyType] = useState("");
  const [area, setArea] = useState("");
  const [result, setResult] = useState<RateCalculationResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [calculating, setCalculating] = useState(false);

  async function handleCalculate() {
    setError(null);
    if (!district || !propertyType || !area) {
      setError("Select district, property type, and enter area to calculate.");
      return;
    }
    setCalculating(true);
    try {
      const res = await rateCalculatorApi.calculate({
        district,
        tehsil,
        village,
        propertyType,
        areaSqFt: Number(area),
      });
      setResult(res);
    } catch (err) {
      setError(err instanceof AxiosError ? err.response?.data?.message ?? "Calculation failed" : "Calculation failed");
    } finally {
      setCalculating(false);
    }
  }

  return (
    <div className="container py-8">
      <h1 className="text-2xl font-bold text-ink-900">Property Rate Calculator</h1>
      <p className="mb-6 text-sm text-ink-600">Calculate stamp duty, registration charges & total payable amount</p>

      <div className="card p-6">
        <div className="mb-6 flex items-center gap-3">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary-50 text-primary-600">
            <Calculator className="h-5 w-5" aria-hidden="true" />
          </span>
          <h2 className="font-semibold text-ink-900">Property Rate Calculator</h2>
        </div>

        {locationData && (
          <CascadingSelect
            locations={locationData.locations}
            district={district}
            tehsil={tehsil}
            village={village}
            onDistrictChange={(d) => { setDistrict(d); setTehsil(""); setVillage(""); }}
            onTehsilChange={(t) => { setTehsil(t); setVillage(""); }}
            onVillageChange={setVillage}
          />
        )}

        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-ink-600">
              Property Type
            </label>
            <select
              value={propertyType}
              onChange={(e) => setPropertyType(e.target.value)}
              className="w-full rounded-lg border border-border-200 px-3 py-2.5 text-sm focus-visible:border-primary-600"
            >
              <option value="">Select Property Type</option>
              {PROPERTY_TYPES.map((t) => (
                <option key={t.value} value={t.value}>{t.label}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-ink-600">
              Area (in sq. ft.)
            </label>
            <input
              type="number"
              min={1}
              value={area}
              onChange={(e) => setArea(e.target.value)}
              placeholder="Enter Area"
              className="w-full rounded-lg border border-border-200 px-3 py-2.5 text-sm focus-visible:border-primary-600"
            />
          </div>
        </div>

        {error && <p className="mt-3 text-sm text-danger-600">{error}</p>}

        <button
          onClick={handleCalculate}
          disabled={calculating}
          className="mt-4 flex w-full items-center justify-center gap-2 rounded-lg bg-primary-600 py-3 text-sm font-semibold text-white hover:bg-primary-700 disabled:opacity-60 sm:w-auto sm:px-8"
        >
          <Calculator className="h-4 w-4" aria-hidden="true" />
          {calculating ? "Calculating…" : "Calculate Rate"}
        </button>

        <div className="mt-6 grid gap-4 sm:grid-cols-3 lg:grid-cols-5">
          <StatBox label="Market Rate (per sq. ft.)" value={result ? formatInr(result.marketRatePerSqFt) : "₹0"} />
          <StatBox label="Property Value" value={result ? formatInr(result.propertyValue) : "₹0"} />
          <StatBox label="Stamp Duty" value={result ? formatInr(result.stampDuty) : "₹0"} />
          <StatBox label="Registration Charges" value={result ? formatInr(result.registrationCharges) : "₹0"} />
          <StatBox label="Total Payable" value={result ? formatInr(result.totalPayable) : "₹0"} emphasis />
        </div>

        <div className="mt-6 rounded-lg bg-warning-50 px-4 py-3 text-xs text-warning-600">
          <strong>Note:</strong> The calculated values are approximate and may vary. Please verify before
          proceeding. Stamp duty rate: {result?.stampDutyRatePercent ?? 7}% | Registration charges:{" "}
          {result?.registrationFeeRatePercent ?? 1}% of property value.
        </div>
      </div>
    </div>
  );
}

function StatBox({ label, value, emphasis }: { label: string; value: string; emphasis?: boolean }) {
  return (
    <div className="rounded-xl bg-surface-50 p-4">
      <p className="text-xs font-semibold uppercase tracking-wide text-ink-600">{label}</p>
      <p className={`mt-1 text-lg font-bold ${emphasis ? "text-success-600" : "text-ink-900"}`}>{value}</p>
    </div>
  );
}
