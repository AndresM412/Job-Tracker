import { useRef, useState } from "react";
import { type UserProfile, type UserProfilePatchPayload } from "../../types/user";
import { resizeAvatarFile } from "../../utils/imageUtils";
import { CharacterCounter } from "../ui/CharacterCounter";
import luxExcelChaosImg from "../../assets/lux/lux-excel-chaos-16x9.png";
import luxExcelChaosVideo from "../../assets/lux/lux-excel-chaos.mp4";
import luxBriefBulbHappyImg from "../../assets/lux/lux-briefbulb-happy-16x9.png";
import luxBriefBulbHappyVideo from "../../assets/lux/lux-briefbulb-happy.mp4";

interface WelcomeViewProps {
  profile: UserProfile;
  onComplete: (payload: UserProfilePatchPayload) => Promise<UserProfile>;
  onLogout: () => void;
}

const ROLE_SUGGESTIONS = [
  "QA Automation Engineer",
  "Full Stack Developer",
  "Frontend Engineer",
  "Backend Engineer",
  "SDET",
];

function detectBrowserTimezone(fallback: string): string {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || fallback || "UTC";
  } catch {
    return fallback || "UTC";
  }
}

interface LuxSceneStageProps {
  imageSrc: string;
  videoSrc?: string;
  mediaScaleClass?: string;
  imageAlt: string;
  badgeText: string;
  badgeTone: "amber" | "mint";
  footerLeft: string;
  footerRight: string;
}

/**
 * Escenario visual de Lux para los slides 1 y 2 con integración sobre #131315,
 * soporte opcional de video en loop (<video> con poster estático y prefers-reduced-motion),
 * escala normalizada entre slides y difuminado radial para fundir el fondo sin cortes.
 */
