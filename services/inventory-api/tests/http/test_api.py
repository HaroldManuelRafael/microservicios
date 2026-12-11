from fastapi.testclient import TestClient
from infrastructure.db import Base
from presentation.api import make_app
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

from infrastructure import tables  # noqa: F401


def test_create_list_movement_and_insufficient_stock():
    engine = create_engine(
        "sqlite+pysqlite:///:memory:",
        connect_args={"check_same_thread": False},
        poolclass=StaticPool,
    )
    Base.metadata.create_all(engine)
    app = make_app(sessionmaker(bind=engine, expire_on_commit=False))
    with TestClient(app) as client:
        created = client.post(
            "/api/inventario/productos",
            json={"sku": "M-01", "name": "Mouse", "price": "24.90"},
        )
        assert created.status_code == 201, created.text
        product_id = created.json()["id"]
        
        assert client.get("/api/inventario/productos").json()[0]["sku"] == "M-01"
        
        movement = {
            "product_id": product_id,
            "kind": "IN",
            "quantity": 5,
            "request_id": "op-1",
        }
        
        assert (
            client.post("/api/inventario/movimientos", json=movement).status_code == 201
        )
        
        assert (
            client.post("/api/inventario/movimientos", json=movement).status_code == 201
        )
        
        response = client.post(
            "/api/inventario/movimientos",
            json={
                "product_id": product_id,
                "kind": "OUT",
                "quantity": 8,
                "request_id": "op-2",
            },
        )
        assert response.status_code == 409
        
        assert client.get("/api/inventario/productos").json()[0]["stock"] == 5
        
    engine.dispose()
