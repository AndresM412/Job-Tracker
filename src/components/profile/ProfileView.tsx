import { useEffect, useRef, useState } from "react";
import {
  type UserProfile,
  type UserProfilePatchPayload,
} from "../../types/user";
import { resizeAvatarFile } from "../../utils/imageUtils";
import { CharacterCounter } from "../ui/CharacterCounter";
import { ConfirmDeleteAccountModal } from "./ConfirmDeleteAccountModal";

interface ProfileViewProps {
  profile: UserProfile | null;
  isLoading: boolean;
  onUpdateProfile: (payload: UserProfilePatchPayload) => Promise<UserProfile>;
  onDeleteAccount: () => Promise<void>;
}

const COMMON_TIMEZONES = [
  "UTC",
  "America/Bogota",
  "America/Mexico_City",
  "America/Lima",
  "America/Santiago",
  "America/Argentina/Buenos_Aires",
  "America/New_York",
  "America/Chicago",
  "America/Los_Angeles",
  "Europe/Madrid",
  "Europe/London",
];

interface ReadOnlyFieldProps {
  label: string;
  value: string | null | undefined;
  testId: string;
  mono?: boolean;
}

function ReadOnlyField({
  label,
  value,
  testId,
  mono = false,
}: ReadOnlyFieldProps) {
  const hasValue = Boolean(value && value.trim());
  return (
    <div className="space-y-1 min-w-0">
      <span className="text-[11px] font-medium text-on-surface-variant block">
        {label}
      </span>
      <div
        data-testid={testId}
        className={`w-full px-3 py-2 rounded-xl bg-surface-container-lowest/75 border border-outline-variant/25 text-sm truncate ${
          mono ? "font-mono" : ""
        } ${hasValue ? "text-on-surface" : "text-outline italic"}`}
      >
        {hasValue ? value : "Not set"}
      </div>
    </div>
  );
}

interface NotificationToggleProps {
  id: string;
  testId: string;
  label: string;
  description: string;
  checked: boolean;
  disabled: boolean;
  onToggle: () => void;
}