function LuxSceneStage({
  imageSrc,
  videoSrc,
  mediaScaleClass = "scale-100",
  imageAlt,
  badgeText,
  badgeTone,
  footerLeft,
  footerRight,
}: LuxSceneStageProps) {
  const isMint = badgeTone === "mint";

  return (
    <div className="relative rounded-2xl bg-[#131315] border border-outline-variant/40 p-4 sm:p-5 overflow-hidden shadow-2xl shadow-black/40">
      <style>{`
        @keyframes luxChaosHover {
          0%, 100% {
            transform: translateY(0px) rotate(0deg);
          }
          25% {
            transform: translateY(-2px) rotate(-0.35deg);
          }
          50% {
            transform: translateY(1px) rotate(0.35deg);
          }
          75% {
            transform: translateY(-1.5px) rotate(-0.2deg);
          }
        }
        @keyframes luxCalmFloat {
          0%, 100% {
            transform: translateY(0px);
          }
          50% {
            transform: translateY(-5px);
          }
        }
        @keyframes luxAuraPulse {
          0%, 100% {
            opacity: 0.45;
            transform: scale(0.96);
          }
          50% {
            opacity: 0.9;
            transform: scale(1.05);
          }
        }
        @keyframes luxChipDrift {
          0%, 100% {
            opacity: 0.65;
            transform: translateY(0px);
          }
          50% {
            opacity: 1;
            transform: translateY(-6px);
          }
        }
        .lux-chaos-motion {
          animation: luxChaosHover 4.2s ease-in-out infinite;
          will-change: transform;
        }
        .lux-calm-motion {
          animation: luxCalmFloat 5.5s ease-in-out infinite;
          will-change: transform;
        }
        .lux-aura-motion {
          animation: luxAuraPulse 4s ease-in-out infinite;
        }
        .lux-chip-1 {
          animation: luxChipDrift 3.4s ease-in-out infinite;
        }
        .lux-chip-2 {
          animation: luxChipDrift 4.1s ease-in-out 0.7s infinite;
        }
        @media (prefers-reduced-motion: reduce) {
          .lux-chaos-motion,
          .lux-calm-motion,
          .lux-aura-motion,
          .lux-chip-1,
          .lux-chip-2 {
            animation: none !important;
            transform: none !important;
          }
        }
      `}</style>

      {/* Top Status Strip */}
      <div className="relative z-10 flex items-center justify-between pb-3 mb-3 border-b border-outline-variant/25">
        <div className="flex items-center gap-2">
          <span
            className={`w-2 h-2 rounded-full ${
              isMint ? "bg-secondary animate-pulse" : "bg-tertiary animate-pulse"
            }`}
          />
          <span className="font-mono text-[11px] tracking-wider uppercase text-outline">
            {badgeText}
          </span>
        </div>
        <span
          className={`font-mono text-[10px] uppercase tracking-wider px-2 py-0.5 rounded border ${
            isMint
              ? "bg-secondary/10 text-secondary border-secondary/30"
              : "bg-tertiary/10 text-tertiary border-tertiary/30"
          }`}
        >
          LUX
        </span>
      </div>

      {/* Seamless Artwork Stage with Normalized Scale & Radial Edge Blend */}
      <div className="relative aspect-video w-full flex items-center justify-center rounded-xl bg-[#131315] overflow-hidden">
        <div
          className={`relative z-10 w-full h-full flex items-center justify-center ${mediaScaleClass}`}
          style={{
            WebkitMaskImage:
              "radial-gradient(ellipse 94% 92% at 50% 50%, #000 74%, transparent 100%)",
            maskImage:
              "radial-gradient(ellipse 94% 92% at 50% 50%, #000 74%, transparent 100%)",
          }}
        >
          {videoSrc ? (
            <>
              <video
                src={videoSrc}
                poster={imageSrc}
                aria-label={imageAlt}
                autoPlay
                loop
                muted
                playsInline
                className="w-full h-full object-contain select-none motion-reduce:hidden"
              />
              <img
                src={imageSrc}
                alt={imageAlt}
                className="w-full h-full object-contain select-none hidden motion-reduce:block"
              />
            </>
          ) : (
            <img
              src={imageSrc}
              alt={imageAlt}
              className={`${
                isMint ? "lux-calm-motion" : "lux-chaos-motion"
              } w-full h-full object-contain select-none`}
            />
          )}
        </div>

        {/* Animated clutter tags for Slide 1 when static image is shown */}
        {!isMint && !videoSrc && (
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-20">
            <span className="lux-chip-1 absolute top-5 right-6 font-mono text-[10px] px-2 py-0.5 rounded bg-error-container/60 text-error border border-error/40">
              #REF!
            </span>
            <span className="lux-chip-2 absolute top-12 left-5 font-mono text-[10px] px-2 py-0.5 rounded bg-tertiary/15 text-tertiary border border-tertiary/35">
              12 tabs open
            </span>
          </div>
        )}

        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-20 rounded-xl shadow-[inset_0_0_32px_rgba(19,19,21,0.88)]"
        />
      </div>

      {/* Bottom Caption */}
      <div className="relative z-10 mt-3 pt-3 border-t border-outline-variant/20 flex items-center justify-between gap-4">
        <span className="font-mono text-[11px] text-outline">{footerLeft}</span>
        <span className="font-mono text-[11px] text-outline">{footerRight}</span>
      </div>
    </div>
  );
}

interface WorkspacePreviewCardProps {
  email: string;
  fullName: string;
  targetRole: string;
  location: string;
  timezone: string;
  avatarUrl: string | null;
  previewInitial: string;
  emailNotifications: boolean;
}

/**
 * Vista previa en vivo del perfil configurado para Slide 3.
 */
