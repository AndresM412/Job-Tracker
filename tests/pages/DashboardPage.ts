import { type Page, type Locator, expect } from '@playwright/test';

export interface JobData {
  company: string;
  position: string;
  status?: string;
  date: string;
  notes?: string;
  jobUrl?: string;
  location?: string;
  workMode?: 'Remote' | 'On-site' | 'Hybrid';
}

export class DashboardPage {
  readonly page: Page;

  // 1. Locators del Formulario
  readonly companyInput: Locator;
  readonly positionInput: Locator;
  readonly statusSelect: Locator;
  readonly dateInput: Locator;
  readonly notesInput: Locator;
  readonly jobUrlInput: Locator;
  readonly locationInput: Locator;
  readonly addJobButton: Locator;
  readonly saveChangesButton: Locator;

  // 2. Locators de Búsqueda, Filtros y Ordenamiento
  readonly searchInput: Locator;
  readonly sortSelect: Locator;
  readonly priorityFilterButton: Locator;
  readonly locationFilterButton: Locator;
  readonly viewModeGridButton: Locator;
  readonly viewModeTableButton: Locator;
  readonly jobTable: Locator;

  // Modal de Confirmación de Eliminación
  readonly deleteModal: Locator;
  readonly confirmDeleteButton: Locator;
  readonly cancelDeleteButton: Locator;
  readonly deleteModalTitle: Locator;
  readonly deleteModalBackdrop: Locator;

  // 3. Locators de Navegación de Vistas
  readonly applicationsTab: Locator;
  readonly calendarTab: Locator;
  readonly companiesTab: Locator;
  readonly calendarPlaceholder: Locator;
  readonly companiesPlaceholder: Locator;

  // 4. Locators de Sesión
  readonly logoutButton: Locator;

  // 5. Locators de Vista Unificada Master-Detail
  readonly jobDetailView: Locator;
  readonly jobFormView: Locator;
  readonly backToApplicationsButton: Locator;
  readonly formCancelButton: Locator;
  readonly detailEditButton: Locator;
  readonly detailDeleteButton: Locator;
  readonly openAddApplicationButton: Locator;

  // Notas Modulares
  readonly addNoteButton: Locator;
  readonly addFirstNoteButton: Locator;
  readonly noteTitleInput: Locator;
  readonly noteContentInput: Locator;
  readonly noteSubmitButton: Locator;
  readonly noteCancelButton: Locator;
  readonly notesCountBadge: Locator;
  readonly notesList: Locator;
  readonly confirmDeleteNoteButton: Locator;

