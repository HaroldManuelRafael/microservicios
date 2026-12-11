from decimal import Decimal

from domain.models import MovementType
from pydantic import BaseModel, ConfigDict, Field


class ProductCreate(BaseModel):
    sku: str = Field(min_length=1, max_length=60)
    name: str = Field(min_length=1, max_length=180)
    price: Decimal = Field(ge=0, decimal_places=2)


class ProductOut(BaseModel):
    id: str
    sku: str
    name: str
    price: Decimal
    stock: int
    model_config = ConfigDict(from_attributes=True)


class MovementCreate(BaseModel):
    product_id: str
    kind: MovementType
    quantity: int = Field(gt=0)
    request_id: str = Field(min_length=1, max_length=120)


class MovementOut(BaseModel):
    id: str
    product_id: str
    kind: MovementType
    quantity: int
    request_id: str
    model_config = ConfigDict(from_attributes=True)
