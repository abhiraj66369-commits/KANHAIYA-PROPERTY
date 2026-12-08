import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { AxiosError } from "axios";
import { Camera, User as UserIcon } from "lucide-react";
import { userApi, type UpdateProfileInput } from "../services/api/userApi";
import { authApi } from "../services/api/authApi";
import { INDIAN_STATES } from "@shared/constants/indianStates";

function extractErrorMessage(err: unknown, fallback: string) {
  if (err instanceof AxiosError) return err.response?.data?.message ?? fallback;
  return fallback;
}

const inputClass = "w-full rounded-lg border border-border-200 px-3 py-2.5 text-sm focus-visible:border-primary-600";
const labelClass = "mb-1 block text-sm font-medium text-ink-700";

export function ProfilePage() {
  const queryClient = useQueryClient();
  const { data: profile } = useQuery({ queryKey: ["profile"], queryFn: userApi.me });

  const [form, setForm] = useState<UpdateProfileInput | null>(null);
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileMsg, setProfileMsg] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [photoErr, setPhotoErr] = useState<string | null>(null);

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [pwMsg, setPwMsg] = useState<{ type: "ok" | "err"; text: string } | null>(null);
  const [changingPw, setChangingPw] = useState(false);

  const current = form ?? profile ?? {};

  function set<K extends keyof UpdateProfileInput>(key: K, value: UpdateProfileInput[K]) {
    setForm({ ...current, [key]: value });
  }

  async function handleSaveProfile(e: React.FormEvent) {
    e.preventDefault();
    if (!form) return;
    setProfileMsg(null);
    setSavingProfile(true);
    try {
      await userApi.updateProfile(form);
      queryClient.invalidateQueries({ queryKey: ["profile"] });
      setProfileMsg({ type: "ok", text: "Profile updated successfully" });
    } catch (err) {
      setProfileMsg({ type: "err", text: extractErrorMessage(err, "Could not update profile") });
    } finally {
      setSavingProfile(false);
    }
  }

  async function handlePhotoChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setPhotoErr(null);
    if (file.size > 50 * 1024) {
      setPhotoErr(`Photo must be under 50KB (this one is ${Math.ceil(file.size / 1024)}KB)`);
      return;
    }
    setUploadingPhoto(true);
    try {
      await userApi.uploadPhoto(file);
      queryClient.invalidateQueries({ queryKey: ["profile"] });
    } catch (err) {
      setPhotoErr(extractErrorMessage(err, "Photo upload failed"));
    } finally {
      setUploadingPhoto(false);
    }
  }

  async function handleChangePassword(e: React.FormEvent) {
    e.preventDefault();
    setPwMsg(null);
    if (newPassword !== confirmPassword) {
      setPwMsg({ type: "err", text: "New passwords do not match" });
      return;
    }
    setChangingPw(true);
    try {
      await authApi.changePassword(currentPassword, newPassword);
      setPwMsg({ type: "ok", text: "Password changed successfully" });
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch (err) {
      setPwMsg({ type: "err", text: extractErrorMessage(err, "Could not change password") });
    } finally {
      setChangingPw(false);
    }
  }

  if (!profile) return <div className="container py-16 text-center text-sm text-ink-600">Loading profile…</div>;

  return (
    <div className="container max-w-3xl py-8">
      <h1 className="mb-6 text-2xl font-bold text-ink-900">My Profile</h1>

      {/* Photo */}
      <div className="card mb-6 flex items-center gap-4 p-6">
        <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-full bg-surface-50">
          {profile.profilePhotoUrl ? (
            <img src={profile.profilePhotoUrl} alt={profile.fullName} className="h-full w-full object-cover" />
          ) : (
            <UserIcon className="h-full w-full p-4 text-ink-600" aria-hidden="true" />
          )}
        </div>
        <div>
          <label className="flex cursor-pointer items-center gap-1.5 text-sm font-medium text-primary-600 hover:underline">
            <Camera className="h-4 w-4" aria-hidden="true" />
            {uploadingPhoto ? "Uploading…" : "Change photo"}
            <input type="file" accept="image/jpeg,image/png,image/webp" onChange={handlePhotoChange} className="hidden" disabled={uploadingPhoto} />
          </label>
          <p className="text-xs text-ink-600">Max 50KB</p>
          {photoErr && <p className="text-xs text-danger-600">{photoErr}</p>}
        </div>
      </div>

      {/* Profile fields */}
      <form onSubmit={handleSaveProfile} className="card mb-6 space-y-4 p-6">
        <h2 className="font-semibold text-ink-900">Personal & Address Information</h2>
        {profileMsg && (
          <div className={`rounded-lg px-4 py-3 text-sm ${profileMsg.type === "ok" ? "bg-success-50 text-success-600" : "bg-danger-50 text-danger-600"}`}>
            {profileMsg.text}
          </div>
        )}
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className={labelClass}>Full Name</label>
            <input value={current.fullName ?? ""} onChange={(e) => set("fullName", e.target.value)} className={inputClass} />
          </div>
          <div>
            <label className={labelClass}>Father's Name</label>
            <input value={current.fatherName ?? ""} onChange={(e) => set("fatherName", e.target.value)} className={inputClass} />
          </div>
          <div>
            <label className={labelClass}>Email (cannot be changed)</label>
            <input value={profile.email} disabled className={`${inputClass} bg-surface-50 text-ink-600`} />
          </div>
          <div>
            <label className={labelClass}>Phone</label>
            <input value={current.phone ?? ""} onChange={(e) => set("phone", e.target.value)} className={inputClass} />
          </div>
          <div>
            <label className={labelClass}>Village / Town</label>
            <input value={current.village ?? ""} onChange={(e) => set("village", e.target.value)} className={inputClass} />
          </div>
          <div>
            <label className={labelClass}>Police Station</label>
            <input value={current.policeStation ?? ""} onChange={(e) => set("policeStation", e.target.value)} className={inputClass} />
          </div>
          <div>
            <label className={labelClass}>Post Office</label>
            <input value={current.postOffice ?? ""} onChange={(e) => set("postOffice", e.target.value)} className={inputClass} />
          </div>
          <div>
            <label className={labelClass}>District</label>
            <input value={current.district ?? ""} onChange={(e) => set("district", e.target.value)} className={inputClass} />
          </div>
          <div>
            <label className={labelClass}>State</label>
            <select value={current.state ?? ""} onChange={(e) => set("state", e.target.value)} className={inputClass}>
              <option value="">Select State</option>
              {INDIAN_STATES.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>
          <div>
            <label className={labelClass}>Pincode</label>
            <input value={current.pincode ?? ""} onChange={(e) => set("pincode", e.target.value)} maxLength={6} className={inputClass} />
          </div>
        </div>
        <button type="submit" disabled={savingProfile || !form} className="rounded-lg bg-primary-600 px-6 py-2.5 text-sm font-semibold text-white hover:bg-primary-700 disabled:opacity-60">
          {savingProfile ? "Saving…" : "Save Changes"}
        </button>
      </form>

      {/* Change password */}
      <form onSubmit={handleChangePassword} className="card space-y-4 p-6">
        <h2 className="font-semibold text-ink-900">Change Password</h2>
        {pwMsg && (
          <div className={`rounded-lg px-4 py-3 text-sm ${pwMsg.type === "ok" ? "bg-success-50 text-success-600" : "bg-danger-50 text-danger-600"}`}>
            {pwMsg.text}
          </div>
        )}
        <div className="grid gap-4 sm:grid-cols-3">
          <input type="password" value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} placeholder="Current password" required className={inputClass} />
          <input type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} placeholder="New password" required className={inputClass} />
          <input type="password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} placeholder="Confirm new password" required className={inputClass} />
        </div>
        <button type="submit" disabled={changingPw} className="rounded-lg bg-primary-600 px-6 py-2.5 text-sm font-semibold text-white hover:bg-primary-700 disabled:opacity-60">
          {changingPw ? "Changing…" : "Change Password"}
        </button>
      </form>
    </div>
  );
}
