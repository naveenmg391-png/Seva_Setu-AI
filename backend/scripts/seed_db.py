from __future__ import annotations

import sys
from pathlib import Path

BACKEND_DIR = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(BACKEND_DIR))

from app.db.models import Base  # noqa: E402
from app.db.session import SessionLocal, engine, ensure_schema_extensions  # noqa: E402
from app.services.government_gateway import seed_government_gateway_catalogue  # noqa: E402
from app.services.sample_seed_service import seed_sample_citizen_data  # noqa: E402
from app.services.scheme_service import seed_schemes_from_json  # noqa: E402


def main() -> None:
    Base.metadata.create_all(bind=engine)
    ensure_schema_extensions(engine)
    db = SessionLocal()
    try:
        count = seed_schemes_from_json(db)
        gw_counts = seed_government_gateway_catalogue(db)
        sample_counts = seed_sample_citizen_data(db)
        print(f"Seeded {count} verified government schemes.")
        print(f"Seeded gateway catalogue: {gw_counts}")
        print(f"Seeded sample citizen data: {sample_counts}")
    finally:
        db.close()


if __name__ == "__main__":
    main()
