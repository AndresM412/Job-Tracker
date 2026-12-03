from datetime import date as dt_date, datetime
import re
from typing import List, Literal, Optional
from urllib.parse import urlparse
from pydantic import BaseModel, ConfigDict, Field, field_validator


WorkMode = Literal["Remote", "On-site", "Hybrid"]

_URI_SCHEME_RE = re.compile(r"^([a-zA-Z][a-zA-Z0-9+.-]*):")
_MAX_JOB_URL_LENGTH = 500
_MAX_NOTE_TITLE_LENGTH = 50
_MAX_TIMELINE_NOTES_LENGTH = 500


def normalize_and_validate_job_url(value: Optional[str]) -> Optional[str]:
    """
    Normaliza URLs sin protocolo anteponiendo https:// y rechaza esquemas
    distintos a http/https para prevenir inyección XSS (ej. javascript:).
    """
    if value is None:
        return None

    cleaned = value.strip()
    if not cleaned:
        return None

    if any(ch.isspace() for ch in cleaned):
        raise ValueError("Job URL cannot contain whitespace")

    if cleaned.startswith("//"):
        raise ValueError("Job URL must start with http:// or https://")

    scheme_match = _URI_SCHEME_RE.match(cleaned)
    if scheme_match:
        scheme = scheme_match.group(1).lower()
        if scheme not in ("http", "https"):
            raise ValueError("Only http:// and https:// URLs are allowed")
        if not cleaned.lower().startswith(("http://", "https://")):
            raise ValueError("Invalid URL format; expected http:// or https://")
        candidate = cleaned
    else:
        candidate = f"https://{cleaned}"

    if len(candidate) > _MAX_JOB_URL_LENGTH:
        raise ValueError(f"Job URL must be {_MAX_JOB_URL_LENGTH} characters or less")

    parsed = urlparse(candidate)
    hostname = parsed.hostname or ""
    if (
        parsed.scheme not in ("http", "https")
        or not hostname
        or "." not in hostname
        or hostname.startswith(".")
        or hostname.endswith(".")
    ):
        raise ValueError("Invalid job URL domain")

    return candidate


def clean_optional_text(value: Optional[str]) -> Optional[str]:
    """Convierte strings vacíos o de solo espacios en None."""
    if value is None:
        return None
    cleaned = value.strip()
    return cleaned or None


# --- Schemas para JobNote (Post-its) ---


class JobNoteBase(BaseModel):
    title: str
    content: str


class JobNoteCreate(JobNoteBase):
    title: str = Field(..., max_length=_MAX_NOTE_TITLE_LENGTH)


class JobNoteUpdate(BaseModel):
    title: Optional[str] = Field(default=None, max_length=_MAX_NOTE_TITLE_LENGTH)
    content: Optional[str] = None


class JobNoteResponse(JobNoteBase):
    """Schema de salida: sin límite estricto de 50 chars para compatibilidad con notas previas."""

    id: str
    job_id: str
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)


# --- Schemas para JobTimelineEvent (Hitos del Timeline) ---


class _TimelineNotesValidationMixin:
    """Validación y sanitización aplicada únicamente a payloads de entrada."""

    @field_validator("notes")
    @classmethod
    def sanitize_notes(cls, value: Optional[str]) -> Optional[str]:
        return clean_optional_text(value)


class JobTimelineEventBase(BaseModel):
    stage: str
    date: dt_date
    notes: Optional[str] = None


class JobTimelineEventCreate(_TimelineNotesValidationMixin, JobTimelineEventBase):
    notes: Optional[str] = Field(default=None, max_length=_MAX_TIMELINE_NOTES_LENGTH)


class JobTimelineEventUpdate(_TimelineNotesValidationMixin, BaseModel):
    stage: Optional[str] = None
    date: Optional[dt_date] = None
    notes: Optional[str] = Field(default=None, max_length=_MAX_TIMELINE_NOTES_LENGTH)


class JobTimelineEventResponse(JobTimelineEventBase):
    """Schema de salida: no hereda max_length para serializar registros históricos > 500 chars sin 500."""

    id: str
    job_id: str
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)


# --- Schemas para JobApplication (Carpeta) ---


class _JobFieldsValidationMixin:
    """Validadores compartidos entre creación/reemplazo y actualización parcial."""

    @field_validator("job_url")
    @classmethod
    def validate_job_url(cls, value: Optional[str]) -> Optional[str]:
        return normalize_and_validate_job_url(value)

    @field_validator("location", "office_address")
    @classmethod
    def sanitize_optional_strings(cls, value: Optional[str]) -> Optional[str]:
        return clean_optional_text(value)

    @field_validator("work_mode", mode="before")
    @classmethod
    def normalize_work_mode(cls, value):
        if isinstance(value, str):
            return value.strip() or None
        return value


class JobApplicationBase(_JobFieldsValidationMixin, BaseModel):
    company: str
    position: str
    status: str
    application_date: dt_date
    salary: Optional[str] = None
    round: Optional[str] = None
    description: Optional[str] = None
    job_url: Optional[str] = Field(default=None, max_length=_MAX_JOB_URL_LENGTH)
    priority: int = Field(default=0, ge=0, le=5)
    location: Optional[str] = Field(default=None, max_length=100)
    work_mode: Optional[WorkMode] = None
    office_address: Optional[str] = Field(default=None, max_length=255)
    office_lat: Optional[float] = Field(default=None, ge=-90.0, le=90.0)
    office_lng: Optional[float] = Field(default=None, ge=-180.0, le=180.0)