function WorkspacePreviewCard({
  email,
  fullName,
  targetRole,
  location,
  timezone,
  avatarUrl,
  previewInitial,
  emailNotifications,
}: WorkspacePreviewCardProps) {
  return (
    <div className="relative rounded-2xl bg-surface-container-lowest border border-outline-variant/40 p-5 sm:p-7 overflow-hidden">
      <div className="flex items-center justify-between pb-4 mb-5 border-b border-outline-variant/25">
        <div className="flex items-center gap-2.5">
          <span className="w-2 h-2 rounded-full bg-secondary" />
          <span className="font-mono text-[11px] tracking-wider uppercase text-outline">
            Workspace Preview
          </span>
        </div>
        <span className="font-mono text-[11px] text-secondary tabular-nums">
          READY TO LAUNCH
        </span>
      </div>

      <div className="rounded-xl bg-surface-container-low border border-outline-variant/50 p-5 space-y-4">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-3.5 min-w-0">
            <div className="w-14 h-14 rounded-2xl bg-primary-container/20 border border-primary-container/40 flex items-center justify-center text-primary-container font-bold text-xl overflow-hidden shrink-0">
              {avatarUrl ? (
                <img
                  src={avatarUrl}
                  alt="Avatar preview"
                  data-testid="welcome-avatar-img"
                  className="w-full h-full object-cover"
                />
              ) : (
                <span data-testid="welcome-avatar-initial">{previewInitial}</span>
              )}
            </div>
            <div className="min-w-0">
              <span className="font-mono text-[10px] uppercase tracking-wider text-outline block">
                Active Profile
              </span>
              <h2 className="text-lg font-semibold text-on-surface tracking-tight truncate">
                {fullName.trim() || email}
              </h2>
              <p className="text-xs text-primary font-medium truncate">
                {targetRole.trim() || "Target Role not set yet"}
              </p>
            </div>
          </div>

          <span
            className={`font-mono text-[10px] uppercase tracking-wider px-2.5 py-1 rounded border shrink-0 ${
              emailNotifications
                ? "bg-secondary/15 text-secondary border-secondary/30"
                : "bg-surface-container text-outline border-outline-variant/40"
            }`}
          >
            {emailNotifications ? "Alerts On" : "Alerts Off"}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-4 border-t border-outline-variant/25">
          <div>
            <span className="font-mono text-[10px] uppercase tracking-wider text-outline block">
              Location
            </span>
            <p className="text-xs text-on-surface mt-0.5 truncate">
              {location.trim() || "Anywhere / Remote"}
            </p>
          </div>
          <div>
            <span className="font-mono text-[10px] uppercase tracking-wider text-outline block">
              Timezone
            </span>
            <p className="text-xs font-mono text-on-surface mt-0.5 truncate">
              {timezone.trim() || "UTC"}
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-3 mt-4">
        <div className="rounded-xl bg-surface/70 border border-outline-variant/30 p-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-tertiary shrink-0" />
            <span className="font-mono text-[10px] uppercase tracking-wider text-on-surface-variant">
              Applied
            </span>
          </div>
          <span className="font-mono text-xs text-outline tabular-nums">00</span>
        </div>
        <div className="rounded-xl bg-surface/70 border border-outline-variant/30 p-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-primary-container shrink-0" />
            <span className="font-mono text-[10px] uppercase tracking-wider text-on-surface-variant">
              Interview
            </span>
          </div>
          <span className="font-mono text-xs text-outline tabular-nums">00</span>
        </div>
        <div className="rounded-xl bg-surface/70 border border-outline-variant/30 p-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-secondary shrink-0" />
            <span className="font-mono text-[10px] uppercase tracking-wider text-on-surface-variant">
              Offer
            </span>
          </div>
          <span className="font-mono text-xs text-outline tabular-nums">00</span>
        </div>
      </div>

      <div className="mt-5 pt-4 border-t border-outline-variant/20 flex items-center justify-between gap-4">
        <span className="font-mono text-[11px] text-outline">WORKSPACE: INITIALIZED</span>
        <span className="font-mono text-[11px] text-outline">EDITABLE IN PROFILE</span>
      </div>
    </div>
  );
}