function NotificationToggleRow({
  id,
  testId,
  label,
  description,
  checked,
  disabled,
  onToggle,
}: NotificationToggleProps) {
  return (
    <div className="flex items-center justify-between gap-4 py-4">
      <div className="min-w-0">
        <label
          htmlFor={id}
          className="text-sm font-medium text-on-surface block cursor-pointer"
        >
          {label}
        </label>
        <p className="text-xs text-on-surface-variant mt-0.5">{description}</p>
      </div>
      <button
        id={id}
        type="button"
        role="switch"
        aria-checked={checked}
        data-testid={testId}
        disabled={disabled}
        onClick={onToggle}
        className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border transition-colors duration-150 focus:outline-none focus:ring-2 focus:ring-primary/40 disabled:opacity-50 ${
          checked
            ? "bg-primary border-primary"
            : "bg-surface-container-highest border-outline-variant/50"
        }`}
      >
        <span
          className={`pointer-events-none inline-block h-4 w-4 rounded-full shadow-sm transform transition-transform duration-150 mt-[3px] ${
            checked
              ? "translate-x-5 bg-surface"
              : "translate-x-1 bg-on-surface-variant"
          }`}
        />
      </button>
    </div>
  );
}

export function ProfileView({
  profile,
  isLoading,
  onUpdateProfile,
  onDeleteAccount,
}: ProfileViewProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [mode, setMode] = useState<"view" | "edit">("view");
  const [fullName, setFullName] = useState("");
  const [targetRole, setTargetRole] = useState("");
  const [location, setLocation] = useState("");
  const [timezone, setTimezone] = useState("UTC");
  const [email, setEmail] = useState("");
  const [currentPassword, setCurrentPassword] = useState("");

  const [isSavingAccount, setIsSavingAccount] = useState(false);
  const [accountError, setAccountError] = useState<string | null>(null);
  const [accountSuccess, setAccountSuccess] = useState<string | null>(null);

  const [isUpdatingAvatar, setIsUpdatingAvatar] = useState(false);
  const [avatarError, setAvatarError] = useState<string | null>(null);

  const [savingToggleKey, setSavingToggleKey] = useState<string | null>(null);
  const [toggleError, setToggleError] = useState<string | null>(null);

  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [isDeletingAccount, setIsDeletingAccount] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const syncDraftFromProfile = (source: UserProfile) => {
    setFullName(source.full_name ?? "");
    setTargetRole(source.target_role ?? "");
    setLocation(source.location ?? "");
    setTimezone(source.timezone || "UTC");
    setEmail(source.email);
    setCurrentPassword("");
  };

  useEffect(() => {
    if (!profile || mode === "edit") return;
    syncDraftFromProfile(profile);
  }, [profile, mode]);

  if (isLoading || !profile) {
    return (
      <div
        data-testid="profile-loading"
        className="rounded-2xl bg-surface-container-low border border-outline-variant/30 p-8 text-center text-sm text-on-surface-variant"
      >
        Loading profile settings...
      </div>
    );
  }

  const normalizedEmailInput = email.trim().toLowerCase();
  const isEmailChanged = normalizedEmailInput !== profile.email.toLowerCase();
  const displayName = profile.full_name || profile.email;
  const avatarInitial = (displayName[0] || "U").toUpperCase();

  const handleEnterEditMode = () => {
    syncDraftFromProfile(profile);
    setAccountError(null);
    setAccountSuccess(null);
    setAvatarError(null);
    setMode("edit");
  };

  const handleCancelEditMode = () => {
    syncDraftFromProfile(profile);
    setAccountError(null);
    setAvatarError(null);
    setMode("view");
  };

  const handleAvatarSelected = async (
    event: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    setAvatarError(null);
    setIsUpdatingAvatar(true);
    try {
      const dataUrl = await resizeAvatarFile(file);
      await onUpdateProfile({ avatar_url: dataUrl });
    } catch (err: any) {
      setAvatarError(err?.message || "Failed to update avatar.");
    } finally {
      setIsUpdatingAvatar(false);
    }
  };

  const handleRemoveAvatar = async () => {
    setAvatarError(null);
    setIsUpdatingAvatar(true);
    try {
      await onUpdateProfile({ avatar_url: null });
    } catch (err: any) {
      setAvatarError(err?.message || "Failed to remove avatar.");
    } finally {
      setIsUpdatingAvatar(false);
    }
  };

  const handleDetectTimezone = () => {
    try {
      const detected = Intl.DateTimeFormat().resolvedOptions().timeZone;
      if (detected) {
        setTimezone(detected);
      }
    } catch {
      setAccountError("Could not detect browser timezone automatically.");
    }
  };

  const handleAccountSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setAccountError(null);
    setAccountSuccess(null);

    const payload: UserProfilePatchPayload = {};
    const trimmedName = fullName.trim() || null;
    const trimmedRole = targetRole.trim() || null;
    const trimmedLocation = location.trim() || null;
    const trimmedTimezone = timezone.trim();

    if (trimmedName !== (profile.full_name ?? null))
      payload.full_name = trimmedName;
    if (trimmedRole !== (profile.target_role ?? null))
      payload.target_role = trimmedRole;
    if (trimmedLocation !== (profile.location ?? null))
      payload.location = trimmedLocation;
    if (trimmedTimezone !== profile.timezone)
      payload.timezone = trimmedTimezone;

    if (isEmailChanged) {
      if (!currentPassword) {
        setAccountError(
          "Enter your current password to confirm an email change.",
        );
        return;
      }
      payload.email = normalizedEmailInput;
      payload.current_password = currentPassword;
    }

    if (Object.keys(payload).length === 0) {
      setMode("view");
      return;
    }

    setIsSavingAccount(true);
    try {
      await onUpdateProfile(payload);
      setCurrentPassword("");
      setAccountSuccess("Profile details saved successfully.");
      setMode("view");
    } catch (err: any) {
      setAccountError(err?.message || "Failed to save profile details.");
    } finally {
      setIsSavingAccount(false);
    }
  };

  const handleTogglePreference = async (
    key:
      | "email_notifications_enabled"
      | "streak_reminders_enabled"
      | "calendar_reminders_enabled",
    nextValue: boolean,
  ) => {
    setToggleError(null);
    setSavingToggleKey(key);
    try {
      await onUpdateProfile({ [key]: nextValue });
    } catch (err: any) {
      setToggleError(
        err?.message || "Could not update notification preference.",
      );
    } finally {
      setSavingToggleKey(null);
    }
  };

  const handleConfirmDeleteAccount = async () => {
    setDeleteError(null);
    setIsDeletingAccount(true);
    try {
      await onDeleteAccount();
      setIsDeleteModalOpen(false);
    } catch (err: any) {
      setDeleteError(err?.message || "Failed to delete account.");
      setIsDeletingAccount(false);
    }
  };

  return (
    <div
      data-testid="profile-view"
      className="w-full flex-1 flex flex-col gap-4 min-h-0"
    >
      {/* Top Identity Banner */}
      <section className="shrink-0 rounded-2xl bg-surface-container-low border border-outline-variant/30 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5 sm:gap-4 min-w-0">
          <div
            data-testid="profile-avatar-preview"
            className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-primary-container/20 border border-primary-container/40 flex items-center justify-center text-primary-container font-bold text-xl sm:text-2xl overflow-hidden shrink-0"
          >
            {profile.avatar_url ? (
              <img
                src={profile.avatar_url}
                alt={displayName}
                data-testid="profile-avatar-img"
                className="w-full h-full object-cover"
              />
            ) : (
              <span data-testid="profile-avatar-initial">{avatarInitial}</span>
            )}
          </div>
          <div className="min-w-0">
            <h2 className="text-base sm:text-lg font-bold text-on-surface truncate">
              {displayName}
            </h2>
            <p className="text-xs text-on-surface-variant font-mono truncate mt-0.5">
              {profile.email}
            </p>
            <p className="text-xs text-primary font-medium truncate mt-0.5">
              {profile.target_role || "No target role specified"}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          {mode === "view" ? (
            <button
              type="button"
              data-testid="edit-profile-btn"
              onClick={handleEnterEditMode}
              className="cursor-pointer inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-surface-container-high border border-outline-variant/40 text-xs font-semibold text-on-surface hover:bg-surface-variant transition-colors"
            >
              <span
                className="material-symbols-outlined text-[16px]"
                aria-hidden="true"
              >
                edit
              </span>
              Edit Profile
            </button>
          ) : (
            <>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/png,image/jpeg,image/webp"
                data-testid="avatar-file-input"
                className="hidden"
                onChange={handleAvatarSelected}
              />
              <button
                type="button"
                data-testid="upload-avatar-btn"
                disabled={isUpdatingAvatar}
                onClick={() => fileInputRef.current?.click()}
                className="cursor-pointer inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-surface-container-high border border-outline-variant/40 text-xs font-semibold text-on-surface hover:bg-surface-variant transition-colors disabled:opacity-50"
              >
                <span
                  className="material-symbols-outlined text-[16px]"
                  aria-hidden="true"
                >
                  photo_camera
                </span>
                {isUpdatingAvatar ? "Processing..." : "Upload photo"}
              </button>
              {profile.avatar_url && (
                <button
                  type="button"
                  data-testid="remove-avatar-btn"
                  disabled={isUpdatingAvatar}
                  onClick={handleRemoveAvatar}
                  className="cursor-pointer inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-outline-variant/30 text-xs font-medium text-on-surface-variant hover:text-error hover:border-error/40 transition-colors disabled:opacity-50"
                >
                  Remove
                </button>
              )}
            </>
          )}
        </div>
      </section>

      {avatarError && (
        <div
          data-testid="avatar-error"
          className="shrink-0 rounded-xl bg-error-container/20 border border-error/40 text-error text-xs px-4 py-3"
        >
          {avatarError}
        </div>
      )}

      {accountSuccess && mode === "view" && (
        <div
          data-testid="profile-account-saved"
          className="shrink-0 rounded-xl bg-secondary/15 border border-secondary/35 text-secondary text-xs px-4 py-3 flex items-center justify-between gap-2"
        >
          <span>{accountSuccess}</span>
          <button
            type="button"
            onClick={() => setAccountSuccess(null)}
            className="cursor-pointer text-secondary/80 hover:text-secondary text-[11px] font-semibold"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Main 2-Column Layout filling available viewport height */}
      <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch min-h-0">
        {/* Left Column: Account Information (Read-only vs Edit mode) */}
        <section
          data-testid="profile-account-card"
          className="lg:col-span-7 rounded-2xl bg-surface-container-low border border-outline-variant/30 p-5 sm:p-6 flex flex-col"
        >
          <div className="shrink-0 flex items-center justify-between border-b border-outline-variant/20 pb-3.5">
            <div>
              <h3 className="text-sm font-bold text-on-surface">
                Account Information
              </h3>
              <p className="text-xs text-on-surface-variant mt-0.5">
                {mode === "view"
                  ? "Your personal identity and regional preferences."
                  : "Update your personal details, timezone, or login email."}
              </p>
            </div>
            {mode === "edit" && (
              <span className="text-[10px] font-mono uppercase tracking-wider px-2.5 py-1 rounded-full bg-primary/15 text-primary border border-primary/30">
                Editing
              </span>
            )}
          </div>

          {mode === "view" ? (
            <div
              data-testid="profile-readonly-details"
              className="flex-1 flex flex-col justify-evenly gap-4 pt-3"
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <ReadOnlyField
                  label="Full Name"
                  value={profile.full_name}
                  testId="profile-readonly-full-name"
                />
                <ReadOnlyField
                  label="Target Role"
                  value={profile.target_role}
                  testId="profile-readonly-target-role"
                />
              </div>
              <ReadOnlyField
                label="Login Email"
                value={profile.email}
                testId="profile-readonly-email"
                mono
              />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <ReadOnlyField
                  label="Location"
                  value={profile.location}
                  testId="profile-readonly-location"
                />
                <ReadOnlyField
                  label="Timezone (IANA)"
                  value={profile.timezone}
                  testId="profile-readonly-timezone"
                  mono
                />
              </div>
            </div>
          ) : (
            <form
              onSubmit={handleAccountSubmit}
              data-testid="profile-account-form"
              className="flex-1 flex flex-col justify-between gap-4 pt-4"
            >
              <div className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div className="space-y-1">
                    <div className="flex items-center justify-between">
                      <label
                        htmlFor="profile-full-name"
                        className="text-[11px] font-medium text-on-surface-variant"
                      >
                        Full Name
                      </label>
                      <CharacterCounter
                        current={fullName.length}
                        max={100}
                        testId="profile-name-counter"
                      />
                    </div>
                    <input
                      id="profile-full-name"
                      data-testid="profile-full-name-input"
                      type="text"
                      maxLength={100}
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="e.g. Andrés Mendoza"
                      className="w-full px-3 py-2 rounded-xl bg-surface-container-lowest border border-outline-variant/40 text-sm text-on-surface placeholder:text-outline focus:outline-none focus:border-primary"
                    />
                  </div>

                  <div className="space-y-1">
                    <div className="flex items-center justify-between">
                      <label
                        htmlFor="profile-target-role"
                        className="text-[11px] font-medium text-on-surface-variant"
                      >
                        Target Role
                      </label>
                      <CharacterCounter
                        current={targetRole.length}
                        max={100}
                        testId="profile-role-counter"
                      />
                    </div>
                    <input
                      id="profile-target-role"
                      data-testid="profile-target-role-input"
                      type="text"
                      maxLength={100}
                      value={targetRole}
                      onChange={(e) => setTargetRole(e.target.value)}
                      placeholder="e.g. QA Automation Engineer"
                      className="w-full px-3 py-2 rounded-xl bg-surface-container-lowest border border-outline-variant/40 text-sm text-on-surface placeholder:text-outline focus:outline-none focus:border-primary"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label
                    htmlFor="profile-email"
                    className="text-[11px] font-medium text-on-surface-variant block"
                  >
                    Login Email
                  </label>
                  <input
                    id="profile-email"
                    data-testid="profile-email-input"
                    type="email"
                    maxLength={254}
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-surface-container-lowest border border-outline-variant/40 text-sm text-on-surface focus:outline-none focus:border-primary"
                  />
                </div>

                {isEmailChanged && (
                  <div
                    data-testid="profile-password-guard"
                    className="rounded-xl bg-surface-container-lowest border border-primary/35 p-3.5 space-y-2"
                  >
                    <label
                      htmlFor="profile-current-password"
                      className="text-xs font-semibold text-primary block"
                    >
                      Current Password Required
                    </label>
                    <p className="text-[11px] text-on-surface-variant">
                      For your security, verify your current password before
                      changing your login email.
                    </p>
                    <input
                      id="profile-current-password"
                      data-testid="profile-current-password-input"
                      type="password"
                      value={currentPassword}
                      onChange={(e) => setCurrentPassword(e.target.value)}
                      placeholder="Enter current password"
                      className="w-full px-3 py-2 rounded-xl bg-surface-container-low border border-outline-variant/40 text-sm text-on-surface focus:outline-none focus:border-primary"
                    />
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div className="space-y-1">
                    <div className="flex items-center justify-between">
                      <label
                        htmlFor="profile-location"
                        className="text-[11px] font-medium text-on-surface-variant"
                      >
                        Location
                      </label>
                      <CharacterCounter
                        current={location.length}
                        max={100}
                        testId="profile-location-counter"
                      />
                    </div>
                    <input
                      id="profile-location"
                      data-testid="profile-location-input"
                      type="text"
                      maxLength={100}
                      value={location}
                      onChange={(e) => setLocation(e.target.value)}
                      placeholder="e.g. Bogotá, Colombia"
                      className="w-full px-3 py-2 rounded-xl bg-surface-container-lowest border border-outline-variant/40 text-sm text-on-surface placeholder:text-outline focus:outline-none focus:border-primary"
                    />
                  </div>

                  <div className="space-y-1">
                    <div className="flex items-center justify-between">
                      <label
                        htmlFor="profile-timezone"
                        className="text-[11px] font-medium text-on-surface-variant"
                      >
                        Timezone (IANA)
                      </label>
                      <button
                        type="button"
                        data-testid="detect-timezone-btn"
                        onClick={handleDetectTimezone}
                        className="cursor-pointer text-[11px] font-medium text-primary hover:underline"
                      >
                        Detect automatically
                      </button>
                    </div>
                    <input
                      id="profile-timezone"
                      data-testid="profile-timezone-input"
                      list="common-timezones"
                      type="text"
                      maxLength={64}
                      value={timezone}
                      onChange={(e) => setTimezone(e.target.value)}
                      placeholder="America/Bogota"
                      className="w-full px-3 py-2 rounded-xl bg-surface-container-lowest border border-outline-variant/40 text-sm font-mono text-on-surface placeholder:text-outline focus:outline-none focus:border-primary"
                    />
                    <datalist id="common-timezones">
                      {COMMON_TIMEZONES.map((tz) => (
                        <option key={tz} value={tz} />
                      ))}
                    </datalist>
                  </div>
                </div>

                {accountError && (
                  <div
                    data-testid="profile-account-error"
                    className="rounded-xl bg-error-container/20 border border-error/40 text-error text-xs px-3.5 py-2.5"
                  >
                    {accountError}
                  </div>
                )}
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-outline-variant/20 mt-auto">
                <button
                  type="button"
                  data-testid="cancel-edit-profile-btn"
                  disabled={isSavingAccount}
                  onClick={handleCancelEditMode}
                  className="cursor-pointer px-4 py-2 rounded-xl border border-outline-variant/40 bg-surface-container-high/60 text-on-surface-variant hover:text-on-surface hover:bg-surface-container text-xs font-semibold active:scale-95 transition-all duration-150 disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  data-testid="save-profile-btn"
                  disabled={isSavingAccount}
                  className="cursor-pointer px-4 py-2 rounded-xl bg-primary text-on-primary text-xs font-semibold shadow-[0_0_12px_rgba(129,140,248,0.25)] hover:bg-[#e0e0ff] active:scale-95 transition-all duration-150 disabled:opacity-50"
                >
                  {isSavingAccount ? "Saving..." : "Save Changes"}
                </button>
              </div>
            </form>
          )}
        </section>

        {/* Right Column: Always-accessible Notification Settings (Option A) */}
        <section
          data-testid="profile-notifications-card"
          className="lg:col-span-5 rounded-2xl bg-surface-container-low border border-outline-variant/30 p-5 sm:p-6 flex flex-col"
        >
          <div className="shrink-0 border-b border-outline-variant/20 pb-3.5">
            <h3 className="text-sm font-bold text-on-surface">
              Notification Settings
            </h3>
            <p className="text-xs text-on-surface-variant mt-0.5">
              Choose which email updates and reminders you want enabled.
            </p>
          </div>

          <div className="flex-1 flex flex-col justify-evenly divide-y divide-outline-variant/20 pt-2">
            <NotificationToggleRow
              id="toggle-email-notifications"
              testId="toggle-email-notifications"
              label="Email notifications"
              description="Master switch for outbound emails to your account."
              checked={profile.email_notifications_enabled}
              disabled={savingToggleKey === "email_notifications_enabled"}
              onToggle={() =>
                handleTogglePreference(
                  "email_notifications_enabled",
                  !profile.email_notifications_enabled,
                )
              }
            />
            <NotificationToggleRow
              id="toggle-streak-reminders"
              testId="toggle-streak-reminders"
              label="Daily streak reminders"
              description="Get nudged if you have not logged a job application today."
              checked={profile.streak_reminders_enabled}
              disabled={savingToggleKey === "streak_reminders_enabled"}
              onToggle={() =>
                handleTogglePreference(
                  "streak_reminders_enabled",
                  !profile.streak_reminders_enabled,
                )
              }
            />
            <NotificationToggleRow
              id="toggle-calendar-reminders"
              testId="toggle-calendar-reminders"
              label="Interview & deadline reminders"
              description="Receive alerts ahead of upcoming interviews and deadlines."
              checked={profile.calendar_reminders_enabled}
              disabled={savingToggleKey === "calendar_reminders_enabled"}
              onToggle={() =>
                handleTogglePreference(
                  "calendar_reminders_enabled",
                  !profile.calendar_reminders_enabled,
                )
              }
            />
          </div>

          {toggleError && (
            <div
              data-testid="profile-toggle-error"
              className="shrink-0 mt-3 rounded-xl bg-error-container/20 border border-error/40 text-error text-xs px-3.5 py-2.5"
            >
              {toggleError}
            </div>
          )}
        </section>
      </div>

      {/* Subtle account deletion action reserved at bottom */}
      <div className="shrink-0 flex justify-end">
        <button
          type="button"
          data-testid="open-delete-account-modal-btn"
          onClick={() => {
            setDeleteError(null);
            setIsDeleteModalOpen(true);
          }}
          className="cursor-pointer inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-error/35 text-error/90 hover:bg-error/15 hover:text-error hover:border-error/60 text-xs font-medium transition-colors"
        >
          <span
            className="material-symbols-outlined text-[16px]"
            aria-hidden="true"
          >
            delete_forever
          </span>
          Delete Account
        </button>
      </div>

      {isDeleteModalOpen && (
        <ConfirmDeleteAccountModal
          userEmail={profile.email}
          isDeleting={isDeletingAccount}
          error={deleteError}
          onCancel={() => setIsDeleteModalOpen(false)}
          onConfirm={handleConfirmDeleteAccount}
        />
      )}
    </div>
  );
}
