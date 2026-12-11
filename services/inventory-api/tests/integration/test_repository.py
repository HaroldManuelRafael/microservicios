from decimal import Decimal

from domain.models import Movement, MovementType, Product
from infrastructure.db import Base
from infrastructure.repository import SqlAlchemyInventoryRepository
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

from infrastructure import tables


def test_repository_persists_product_and_movement():
    engine = create_engine("sqlite+pysqlite:///:memory:", connect_args={"check_same_thread": False}, poolclass=StaticPool)
    Base.metadata.create_all(engine)
    factory = sessionmaker(bind=engine, expire_on_commit=False)
    
    with factory() as session:
        repo = SqlAlchemyInventoryRepository(session)
        product = Product(id="prod-1", sku="MO-1", name="Monitor", price=Decimal("500"))
        repo.add_product(product)
        repo.commit()
        stored = repo.by_id_for_update("prod-1")
        assert stored and stored.stock == 0
        stored.apply(MovementType.IN, 2)
        repo.save_product(stored)
        repo.add_movement(Movement(id="m1", product_id="prod-1", kind=MovementType.IN, quantity=2, request_id="req-1"))
        repo.commit()
    with factory() as session:
        repo = SqlAlchemyInventoryRepository(session)
        assert repo.by_sku("MO-1").stock == 2
        assert repo.movement_by_request("req-1").quantity == 2
    
    engine.dispose()