class JobApplicationCreate(JobApplicationBase):
    notes: Optional[str] = None


class JobApplicationPatch(_JobFieldsValidationMixin, BaseModel):
    """Schema parcial para PATCH /jobs/{job_id}; solo modifica campos enviados."""

    company: Optional[str] = None
    position: Optional[str] = None
    status: Optional[str] = None
    application_date: Optional[dt_date] = None
    salary: Optional[str] = None
    round: Optional[str] = None
    description: Optional[str] = None
    job_url: Optional[str] = Field(default=None, max_length=_MAX_JOB_URL_LENGTH)
    priority: Optional[int] = Field(default=None, ge=0, le=5)
    location: Optional[str] = Field(default=None, max_length=100)
    work_mode: Optional[WorkMode] = None
    office_address: Optional[str] = Field(default=None, max_length=255)
    office_lat: Optional[float] = Field(default=None, ge=-90.0, le=90.0)
    office_lng: Optional[float] = Field(default=None, ge=-180.0, le=180.0)

    @field_validator("company", "position", "status", "application_date", "priority")
    @classmethod
    def reject_null_required_fields(cls, value, info):
        if value is None:
            raise ValueError(f"Field '{info.field_name}' cannot be null")
        return value


class JobApplicationResponse(JobApplicationBase):
    id: str
    created_at: Optional[datetime] = None
    notes: List[JobNoteResponse] = []
    timeline_events: List[JobTimelineEventResponse] = []

    model_config = ConfigDict(from_attributes=True)


# --- Schemas para Usuario y Auth ---
import re
from pydantic import Field, field_validator

_PROFILE_EMAIL_RE = re.compile(r"^[^@\s]+@[^@\s]+\.[^@\s]+$")
_PROFILE_TIMEZONE_RE = re.compile(r"^(UTC|[A-Za-z_]+(?:/[A-Za-z0-9_+\-]+){1,2})$")
_AVATAR_DATA_URI_RE = re.compile(
    r"^data:image/(png|jpeg|webp);base64,([A-Za-z0-9+/=]+)$"
)
_MAX_AVATAR_URL_LENGTH = 200_000


def _strip_optional_profile_text(value: str | None) -> str | None:
    if value is None:
        return None
    cleaned = value.strip()
    return cleaned or None


class UserBase(BaseModel):
    email: str
    password: str


class UserCreate(UserBase):
    pass


class UserProfilePatch(BaseModel):
    full_name: str | None = Field(default=None, max_length=35)
    target_role: str | None = Field(default=None, max_length=50)
    location: str | None = Field(default=None, max_length=100)
    timezone: str | None = Field(default=None, max_length=64)
    email: str | None = Field(default=None, max_length=254)
    current_password: str | None = Field(default=None, max_length=128)
    avatar_url: str | None = Field(default=None, max_length=_MAX_AVATAR_URL_LENGTH)
    email_notifications_enabled: bool | None = None
    streak_reminders_enabled: bool | None = None
    calendar_reminders_enabled: bool | None = None
    onboarding_completed: bool | None = None

    @field_validator("full_name", "target_role", "location", mode="before")
    @classmethod
    def normalize_optional_text(cls, value: str | None) -> str | None:
        if value is None:
            return None
        if not isinstance(value, str):
            raise ValueError("Value must be a string")
        return _strip_optional_profile_text(value)

    @field_validator("timezone")
    @classmethod
    def validate_timezone(cls, value: str | None) -> str:
        if value is None:
            raise ValueError("Timezone cannot be null")
        cleaned = value.strip()
        if not _PROFILE_TIMEZONE_RE.match(cleaned):
            raise ValueError("Invalid IANA timezone format")
        return cleaned

    @field_validator("email")
    @classmethod
    def validate_email(cls, value: str | None) -> str:
        if value is None:
            raise ValueError("Email cannot be null")
        cleaned = value.strip().lower()
        if not _PROFILE_EMAIL_RE.match(cleaned):
            raise ValueError("Invalid email format")
        return cleaned

    @field_validator("avatar_url", mode="before")
    @classmethod
    def validate_avatar_url(cls, value: str | None) -> str | None:
        cleaned = _strip_optional_profile_text(value) if isinstance(value, str) else value
        if cleaned is None:
            return None
        if not isinstance(cleaned, str):
            raise ValueError("Avatar must be a base64 image data URI")
        if len(cleaned) > _MAX_AVATAR_URL_LENGTH:
            raise ValueError("Avatar image exceeds maximum allowed size")
        if not _AVATAR_DATA_URI_RE.match(cleaned):
            raise ValueError(
                "Avatar must be a base64 PNG, JPEG, or WebP data URI"
            )
        return cleaned

    @field_validator(
        "email_notifications_enabled",
        "streak_reminders_enabled",
        "calendar_reminders_enabled",
        "onboarding_completed",
    )
    @classmethod
    def reject_null_booleans(cls, value: bool | None) -> bool:
        if value is None:
            raise ValueError("Boolean preference cannot be null")
        return value


class UserResponse(BaseModel):
    id: str
    email: str
    full_name: str | None = None
    target_role: str | None = None
    location: str | None = None
    timezone: str = "UTC"
    avatar_url: str | None = None
    email_notifications_enabled: bool = True
    streak_reminders_enabled: bool = True
    calendar_reminders_enabled: bool = True
    onboarding_completed: bool = True

    model_config = ConfigDict(from_attributes=True)


class UserLogin(UserBase):
    pass


class Token(BaseModel):
    access_token: str
    token_type: str
