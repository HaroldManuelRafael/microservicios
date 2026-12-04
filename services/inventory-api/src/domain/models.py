from dataclasses import dataclass
from decimal import Decimal
from enum import Enum
from inventory_api.domain.errors import DomainError, OutOfStock

class MovementType(str, Enum):
    IN = "IN"
    OUT = "OUT"
    
@dataclass
class Product:
    id: str
    sku: str
    name: str
    price: Decimal
    stock: int = 0
    
    def __post_init__(self) -> None:
        self.sku = self.sku.strip().upper()
        self.name = self.name.strip()
                
        if not self.sku or not self.name:
            raise DomainError("SKU y nombre son obligatorios")

        if self.price < 0 or self.stock < 0:
            raise DomainError("Precio y stock deben ser no negativos")

    def apply(self, kind: MovementType, quantity: int) -> None:
        if quantity <= 0:
            raise DomainError("La cantidad debe ser positiva")
        
        if kind == MovementType.OUT and quantity > self.stock:
            raise OutOfStock("Stock insuficiente")
        
        self.stock += quantity if kind == MovementType.IN else -quantity

@dataclass(frozen=True)
class Movement:
    id: str
    product_id: str
    kind: MovementType
    quantity: int
    request_id: str