from decimal import Decimal
from uuid import uuid4
from application.ports import InventoryRepository
from domain.errors import DuplicateSku, IdempotencyConflict, NotFound
from domain.models import Movement, MovementType, Product

class CreateProduct:
    def __init__(self, repo: InventoryRepository):
        self.repo = repo

    def execute(self, sku: str, name: str, price: Decimal) -> Product:
        product = Product(id=str(uuid4()), sku=sku, name=name, price=price)
        if self.repo.by_sku(product.sku):
            raise DuplicateSku("SKU ya registrado")
        
        self.repo.add_product(product)
        self.repo.commit()
        
        return product


class ListProducts:
    def __init__(self, repo: InventoryRepository):
        self.repo = repo

    def execute(self) -> list[Product]:
        return self.repo.list_products()


class RegisterMovement:
    def __init__(self, repo: InventoryRepository):
        self.repo = repo
    def execute(self, product_id: str, kind: MovementType, quantity: int, request_id: str) -> Movement:
        if not request_id.strip():
            from inventory_api.domain.errors import DomainError
            raise DomainError("request_id es obligatorio")
        
        existing = self.repo.movement_by_request(request_id)
        
        if existing:
            if (existing.product_id, existing.kind, existing.quantity) != (product_id, kind, quantity):
                raise IdempotencyConflict("request_id reutilizado con datos diferentes")
            
            return existing
        
        product = self.repo.by_id_for_update(product_id)
        
        if not product:
            raise NotFound("Producto no encontrado")
        
        product.apply(kind, quantity)
        
        movement = Movement(
            id=str(uuid4()), product_id=product_id, kind=kind,
            quantity=quantity, request_id=request_id,
        )
        self.repo.save_product(product)
        self.repo.add_movement(movement)
        self.repo.commit()
        return movement