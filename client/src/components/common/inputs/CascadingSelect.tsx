interface CascadingSelectProps {
  locations: Record<string, Record<string, string[]>>;
  district: string;
  tehsil: string;
  village: string;
  onDistrictChange: (district: string) => void;
  onTehsilChange: (tehsil: string) => void;
  onVillageChange: (village: string) => void;
  required?: boolean;
}

/**
 * Three linked <select> elements. Changing District resets Tehsil+Village,
 * changing Tehsil resets Village — this is the one cascading-select
 * implementation reused by Rate Calculator, Property Registration, and
 * Land Records rather than three separate copies.
 */
export function CascadingSelect({
  locations,
  district,
  tehsil,
  village,
  onDistrictChange,
  onTehsilChange,
  onVillageChange,
  required,
}: CascadingSelectProps) {
  const districts = Object.keys(locations);
  const tehsils = district ? Object.keys(locations[district] ?? {}) : [];
  const villages = district && tehsil ? locations[district]?.[tehsil] ?? [] : [];

  const selectClass =
    "w-full rounded-lg border border-border-200 bg-surface-0 px-3 py-2.5 text-sm focus-visible:border-primary-600 disabled:bg-surface-50 disabled:text-ink-600";

  return (
    <div className="grid gap-4 sm:grid-cols-3">
      <div>
        <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-ink-600">
          Select District{required && " *"}
        </label>
        <select
          value={district}
          onChange={(e) => onDistrictChange(e.target.value)}
          className={selectClass}
        >
          <option value="">Select District</option>
          {districts.map((d) => (
            <option key={d} value={d}>{d}</option>
          ))}
        </select>
      </div>

      <div>
        <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-ink-600">
          Select Tehsil{required && " *"}
        </label>
        <select
          value={tehsil}
          onChange={(e) => onTehsilChange(e.target.value)}
          disabled={!district}
          className={selectClass}
        >
          <option value="">Select Tehsil</option>
          {tehsils.map((t) => (
            <option key={t} value={t}>{t}</option>
          ))}
        </select>
      </div>

      <div>
        <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-ink-600">
          Select Village/Area{required && " *"}
        </label>
        <select
          value={village}
          onChange={(e) => onVillageChange(e.target.value)}
          disabled={!tehsil}
          className={selectClass}
        >
          <option value="">Select Village/Area</option>
          {villages.map((v) => (
            <option key={v} value={v}>{v}</option>
          ))}
        </select>
      </div>
    </div>
  );
}
