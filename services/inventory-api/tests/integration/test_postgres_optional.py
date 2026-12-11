from decimal import Decimal
from uuid import uuid4

import pytest
from application.use_cases import RegisterMovement
from domain.models import MovementType, Product
from infrastructure.repository import SqlAlchemyInventoryRepository
from infrastructure.settings import Settings
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

settings = Settings()


@pytest.mark.skipif(
    not settings.test_database_url,
    reason="TEST_DATABASE_URL no configurada",
)
def test_postgres_real_with_migrations():
    engine = create_engine(settings.test_database_url)
    factory = sessionmaker(bind=engine, expire_on_commit=False)

    product_id = str(uuid4())

    try:
        with factory() as session:
            repo = SqlAlchemyInventoryRepository(session)

            repo.add_product(
                Product(
                    id=product_id,
                    sku=f"T-{product_id[:8]}",
                    name="Prueba",
                    price=Decimal("1.00"),
                )
            )

            repo.commit()

            movement = RegisterMovement(repo).execute(
                product_id,
                MovementType.IN,
                3,
                str(uuid4()),
            )

            assert movement.quantity == 3
            assert repo.by_id_for_update(product_id).stock == 3
    finally:
        engine.dispose()
