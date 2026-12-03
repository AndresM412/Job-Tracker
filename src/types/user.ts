export interface UserProfile {
  id: string;
  email: string;
  full_name: string | null;
  target_role: string | null;
  location: string | null;
  timezone: string;
  avatar_url: string | null;
  email_notifications_enabled: boolean;
  streak_reminders_enabled: boolean;
  calendar_reminders_enabled: boolean;
  onboarding_completed: boolean;
}

export interface UserProfilePatchPayload {
  full_name?: string | null;
  target_role?: string | null;
  location?: string | null;
  timezone?: string;
  email?: string;
  current_password?: string;
  avatar_url?: string | null;
  email_notifications_enabled?: boolean;
  streak_reminders_enabled?: boolean;
  calendar_reminders_enabled?: boolean;
  onboarding_completed?: boolean;
}