export function WelcomeView({ profile, onComplete, onLogout }: WelcomeViewProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [slide, setSlide] = useState<1 | 2 | 3>(1);
  const [slideDirection, setSlideDirection] = useState<"forward" | "backward">("forward");
  const [fullName, setFullName] = useState(profile.full_name ?? "");
  const [targetRole, setTargetRole] = useState(profile.target_role ?? "");
  const [location, setLocation] = useState(profile.location ?? "");
  const [timezone, setTimezone] = useState(() =>
    detectBrowserTimezone(profile.timezone),
  );
  const [avatarUrl, setAvatarUrl] = useState<string | null>(profile.avatar_url);
  const [emailNotifications, setEmailNotifications] = useState(
    profile.email_notifications_enabled,
  );

  const [isProcessingAvatar, setIsProcessingAvatar] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const previewInitial = (
    fullName.trim()?.[0] ||
    profile.email?.[0] ||
    "U"
  ).toUpperCase();

  const handleAvatarSelected = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    setError(null);
    setIsProcessingAvatar(true);
    try {
      const resized = await resizeAvatarFile(file);
      setAvatarUrl(resized);
    } catch (err: any) {
      setError(err?.message || "Could not process selected image.");
    } finally {
      setIsProcessingAvatar(false);
    }
  };

  const handleSkip = async () => {
    setError(null);
    setIsSubmitting(true);
    try {
      await onComplete({ onboarding_completed: true });
    } catch (err: any) {
      setError(err?.message || "Could not finish setup. Please try again.");
      setIsSubmitting(false);
    }
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError(null);
    setIsSubmitting(true);

    const payload: UserProfilePatchPayload = {
      onboarding_completed: true,
      email_notifications_enabled: emailNotifications,
    };

    const trimmedName = fullName.trim();
    const trimmedRole = targetRole.trim();
    const trimmedLocation = location.trim();
    const trimmedTimezone = timezone.trim();

    if (trimmedName) payload.full_name = trimmedName;
    if (trimmedRole) payload.target_role = trimmedRole;
    if (trimmedLocation) payload.location = trimmedLocation;
    if (trimmedTimezone) payload.timezone = trimmedTimezone;
    if (avatarUrl) payload.avatar_url = avatarUrl;

    try {
      await onComplete(payload);
    } catch (err: any) {
      setError(err?.message || "Failed to save your welcome details.");
      setIsSubmitting(false);
    }
  };

  return (
    <div
      data-testid="welcome-view"
      className="min-h-screen w-full bg-surface text-on-surface font-sans antialiased flex flex-col justify-between"
    >
      {/* Top Bar */}
      <header className="w-full max-w-7xl mx-auto px-6 sm:px-10 pt-6 pb-4 flex items-center justify-between gap-4">
        <div className="inline-flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-surface-container-low border border-outline-variant/50 flex items-center justify-center text-xs font-bold tracking-tight text-primary">
            BB
          </div>
          <span className="text-[15px] font-semibold tracking-tight text-on-surface">
            BriefBulb
          </span>
        </div>

        {/* 3-Step Progress Indicator */}
        <div
          className="flex items-center gap-3"
          aria-label={`Onboarding progress: Step ${slide} of 3`}
        >
          <div className="flex items-center gap-1.5">
            {[1, 2, 3].map((step) => (
              <span
                key={step}
                className={`w-6 h-1 rounded-full transition-colors ${
                  slide >= step ? "bg-primary" : "bg-outline-variant/40"
                }`}
              />
            ))}
          </div>
          <span className="font-mono text-[11px] tracking-wider text-outline uppercase hidden sm:inline">
            0{slide} / 03
          </span>
        </div>

        <div className="flex items-center gap-4">
          <button
            type="button"
            data-testid="welcome-skip-btn"
            disabled={isSubmitting}
            onClick={handleSkip}
            className="cursor-pointer text-xs sm:text-sm font-medium text-outline hover:text-on-surface transition-colors disabled:opacity-50"
          >
            Skip setup
          </button>
          <button
            type="button"
            onClick={onLogout}
            className="cursor-pointer text-xs text-outline/75 hover:text-error transition-colors"
            aria-label="Log Out"
          >
            Log out
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="w-full max-w-7xl mx-auto px-6 sm:px-10 py-6 lg:py-8 flex-1 flex items-center overflow-hidden">
        <style>{`
          @keyframes welcomeSlideForward {
            from {
              opacity: 0;
              transform: translateX(22px);
            }
            to {
              opacity: 1;
              transform: translateX(0);
            }
          }
          @keyframes welcomeSlideBackward {
            from {
              opacity: 0;
              transform: translateX(-22px);
            }
            to {
              opacity: 1;
              transform: translateX(0);
            }
          }
          .welcome-enter-forward {
            animation: welcomeSlideForward 280ms cubic-bezier(0.22, 1, 0.36, 1) forwards;
          }
          .welcome-enter-backward {
            animation: welcomeSlideBackward 280ms cubic-bezier(0.22, 1, 0.36, 1) forwards;
          }
          @media (prefers-reduced-motion: reduce) {
            .welcome-enter-forward,
            .welcome-enter-backward {
              animation: none !important;
              transform: none !important;
              opacity: 1 !important;
            }
          }
        `}</style>

        {slide === 1 && (
          <div
            key="slide-1"
            data-testid="welcome-slide-1"
            className={`w-full grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center ${
              slideDirection === "forward" ? "welcome-enter-forward" : "welcome-enter-backward"
            }`}
          >
            {/* Left Column: Welcome & The Problem */}
            <section className="lg:col-span-5 flex flex-col gap-6">
              <div className="flex flex-col gap-3.5">
                <span className="font-mono text-xs tracking-widest uppercase text-outline">
                  Welcome · Meet Lux
                </span>
                <h1 className="text-3xl sm:text-[42px] font-bold tracking-tight leading-[1.12] text-on-surface">
                  Welcome to BriefBulb!
                </h1>
                <p className="text-sm sm:text-base text-on-surface-variant leading-relaxed max-w-md">
                  It&apos;s a pleasure to be your career management space. Leave behind
                  tangled spreadsheets, lost job links, and forgotten interview follow-ups.
                </p>
              </div>

              <ul className="flex flex-col gap-4 pt-1">
                <li className="flex items-start gap-3.5">
                  <span className="material-symbols-outlined text-[20px] text-tertiary mt-0.5 shrink-0" aria-hidden="true">
                    table_rows
                  </span>
                  <div className="flex flex-col gap-0.5">
                    <span className="text-sm font-medium text-on-surface">
                      Beyond messy spreadsheets
                    </span>
                    <span className="text-xs sm:text-sm text-outline">
                      Stop digging through red cells and sticky notes just to remember where you applied.
                    </span>
                  </div>
                </li>
                <li className="flex items-start gap-3.5">
                  <span className="material-symbols-outlined text-[20px] text-primary mt-0.5 shrink-0" aria-hidden="true">
                    link
                  </span>
                  <div className="flex flex-col gap-0.5">
                    <span className="text-sm font-medium text-on-surface">
                      Every detail in one place
                    </span>
                    <span className="text-xs sm:text-sm text-outline">
                      Keep job URLs, salary ranges, interview notes, and office locations attached per role.
                    </span>
                  </div>
                </li>
                <li className="flex items-start gap-3.5">
                  <span className="material-symbols-outlined text-[20px] text-secondary mt-0.5 shrink-0" aria-hidden="true">
                    lightbulb
                  </span>
                  <div className="flex flex-col gap-0.5">
                    <span className="text-sm font-medium text-on-surface">
                      Clarity with Lux by your side
                    </span>
                    <span className="text-xs sm:text-sm text-outline">
                      Meet Lux—our briefcase mascot—who knows firsthand how stressful messy tracking feels.
                    </span>
                  </div>
                </li>
              </ul>

              {error && (
                <div
                  data-testid="welcome-view-error"
                  className="rounded-xl bg-error-container/20 border border-error/40 text-error text-xs px-3.5 py-2.5"
                >
                  {error}
                </div>
              )}

              <div className="flex items-center gap-4 pt-2">
                <button
                  type="button"
                  data-testid="welcome-next-btn"
                  disabled={isSubmitting}
                  onClick={() => {
                    setError(null);
                    setSlideDirection("forward");
                    setSlide(2);
                  }}
                  className="cursor-pointer inline-flex items-center justify-center gap-2.5 px-6 py-3 rounded-xl bg-primary text-on-primary text-sm font-semibold shadow-[0_0_16px_rgba(129,140,248,0.28)] hover:bg-[#e0e0ff] active:scale-95 transition-all duration-150 disabled:opacity-50"
                >
                  <span>Next</span>
                  <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                    arrow_forward
                  </span>
                </button>
                <button
                  type="button"
                  disabled={isSubmitting}
                  onClick={handleSkip}
                  className="cursor-pointer px-3 py-2.5 text-sm font-medium text-outline hover:text-on-surface transition-colors disabled:opacity-50"
                >
                  Skip for now
                </button>
              </div>
            </section>

            {/* Right Column: Lux Stressed at Messy Excel */}
            <section className="lg:col-span-7">
              <LuxSceneStage
                imageSrc={luxExcelChaosImg}
                videoSrc={luxExcelChaosVideo}
                imageAlt="Lux, the BriefBulb briefcase mascot, looking stressed at a messy spreadsheet on a computer monitor"
                badgeText="Before BriefBulb · Spreadsheet Chaos"
                badgeTone="amber"
                footerLeft="SCENE 01: TANGLED SHEETS"
                footerRight="WHY BRIEFBULB EXISTS"
              />
            </section>
          </div>
        )}

        {slide === 2 && (
          <div
            key="slide-2"
            data-testid="welcome-slide-2"
            className={`w-full grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center ${
              slideDirection === "forward" ? "welcome-enter-forward" : "welcome-enter-backward"
            }`}
          >
            {/* Left Column: How BriefBulb Solves It */}
            <section className="lg:col-span-5 flex flex-col gap-6">
              <div className="flex flex-col gap-3.5">
                <span className="font-mono text-xs tracking-widest uppercase text-secondary">
                  Calm Command Center
                </span>
                <h1 className="text-3xl sm:text-[40px] font-bold tracking-tight leading-[1.14] text-on-surface">
                  A happier way to run your job search
                </h1>
                <p className="text-sm sm:text-base text-on-surface-variant leading-relaxed max-w-md">
                  With BriefBulb, every opportunity lives inside a clean, visual workflow—so
                  you always know what stage you&apos;re in and what comes next.
                </p>
              </div>

              <ul className="flex flex-col gap-4 pt-1">
                <li className="flex items-start gap-3.5">
                  <span className="material-symbols-outlined text-[20px] text-primary mt-0.5 shrink-0" aria-hidden="true">
                    view_kanban
                  </span>
                  <div className="flex flex-col gap-0.5">
                    <span className="text-sm font-medium text-on-surface">
                      Automatic stage timelines
                    </span>
                    <span className="text-xs sm:text-sm text-outline">
                      Track progress from Applied to Interview and Offer with a clean milestone log.
                    </span>
                  </div>
                </li>
                <li className="flex items-start gap-3.5">
                  <span className="material-symbols-outlined text-[20px] text-secondary mt-0.5 shrink-0" aria-hidden="true">
                    edit_note
                  </span>
                  <div className="flex flex-col gap-0.5">
                    <span className="text-sm font-medium text-on-surface">
                      Modular interview notes
                    </span>
                    <span className="text-xs sm:text-sm text-outline">
                      Capture feedback, recruiter questions, and links right inside each application.
                    </span>
                  </div>
                </li>
                <li className="flex items-start gap-3.5">
                  <span className="material-symbols-outlined text-[20px] text-tertiary mt-0.5 shrink-0" aria-hidden="true">
                    notifications_active
                  </span>
                  <div className="flex flex-col gap-0.5">
                    <span className="text-sm font-medium text-on-surface">
                      Consistent momentum
                    </span>
                    <span className="text-xs sm:text-sm text-outline">
                      Stay on top of upcoming deadlines and habits tailored to your local timezone.
                    </span>
                  </div>
                </li>
              </ul>

              {error && (
                <div
                  data-testid="welcome-view-error"
                  className="rounded-xl bg-error-container/20 border border-error/40 text-error text-xs px-3.5 py-2.5"
                >
                  {error}
                </div>
              )}

              <div className="flex items-center gap-4 pt-2">
                <button
                  type="button"
                  data-testid="welcome-next-btn"
                  disabled={isSubmitting}
                  onClick={() => {
                    setError(null);
                    setSlideDirection("forward");
                    setSlide(3);
                  }}
                  className="cursor-pointer inline-flex items-center justify-center gap-2.5 px-6 py-3 rounded-xl bg-primary text-on-primary text-sm font-semibold shadow-[0_0_16px_rgba(129,140,248,0.28)] hover:bg-[#e0e0ff] active:scale-95 transition-all duration-150 disabled:opacity-50"
                >
                  <span>Next</span>
                  <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                    arrow_forward
                  </span>
                </button>
                <button
                  type="button"
                  data-testid="welcome-back-btn"
                  disabled={isSubmitting}
                  onClick={() => {
                    setError(null);
                    setSlideDirection("backward");
                    setSlide(1);
                  }}
                  className="cursor-pointer inline-flex items-center gap-1.5 px-3 py-2.5 text-sm font-medium text-outline hover:text-on-surface transition-colors disabled:opacity-50"
                >
                  <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                    arrow_back
                  </span>
                  <span>Back</span>
                </button>
              </div>
            </section>

            {/* Right Column: Lux Happy Using BriefBulb */}
            <section className="lg:col-span-7">
              <LuxSceneStage
                imageSrc={luxBriefBulbHappyImg}
                videoSrc={luxBriefBulbHappyVideo}
                imageAlt="Lux smiling happily with a thumbs-up next to an organized BriefBulb dashboard"
                badgeText="With BriefBulb · Calm Control"
                badgeTone="mint"
                footerLeft="SCENE 02: ORGANIZED PIPELINE"
                footerRight="APPLIED → INTERVIEW → OFFER"
              />
            </section>
          </div>
        )}

        {slide === 3 && (
          <div
            key="slide-3"
            data-testid="welcome-slide-3"
            className={`w-full grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center ${
              slideDirection === "forward" ? "welcome-enter-forward" : "welcome-enter-backward"
            }`}
          >
            {/* Left Column: Profile Setup Form */}
            <section className="lg:col-span-5 flex flex-col gap-5">
              <div className="flex flex-col gap-2">
                <span className="font-mono text-xs tracking-widest uppercase text-outline">
                  Profile Setup
                </span>
                <h1 className="text-3xl sm:text-[38px] font-bold tracking-tight leading-tight text-on-surface">
                  Let&apos;s tailor your profile
                </h1>
                <p className="text-sm text-on-surface-variant leading-relaxed">
                  Before you enter your workspace, we&apos;d like to make a few quick profile
                  adjustments—all fields are optional and can be edited anytime.
                </p>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div className="space-y-1">
                    <div className="flex items-center justify-between">
                      <label htmlFor="welcome-full-name" className="text-xs font-medium text-on-surface-variant">
                        Your Name <span className="text-outline">(optional)</span>
                      </label>
                      <CharacterCounter current={fullName.length} max={35} />
                    </div>
                    <input
                      id="welcome-full-name"
                      data-testid="welcome-full-name-input"
                      type="text"
                      maxLength={35}
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="e.g. Andrés Mendoza"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-surface-container-lowest border border-outline-variant/50 text-sm text-on-surface placeholder:text-outline focus:outline-none focus:border-primary"
                    />
                  </div>

                  <div className="space-y-1">
                    <div className="flex items-center justify-between">
                      <label htmlFor="welcome-target-role" className="text-xs font-medium text-on-surface-variant">
                        Target Role <span className="text-outline">(optional)</span>
                      </label>
                      <CharacterCounter current={targetRole.length} max={50} />
                    </div>
                    <input
                      id="welcome-target-role"
                      data-testid="welcome-target-role-input"
                      type="text"
                      maxLength={50}
                      value={targetRole}
                      onChange={(e) => setTargetRole(e.target.value)}
                      placeholder="e.g. QA Automation"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-surface-container-lowest border border-outline-variant/50 text-sm text-on-surface placeholder:text-outline focus:outline-none focus:border-primary"
                    />
                  </div>
                </div>

                {/* Role Suggestion Chips */}
                <div className="flex flex-wrap gap-1.5">
                  {ROLE_SUGGESTIONS.map((role) => (
                    <button
                      key={role}
                      type="button"
                      onClick={() => setTargetRole(role)}
                      className={`cursor-pointer px-2.5 py-1 rounded-lg text-[11px] border transition-colors ${
                        targetRole === role
                          ? "bg-primary/15 border-primary/50 text-primary font-medium"
                          : "bg-surface-container-low border-outline-variant/35 text-on-surface-variant hover:text-on-surface"
                      }`}
                    >
                      {role}
                    </button>
                  ))}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div className="space-y-1">
                    <label htmlFor="welcome-location" className="text-xs font-medium text-on-surface-variant block">
                      Location <span className="text-outline">(optional)</span>
                    </label>
                    <input
                      id="welcome-location"
                      data-testid="welcome-location-input"
                      type="text"
                      maxLength={100}
                      value={location}
                      onChange={(e) => setLocation(e.target.value)}
                      placeholder="e.g. Medellín, Colombia"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-surface-container-lowest border border-outline-variant/50 text-sm text-on-surface placeholder:text-outline focus:outline-none focus:border-primary"
                    />
                  </div>

                  <div className="space-y-1">
                    <label htmlFor="welcome-timezone" className="text-xs font-medium text-on-surface-variant block">
                      Timezone (auto-detected)
                    </label>
                    <input
                      id="welcome-timezone"
                      data-testid="welcome-timezone-input"
                      type="text"
                      maxLength={64}
                      value={timezone}
                      onChange={(e) => setTimezone(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-surface-container-lowest border border-outline-variant/50 text-sm font-mono text-on-surface focus:outline-none focus:border-primary"
                    />
                  </div>
                </div>

                {/* Avatar Upload + Email Reminders Row */}
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-surface-container-lowest/75 border border-outline-variant/30 px-3.5 py-3">
                  <div className="flex items-center gap-3">
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/png,image/jpeg,image/webp"
                      data-testid="welcome-avatar-input"
                      className="hidden"
                      onChange={handleAvatarSelected}
                    />
                    <button
                      type="button"
                      data-testid="welcome-upload-avatar-btn"
                      disabled={isProcessingAvatar || isSubmitting}
                      onClick={() => fileInputRef.current?.click()}
                      className="cursor-pointer inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-surface-container-high border border-outline-variant/40 text-xs font-medium text-on-surface hover:bg-surface-variant transition-colors disabled:opacity-50"
                    >
                      <span className="material-symbols-outlined text-[15px]" aria-hidden="true">
                        photo_camera
                      </span>
                      {avatarUrl ? "Change photo" : "Add photo"}
                    </button>
                    {avatarUrl && (
                      <button
                        type="button"
                        onClick={() => setAvatarUrl(null)}
                        className="cursor-pointer text-[11px] text-outline hover:text-error transition-colors"
                      >
                        Remove
                      </button>
                    )}
                  </div>

                  <div className="flex items-center gap-2.5">
                    <label
                      htmlFor="welcome-email-notifications"
                      className="text-xs font-medium text-on-surface-variant cursor-pointer"
                    >
                      Email reminders
                    </label>
                    <button
                      id="welcome-email-notifications"
                      type="button"
                      role="switch"
                      aria-checked={emailNotifications}
                      data-testid="welcome-email-notifications-toggle"
                      disabled={isSubmitting}
                      onClick={() => setEmailNotifications((prev) => !prev)}
                      className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border transition-colors duration-150 ${
                        emailNotifications
                          ? "bg-primary border-primary"
                          : "bg-surface-container-highest border-outline-variant/50"
                      }`}
                    >
                      <span
                        className={`pointer-events-none inline-block h-4 w-4 rounded-full shadow-sm transform transition-transform duration-150 mt-[3px] ${
                          emailNotifications ? "translate-x-5 bg-surface" : "translate-x-1 bg-on-surface-variant"
                        }`}
                      />
                    </button>
                  </div>
                </div>

                {error && (
                  <div
                    data-testid="welcome-view-error"
                    className="rounded-xl bg-error-container/20 border border-error/40 text-error text-xs px-3.5 py-2.5"
                  >
                    {error}
                  </div>
                )}

                <div className="flex items-center gap-4 pt-2">
                  <button
                    type="submit"
                    data-testid="welcome-submit-btn"
                    disabled={isSubmitting}
                    className="cursor-pointer inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-primary text-on-primary text-sm font-semibold shadow-[0_0_16px_rgba(129,140,248,0.28)] hover:bg-[#e0e0ff] active:scale-95 transition-all duration-150 disabled:opacity-50"
                  >
                    <span>{isSubmitting ? "Saving..." : "Launch Workspace"}</span>
                    <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                      check
                    </span>
                  </button>
                  <button
                    type="button"
                    data-testid="welcome-back-btn"
                    disabled={isSubmitting}
                    onClick={() => {
                      setError(null);
                      setSlideDirection("backward");
                      setSlide(2);
                    }}
                    className="cursor-pointer inline-flex items-center gap-1.5 px-3 py-2.5 text-sm font-medium text-outline hover:text-on-surface transition-colors disabled:opacity-50"
                  >
                    <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                      arrow_back
                    </span>
                    <span>Back</span>
                  </button>
                </div>
              </form>
            </section>

            {/* Right Column: Live Profile Preview */}
            <section className="lg:col-span-7">
              <WorkspacePreviewCard
                email={profile.email}
                fullName={fullName}
                targetRole={targetRole}
                location={location}
                timezone={timezone}
                avatarUrl={avatarUrl}
                previewInitial={previewInitial}
                emailNotifications={emailNotifications}
              />
            </section>
          </div>
        )}
      </main>

      {/* Quiet Bottom Bar */}
      <footer className="w-full max-w-7xl mx-auto px-6 sm:px-10 pb-6 pt-2 flex items-center justify-between">
        <span className="font-mono text-[11px] text-outline">Slide {slide} of 3</span>
        <span className="font-mono text-[11px] text-outline hidden sm:inline">
          Signed in as {profile.email}
        </span>
      </footer>
    </div>
  );
}
