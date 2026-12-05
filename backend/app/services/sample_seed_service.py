from __future__ import annotations

import json
import os
from datetime import datetime, timedelta, timezone
from pathlib import Path
from typing import Dict

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.config import get_settings
from app.core.security import hash_password
from app.db.models import (
    ApplicationProgress,
    CitizenProfile,
    NotificationLog,
    NotificationPreference,
    Recommendation,
    ScheduledReminder,
    Scheme,
    SchemeUpdate,
    UploadedDocument,
    User,
)

DEMO_CITIZEN_EMAIL = "demo@sevasetu.ai"
DEMO_CITIZEN_PASSWORD = "DemoCitizen@2026"


def seed_sample_citizen_data(db: Session) -> Dict[str, int]:
    """
    Idempotently load sample citizen data from data/demo_scenarios.json and
    data/documents/samples/sample_income_certificate.png so every server restart
    starts with a complete, ready-to-explore demo workspace.
    """
    if os.getenv("PYTEST_CURRENT_TEST"):
        return {"users": 0, "recommendations": 0, "progress": 0, "updates": 0, "notifications": 0}

    settings = get_settings()
    summary = {"users": 0, "recommendations": 0, "progress": 0, "updates": 0, "notifications": 0}

    # Load primary scenario from data/demo_scenarios.json
    scenario_profile: dict = {
        "age": 20,
        "state": "Karnataka",
        "district": "Bengaluru Urban",
        "occupation": "student",
        "education": "engineering",
        "annual_income": 150000,
        "gender": "male",
        "social_category": "OBC",
        "area_type": "urban",
    }
    if settings.demo_scenarios_path.exists():
        try:
            with settings.demo_scenarios_path.open("r", encoding="utf-8") as fh:
                scenarios = json.load(fh)
            if isinstance(scenarios, list) and scenarios:
                scenario_profile.update(scenarios[0].get("profile") or {})
        except Exception:
            pass

    # 1. Demo Citizen User + Profile + Preferences (email_enabled=False so automated jobs never spam demo address)
    demo_user = db.scalars(select(User).where(User.email == DEMO_CITIZEN_EMAIL)).first()
    if demo_user is None:
        demo_user = User(
            name="Aarav Kumar",
            email=DEMO_CITIZEN_EMAIL,
            password_hash=hash_password(DEMO_CITIZEN_PASSWORD),
            role="citizen",
            preferred_language="en",
            consent_given=True,
        )
        db.add(demo_user)
        db.flush()
        summary["users"] = 1

        profile = CitizenProfile(
            user_id=demo_user.id,
            age=scenario_profile.get("age"),
            state=scenario_profile.get("state"),
            district=scenario_profile.get("district"),
            occupation=scenario_profile.get("occupation"),
            education=scenario_profile.get("education"),
            annual_income=scenario_profile.get("annual_income"),
            gender=scenario_profile.get("gender"),
            social_category=scenario_profile.get("social_category"),
            area_type=scenario_profile.get("area_type", "urban"),
            is_income_tax_payer=False,
        )
        db.add(profile)

        prefs = NotificationPreference(
            user_id=demo_user.id,
            email_enabled=False,
            new_scheme_alerts=True,
            scheme_update_alerts=True,
            deadline_reminders=True,
            incomplete_application_reminders=True,
            preferred_frequency="daily_digest",
        )
        db.add(prefs)
        db.flush()

    # 2. Sample Recommended Schemes
    sample_recs = [
        (
            "csss-pm-usp",
            "PASS",
            "Annual household income ₹1,50,000 is within the ₹4,50,000 limit for PM-USP Central Sector Scholarship.",
        ),
        (
            "karnataka-vidyasiri-ssp",
            "PASS",
            "Karnataka resident engineering student within OBC/EBC post-matric income limits.",
        ),
        (
            "pmkvy-4",
            "UNKNOWN",
            "Skill development program open to youth aged 15–45; confirm preferred NSQF job role.",
        ),
    ]
    for scheme_id, elig_status, explanation in sample_recs:
        if db.get(Scheme, scheme_id) is None:
            continue
        existing_rec = db.scalars(
            select(Recommendation).where(
                Recommendation.user_id == demo_user.id,
                Recommendation.scheme_id == scheme_id,
            )
        ).first()
        if existing_rec is None:
            db.add(
                Recommendation(
                    user_id=demo_user.id,
                    scheme_id=scheme_id,
                    eligibility_status=elig_status,
                    explanation=explanation,
                    matched_rules={"source": "sample_seed"},
                    citations=[],
                    is_saved=True,
                )
            )
            summary["recommendations"] += 1

    # 3. Sample Application Progress Records
    sample_progress = [
        (
            "csss-pm-usp",
            "Documents Pending",
            "Income certificate uploaded; awaiting Class 12 marksheet verification on NSP.",
        ),
        (
            "karnataka-vidyasiri-ssp",
            "Ready to Apply",
            "All SSP profile & hostel details prepared for ssp.postmatric.karnataka.gov.in.",
        ),
    ]
    first_progress_id = None
    for scheme_id, prog_status, notes in sample_progress:
        if db.get(Scheme, scheme_id) is None:
            continue
        existing_prog = db.scalars(
            select(ApplicationProgress).where(
                ApplicationProgress.user_id == demo_user.id,
                ApplicationProgress.scheme_id == scheme_id,
            )
        ).first()
        if existing_prog is None:
            row = ApplicationProgress(
                user_id=demo_user.id,
                scheme_id=scheme_id,
                status=prog_status,
                notes=notes,
            )
            db.add(row)
            db.flush()
            if first_progress_id is None:
                first_progress_id = row.id
            summary["progress"] += 1
        elif first_progress_id is None:
            first_progress_id = existing_prog.id

    # 4. Sample Synthetic Document Record (from data/documents/samples/sample_income_certificate.png)
    sample_png = Path(settings.schemes_data_path).parents[2] / "data" / "documents" / "samples" / "sample_income_certificate.png"
    existing_doc = db.scalars(
        select(UploadedDocument).where(
            UploadedDocument.user_id == demo_user.id,
            UploadedDocument.filename == "sample_income_certificate.png",
        )
    ).first()
    if existing_doc is None and sample_png.is_file():
        db.add(
            UploadedDocument(
                user_id=demo_user.id,
                filename="sample_income_certificate.png",
                content_type="image/png",
                file_size_bytes=sample_png.stat().st_size,
                temp_path=None,
                document_type="income_certificate",
                extracted_text=(
                    "GOVERNMENT OF KARNATAKA - REVENUE DEPARTMENT (SYNTHETIC SAMPLE)\n"
                    "Certificate No: RD0038291048291\nName: Aarav Kumar\n"
                    "State: Karnataka\nDistrict: Bengaluru Urban\n"
                    "Annual Income: Rs 150000\nIssue Date: 15/08/2026"
                ),
                extracted_fields={
                    "holder_name": "Aarav Kumar",
                    "certificate_number": "RD0038291048291",
                    "state": "Karnataka",
                    "annual_income": 150000,
                    "issue_date": "15/08/2026",
                    "validity_status": "active",
                },
                ocr_engine="sample-seed",
            )
        )

    # 5. Sample Verified Scheme Updates
    if db.scalars(select(SchemeUpdate).limit(1)).first() is None:
        now = datetime.now(timezone.utc)
        for sid, sname, utype, url, note in [
            (
                "karnataka-vidyasiri-ssp",
                "Karnataka Vidyasiri & SSP Post-Matric Scholarship",
                "deadline_extension",
                "https://ssp.postmatric.karnataka.gov.in",
                "Sample verified circular: SSP post-matric verification window active for academic year.",
            ),
            (
                "csss-pm-usp",
                "Central Sector Scheme of Scholarship (PM-USP CSSS)",
                "new_scheme",
                "https://scholarships.gov.in",
                "Sample verified entry: PM-USP CSSS open on National Scholarship Portal.",
            ),
        ]:
            if db.get(Scheme, sid) is not None:
                db.add(
                    SchemeUpdate(
                        scheme_id=sid,
                        scheme_name=sname,
                        update_type=utype,
                        previous_data={},
                        updated_data={"summary": note},
                        source_url=url,
                        verification_status="VERIFIED",
                        verified_at=now,
                        reviewer_notes=note,
                    )
                )
                summary["updates"] += 1

    # 6. Sample In-App Notification & Reminder for Demo Citizen
    if db.get(Scheme, "csss-pm-usp") is not None:
        if db.scalars(
            select(NotificationLog).where(
                NotificationLog.user_id == demo_user.id,
                NotificationLog.deduplication_key == "sample-welcome-csss",
            )
        ).first() is None:
            db.add(
                NotificationLog(
                    user_id=demo_user.id,
                    scheme_id="csss-pm-usp",
                    application_progress_id=first_progress_id,
                    notification_type="incomplete_application",
                    subject="Action Needed: Upload Marksheet for PM-USP CSSS Application",
                    summary_text="Your Income Certificate is ready. Upload Class 12 marksheet and submit on scholarships.gov.in.",
                    delivery_status="skipped_unconfigured",
                    provider_name="in_app_sample",
                    deduplication_key="sample-welcome-csss",
                    is_read=False,
                )
            )
            summary["notifications"] += 1

        if db.scalars(
            select(ScheduledReminder).where(
                ScheduledReminder.user_id == demo_user.id,
                ScheduledReminder.deduplication_key == "sample-rem-csss",
            )
        ).first() is None:
            db.add(
                ScheduledReminder(
                    user_id=demo_user.id,
                    scheme_id="csss-pm-usp",
                    application_progress_id=first_progress_id,
                    reminder_type="incomplete_first",
                    scheduled_at=datetime.now(timezone.utc) + timedelta(hours=12),
                    status="pending",
                    deduplication_key="sample-rem-csss",
                )
            )

    db.commit()
    return summary
