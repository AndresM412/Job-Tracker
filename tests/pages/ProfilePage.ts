import { type Page, type Locator, expect } from '@playwright/test';

export class ProfilePage {
  readonly page: Page;

  readonly profileTab: Locator;
  readonly profileView: Locator;
  readonly editProfileButton: Locator;
  readonly cancelEditProfileButton: Locator;
  readonly accountForm: Locator;
  readonly readonlyDetails: Locator;
  readonly readonlyFullName: Locator;
  readonly readonlyTargetRole: Locator;
  readonly readonlyEmail: Locator;
  readonly readonlyLocation: Locator;
  readonly readonlyTimezone: Locator;

  readonly sidebarUserName: Locator;
  readonly sidebarAvatarImg: Locator;
  readonly sidebarAvatarInitial: Locator;

  readonly avatarPreview: Locator;
  readonly avatarImg: Locator;
  readonly avatarInitial: Locator;
  readonly avatarFileInput: Locator;
  readonly uploadAvatarButton: Locator;
  readonly removeAvatarButton: Locator;
  readonly avatarError: Locator;

  readonly fullNameInput: Locator;
  readonly targetRoleInput: Locator;
  readonly locationInput: Locator;
  readonly timezoneInput: Locator;
  readonly detectTimezoneButton: Locator;
  readonly emailInput: Locator;
  readonly passwordGuardBox: Locator;
  readonly currentPasswordInput: Locator;
  readonly saveProfileButton: Locator;
  readonly accountError: Locator;
  readonly accountSavedNotice: Locator;

  readonly emailNotificationsToggle: Locator;
  readonly streakRemindersToggle: Locator;
  readonly calendarRemindersToggle: Locator;

  readonly openDeleteAccountModalButton: Locator;
  readonly deleteAccountModal: Locator;
  readonly deleteAccountConfirmInput: Locator;
  readonly confirmDeleteAccountButton: Locator;
  readonly cancelDeleteAccountButton: Locator;

  constructor(page: Page) {
    this.page = page;

    this.profileTab = page.getByTestId('tab-profile');
    this.profileView = page.getByTestId('profile-view');
    this.editProfileButton = page.getByTestId('edit-profile-btn');
    this.cancelEditProfileButton = page.getByTestId('cancel-edit-profile-btn');
    this.accountForm = page.getByTestId('profile-account-form');
    this.readonlyDetails = page.getByTestId('profile-readonly-details');
    this.readonlyFullName = page.getByTestId('profile-readonly-full-name');
    this.readonlyTargetRole = page.getByTestId('profile-readonly-target-role');
    this.readonlyEmail = page.getByTestId('profile-readonly-email');
    this.readonlyLocation = page.getByTestId('profile-readonly-location');
    this.readonlyTimezone = page.getByTestId('profile-readonly-timezone');

    this.sidebarUserName = page.getByTestId('sidebar-user-name');
    this.sidebarAvatarImg = page.getByTestId('sidebar-avatar-img');
    this.sidebarAvatarInitial = page.getByTestId('sidebar-avatar-initial');

    this.avatarPreview = page.getByTestId('profile-avatar-preview');
    this.avatarImg = page.getByTestId('profile-avatar-img');
    this.avatarInitial = page.getByTestId('profile-avatar-initial');
    this.avatarFileInput = page.getByTestId('avatar-file-input');
    this.uploadAvatarButton = page.getByTestId('upload-avatar-btn');
    this.removeAvatarButton = page.getByTestId('remove-avatar-btn');
    this.avatarError = page.getByTestId('avatar-error');

    this.fullNameInput = page.getByTestId('profile-full-name-input');
    this.targetRoleInput = page.getByTestId('profile-target-role-input');
    this.locationInput = page.getByTestId('profile-location-input');
    this.timezoneInput = page.getByTestId('profile-timezone-input');
    this.detectTimezoneButton = page.getByTestId('detect-timezone-btn');
    this.emailInput = page.getByTestId('profile-email-input');
    this.passwordGuardBox = page.getByTestId('profile-password-guard');
    this.currentPasswordInput = page.getByTestId('profile-current-password-input');
    this.saveProfileButton = page.getByTestId('save-profile-btn');
    this.accountError = page.getByTestId('profile-account-error');
    this.accountSavedNotice = page.getByTestId('profile-account-saved');

    this.emailNotificationsToggle = page.getByTestId('toggle-email-notifications');
    this.streakRemindersToggle = page.getByTestId('toggle-streak-reminders');
    this.calendarRemindersToggle = page.getByTestId('toggle-calendar-reminders');

    this.openDeleteAccountModalButton = page.getByTestId('open-delete-account-modal-btn');
    this.deleteAccountModal = page.getByTestId('confirm-delete-account-modal');
    this.deleteAccountConfirmInput = page.getByTestId('delete-account-confirm-input');
    this.confirmDeleteAccountButton = page.getByTestId('confirm-delete-account-btn');
    this.cancelDeleteAccountButton = page.getByTestId('cancel-delete-account-btn');
  }

  async openFromSidebar() {
    await expect(this.profileTab).toBeVisible();
    await this.profileTab.click();
    await expect(this.profileView).toBeVisible();
  }

  async enterEditMode() {
    await expect(this.editProfileButton).toBeVisible();
    await this.editProfileButton.click();
    await expect(this.accountForm).toBeVisible();
  }

  async uploadAvatarPng(pngBuffer: Buffer) {
    await this.avatarFileInput.setInputFiles({
      name: 'avatar.png',
      mimeType: 'image/png',
      buffer: pngBuffer,
    });
  }

  async confirmDeleteAccount(browserName: string) {
    await this.openDeleteAccountModalButton.click();
    await expect(this.deleteAccountModal).toBeVisible();
    await this.deleteAccountConfirmInput.fill('DELETE');
    await expect(this.confirmDeleteAccountButton).toBeVisible();
    await expect(this.confirmDeleteAccountButton).toBeEnabled();
    await this.confirmDeleteAccountButton.click({ force: browserName === 'webkit' });
  }
}
