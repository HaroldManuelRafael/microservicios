import os
from decimal import Decimal
from uuid import uuid4

import pytest
from application.use_cases import RegisterMovement
from domain.models import MovementType, Product
from infrastructure.repository import SqlAlchemyInventoryRepository
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker


@pytest.mark.skipif(not os.getenv("TEST_DATABASE_URL"), reason="TEST_DATABASE_URL no configurada")
def test_postgres_real_with_migrations():
    
    # Requiere ejecutar antes: DATABASE_URL=$TEST_DATABASE_URL alembic upgrade head
    engine = create_engine(os.environ["TEST_DATABASE_URL"])
    factory = sessionmaker(bind=engine, expire_on_commit=False)
    product_id = str(uuid4())
    with factory() as session:
        repo = SqlAlchemyInventoryRepository(session)
        repo.add_product(Product(id=product_id, sku=f"T-{product_id[:8]}", name="Prueba", price=Decimal("1.00")))
        repo.commit()
        movement = RegisterMovement(repo).execute(product_id, MovementType.IN, 3, str(uuid4()))
    
        assert movement.quantity == 3
        assert repo.by_id_for_update(product_id).stock == 3    
    engine.dispose()