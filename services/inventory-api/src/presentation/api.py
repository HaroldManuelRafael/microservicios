from collections.abc import Iterator

from fastapi import Depends, FastAPI, HTTPException, status
from inventory_api.application.use_cases import (
    CreateProduct,
    ListProducts,
    RegisterMovement,
)
from inventory_api.domain.errors import (
    DomainError,
    DuplicateSku,
    IdempotencyConflict,
    NotFound,
    OutOfStock,
)
from inventory_api.infrastructure.db import make_engine, make_session_factory
from inventory_api.infrastructure.repository import SqlAlchemyInventoryRepository
from inventory_api.presentation.schemas import (
    MovementCreate,
    MovementOut,
    ProductCreate,
    ProductOut,
)
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session


def make_app(session_factory=None) -> FastAPI:
    if session_factory is None:
        session_factory = make_session_factory(make_engine())

    app = FastAPI(title="Inventory API", version="1.0.0")

    def get_session() -> Iterator[Session]:
        with session_factory() as session:
            try:
                yield session
            finally:
                session.rollback()

    @app.exception_handler(DomainError)
    async def domain_handler(_request, exc: DomainError):
        from fastapi.responses import JSONResponse

        code = (
            404
            if isinstance(exc, NotFound)
            else 409
            if isinstance(exc, (DuplicateSku, IdempotencyConflict, OutOfStock))
            else 422
        )
        return JSONResponse(status_code=code, content={"detail": str(exc)})

    @app.get("/health")
    def health():
        return {"status": "ok"}

    @app.post("/api/inventario/productos", response_model=ProductOut, status_code=201)
    def create_product(body: ProductCreate, session: Session = Depends(get_session)):
        repo = SqlAlchemyInventoryRepository(session)
        try:
            return CreateProduct(repo).execute(body.sku, body.name, body.price)
        except IntegrityError:
            session.rollback()
            raise HTTPException(status_code=409, detail="SKU duplicado")

    @app.get("/api/inventario/productos", response_model=list[ProductOut])
    def list_products(session: Session = Depends(get_session)):
        return ListProducts(SqlAlchemyInventoryRepository(session)).execute()

    @app.post(
        "/api/inventario/movimientos",
        response_model=MovementOut,
        status_code=status.HTTP_201_CREATED,
    )
    def create_movement(body: MovementCreate, session: Session = Depends(get_session)):
        try:
            return RegisterMovement(SqlAlchemyInventoryRepository(session)).execute(
                body.product_id,
                body.kind,
                body.quantity,
                body.request_id,
            )
        except IntegrityError:
            session.rollback()
            raise HTTPException(
                status_code=409, detail="Solicitud duplicada en concurrencia"
            )

    return app
