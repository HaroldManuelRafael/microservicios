from domain.models import Movement, MovementType, Product
from infrastructure.tables import MovementRow, ProductRow
from sqlalchemy import select
from sqlalchemy.orm import Session


class SqlAlchemyInventoryRepository:
    def __init__(self, session: Session):
        self.session = session
    
    @staticmethod
    def _product(row: ProductRow | None) -> Product | None:
        if row is None:
            return None
        return Product(id=row.id, sku=row.sku, name=row.name, price=row.price, stock=row.stock)
    
    def by_sku(self, sku: str) -> Product | None:
        row = self.session.scalar(select(ProductRow).where(ProductRow.sku == sku))
        return self._product(row)
    
    def by_id_for_update(self, product_id: str) -> Product | None:
        row = self.session.scalar(
        select(ProductRow).where(ProductRow.id == product_id).with_for_update()
        )
        return self._product(row)

    def list_products(self) -> list[Product]:
        rows = self.session.scalars(select(ProductRow).order_by(ProductRow.name)).all()
        return [self._product(row) for row in rows]

    # type: ignore[misc]
    def add_product(self, product: Product) -> None:
        self.session.add(ProductRow(
            id=product.id, sku=product.sku, name=product.name,
            price=product.price, stock=product.stock,
        ))
    
    def save_product(self, product: Product) -> None:
        row = self.session.get(ProductRow, product.id)
        if row is None:
            raise ValueError("El producto no existe en la transacción")
        
        row.stock = product.stock

    def movement_by_request(self, request_id: str) -> Movement | None:
        row = self.session.scalar(
        select(MovementRow).where(MovementRow.request_id == request_id)
        )
        if row is None:
            return None
        
        return Movement(
            id=row.id, product_id=row.product_id,
            kind=MovementType(row.kind), quantity=row.quantity,
            request_id=row.request_id,
            )
    
    def add_movement(self, movement: Movement) -> None:
        self.session.add(MovementRow(
        id=movement.id, product_id=movement.product_id,
        kind=movement.kind.value, quantity=movement.quantity,
        request_id=movement.request_id,
        ))
        
    def commit(self) -> None:
        self.session.commit()