  constructor(page: Page) {
    this.page = page;

    // Formulario de Job
    this.companyInput = page.getByPlaceholder('Company', { exact: true });
    this.positionInput = page.getByPlaceholder('Position', { exact: true });
    this.statusSelect = page.getByTestId('status-select');
    this.dateInput = page.locator('input[type="date"]');
    this.notesInput = page.getByPlaceholder(/Notes \(optional\)/i);
    this.jobUrlInput = page.getByTestId('job-url-input');
    this.locationInput = page.getByTestId('job-location-input');
    this.addJobButton = page.getByRole('button', { name: /Add (Application|Job)/i });
    this.saveChangesButton = page.getByRole('button', { name: 'Save Changes' });

    // Controles de Filtrado y Ordenamiento
    this.searchInput = page.getByPlaceholder('Search by company, position, or status...');
    this.sortSelect = page.getByTestId('sort-control');
    this.priorityFilterButton = page.getByTestId('priority-filter-dropdown-btn');
    this.locationFilterButton = page.getByTestId('location-filter-dropdown-btn');
    this.viewModeGridButton = page.getByTestId('view-mode-grid');
    this.viewModeTableButton = page.getByTestId('view-mode-table');
    this.jobTable = page.getByTestId('job-table');

    // Modal de Confirmación de Eliminación
    this.deleteModal = page.getByRole('dialog');
    this.confirmDeleteButton = page.getByTestId('confirm-delete-btn');
    this.cancelDeleteButton = page.getByTestId('cancel-delete-btn');
    this.deleteModalTitle = page.locator('#confirm-delete-title');
    this.deleteModalBackdrop = page.getByTestId('confirm-delete-modal-backdrop');

    // Navegación de Pestañas
    this.applicationsTab = page.getByTestId('tab-applications');
    this.calendarTab = page.getByTestId('tab-calendar');
    this.companiesTab = page.getByTestId('tab-companies');
    this.calendarPlaceholder = page.getByTestId('view-calendar-placeholder');
    this.companiesPlaceholder = page.getByTestId('view-target-hub-placeholder');

    // Sesión
    this.logoutButton = page.getByRole('button', { name: 'Log Out' });

    // Vista Unificada Master-Detail
    this.jobDetailView = page.getByTestId('job-detail-view');
    this.jobFormView = page.getByTestId('job-form-view');
    this.backToApplicationsButton = page.getByTestId('back-to-applications-btn');
    this.formCancelButton = page.getByRole('button', { name: 'Cancel' });
    this.detailEditButton = page.getByTestId('detail-edit-job-btn').or(page.getByTestId('job-detail-view').getByRole('button', { name: /^edit$/i }));
    this.detailDeleteButton = page.getByTestId('detail-delete-job-btn').or(page.getByTestId('job-detail-view').getByRole('button', { name: /^delete$/i }));
    this.openAddApplicationButton = page.getByTestId('open-add-job-modal-btn').or(page.getByRole('button', { name: /Add Application/i }));

    // Notas Modulares
    this.addNoteButton = page.getByTestId('add-note-btn');
    this.addFirstNoteButton = page.getByTestId('add-first-note-btn');
    this.noteTitleInput = page.getByTestId('note-title-input');
    this.noteContentInput = page.getByTestId('note-content-input');
    this.noteSubmitButton = page.getByTestId('note-submit-btn');
    this.noteCancelButton = page.getByTestId('note-cancel-btn');
    this.notesCountBadge = page.getByTestId('notes-count-badge');
    this.notesList = page.getByTestId('notes-list');
    this.confirmDeleteNoteButton = page.getByTestId('confirm-delete-note-btn');
  }

  // --- Acciones de Navegación e Interacción ---

  async switchToApplications() {
    await this.applicationsTab.click();
  }

  async switchToCalendar() {
    await this.calendarTab.click();
  }

  async switchToCompanies() {
    await this.companiesTab.click();
  }

  async switchToGridView() {
    await this.viewModeGridButton.click();
  }

  async switchToTableView() {
    await this.viewModeTableButton.click();
  }

  async goto() {
    await this.page.goto('/');
    await this.logoutButton.waitFor({ state: 'visible' });
  }

  async openAddApplication() {
    await this.openAddApplicationButton.click();
    await this.jobFormView.waitFor({ state: 'visible' });
  }

  async openJobDetail(company: string) {
    const card = this.getJobCard(company);
    await card.click();
    await this.jobDetailView.waitFor({ state: 'visible' });
  }

  async addJob(job: JobData) {
    if (!(await this.companyInput.isVisible())) {
      await this.openAddApplicationButton.waitFor({ state: 'visible' });
      await this.openAddApplicationButton.click();
      await this.companyInput.waitFor({ state: 'visible' });
    }
    await this.companyInput.fill(job.company);
    await this.positionInput.fill(job.position);
    await this.statusSelect.selectOption(job.status || 'Applied');
    await this.dateInput.fill(job.date);
    if (job.notes && (await this.notesInput.isVisible())) {
      await this.notesInput.fill(job.notes);
    }
    if (job.location) {
      await this.locationInput.fill(job.location);
    }
    if (job.workMode) {
      await this.selectWorkMode(job.workMode);
    }
    if (job.jobUrl) {
      await this.jobUrlInput.fill(job.jobUrl);
    }
    await this.page.getByRole('button', { name: 'Add Job' }).click();
    await expect(this.companyInput).not.toBeVisible();
    await expect(this.searchInput).toBeVisible();
  }

