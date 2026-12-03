from datetime import datetime, timezone
from sqlalchemy import Column, String, Integer, Float, Date, DateTime, ForeignKey, Text, Boolean, func, text
from sqlalchemy.orm import relationship
from app.database import Base


class JobApplication(Base):
    __tablename__ = "job_applications"
    user_id = Column(
        String,
        ForeignKey("users.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    id = Column(String, primary_key=True, index=True)
    company = Column(String(30), nullable=False)
    position = Column(String(40), nullable=False)
    status = Column(String, nullable=False)
    application_date = Column(Date, nullable=False)
    salary = Column(String(50), nullable=True)
    round = Column(String(50), nullable=True)
    description = Column(Text, nullable=True)
    job_url = Column(String(500), nullable=True)
    priority = Column(Integer, nullable=False, default=0, server_default="0")
    location = Column(String(100), nullable=True)
    work_mode = Column(String(20), nullable=True)
    office_address = Column(String(255), nullable=True)
    office_lat = Column(Float, nullable=True)
    office_lng = Column(Float, nullable=True)
    created_at = Column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        server_default=func.now(),
        nullable=False,
    )

    notes = relationship(
        "JobNote",
        back_populates="job",
        cascade="all, delete-orphan",
        order_by="JobNote.created_at.desc()",
    )
    timeline_events = relationship(
        "JobTimelineEvent",
        back_populates="job",
        cascade="all, delete-orphan",
        order_by="JobTimelineEvent.date.asc(), JobTimelineEvent.created_at.asc()",
    )
    user = relationship("User", back_populates="jobs")


class JobNote(Base):
    __tablename__ = "job_notes"
    id = Column(String, primary_key=True, index=True)
    job_id = Column(
        String,
        ForeignKey("job_applications.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    title = Column(String(100), nullable=False)
    content = Column(Text, nullable=False)
    created_at = Column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        server_default=func.now(),
        nullable=False,
    )

    job = relationship("JobApplication", back_populates="notes")


class JobTimelineEvent(Base):
    __tablename__ = "job_timeline_events"
    id = Column(String, primary_key=True, index=True)
    job_id = Column(
        String,
        ForeignKey("job_applications.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    stage = Column(String(20), nullable=False)
    date = Column(Date, nullable=False)
    notes = Column(Text, nullable=True)
    created_at = Column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        server_default=func.now(),
        nullable=False,
    )

    job = relationship("JobApplication", back_populates="timeline_events")


class User(Base):
    __tablename__ = "users"
    id = Column(String, primary_key=True, index=True)
    email = Column(String, nullable=False, unique=True)
    hashed_password = Column(String, nullable=False)
    full_name = Column(String(100), nullable=True)
    target_role = Column(String(100), nullable=True)
    location = Column(String(100), nullable=True)
    timezone = Column(String(64), nullable=False, default="UTC", server_default=text("'UTC'"))
    avatar_url = Column(Text, nullable=True)
    email_notifications_enabled = Column(
        Boolean, nullable=False, default=True, server_default=text("true")
    )
    streak_reminders_enabled = Column(
        Boolean, nullable=False, default=True, server_default=text("true")
    )
    calendar_reminders_enabled = Column(
        Boolean, nullable=False, default=True, server_default=text("true")
    )
    onboarding_completed = Column(
        Boolean, nullable=False, default=False, server_default=text("false")
    )

    jobs = relationship(
        "JobApplication",
        back_populates="user",
        cascade="all, delete-orphan",
    )