  getJobCard(company: string): Locator {
    return this.page.getByTestId(`job-card-${company}`);
  }

  async clickDeleteJob(company: string) {
    const card = this.getJobCard(company);
    await card.getByRole('button', { name: 'Delete' }).click();
  }

  async confirmDelete() {
    await this.confirmDeleteButton.click();
  }

  async cancelDelete() {
    await this.cancelDeleteButton.click();
  }

  async deleteJob(company: string) {
    await this.clickDeleteJob(company);
    await this.confirmDelete();
  }

  async clickEditJob(company: string) {
    const card = this.getJobCard(company);
    await card.getByRole('button', { name: 'Edit' }).click();
  }

  getStatusBadge(card: Locator): Locator {
    return card.getByTestId('status-badge');
  }

  async filterByStatus(status: string) {
    const dropdownBtn = this.page.getByTestId('status-filter-dropdown-btn');
    if (await dropdownBtn.isVisible()) {
      await dropdownBtn.click();
      await this.page.getByTestId(`status-filter-option-${status.toLowerCase()}`).click();
    } else {
      await this.page.getByRole('button', { name: status, exact: true }).click();
    }
  }

  async search(query: string) {
    await this.searchInput.fill(query);
  }

  async sortBy(order: 'recently_added' | 'newest' | 'oldest') {
    await this.sortSelect.selectOption(order);
  }

  async logout() {
    await this.logoutButton.click();
  }

  // --- Métodos de Notas Modulares ---

  async addNote(title: string, content: string) {
    if (await this.addFirstNoteButton.isVisible()) {
      await this.addFirstNoteButton.click();
    } else {
      await this.addNoteButton.click();
    }
    await this.noteTitleInput.waitFor({ state: "visible" });
    await this.noteTitleInput.fill(title);
    await this.noteContentInput.fill(content);
    await this.noteSubmitButton.click();
    await this.noteTitleInput.waitFor({ state: "hidden" });
  }

  getNoteCard(title: string): Locator {
    return this.page.locator('[data-testid^="note-card-"]').filter({ hasText: title });
  }

  // --- Métodos para Campos Extra, Prioridad y Filtros ---

  async selectWorkMode(mode: 'Remote' | 'On-site' | 'Hybrid') {
    await this.page.getByTestId(`work-mode-option-${mode.toLowerCase()}`).click();
  }

  async setPriorityOnCard(company: string, stars: 1 | 2 | 3 | 4 | 5) {
    const card = this.getJobCard(company);
    await card.getByTestId(`card-star-${stars}`).click();
  }

  async setPriorityInTable(company: string, stars: 1 | 2 | 3 | 4 | 5) {
    const row = this.getJobCard(company);
    await row.getByTestId(`table-star-${stars}`).click();
  }

  async filterByPriority(priority: 'all' | 0 | 1 | 2 | 3 | 4 | 5) {
    await this.priorityFilterButton.click();
    await this.page.getByTestId(`priority-filter-option-${priority}`).click();
  }

  async filterByWorkMode(mode: 'All' | 'Remote' | 'On-site' | 'Hybrid') {
    await this.locationFilterButton.click();
    await this.page.getByTestId(`work-mode-filter-${mode.toLowerCase()}`).click();
    await this.page.keyboard.press('Escape');
    // Cerrar popover haciendo clic fuera si sigue abierto
    if (await this.page.getByTestId('location-filter-popover').isVisible()) {
      await this.locationFilterButton.click();
    }
  }

  async filterByLocation(locationQuery: string) {
    if (!(await this.page.getByTestId('location-filter-popover').isVisible())) {
      await this.locationFilterButton.click();
    }
    await this.page.getByTestId('location-filter-input').fill(locationQuery);
    await this.locationFilterButton.click();
  }
}
