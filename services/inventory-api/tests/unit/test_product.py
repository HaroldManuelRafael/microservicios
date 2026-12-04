from decimal import Decimal
import pytest
from inventory_api.domain.errors import DomainError, OutOfStock
from inventory_api.domain.models import MovementType, Product

def test_product_normalizes_and_initializes_stock():
    product = Product(id="p1", sku=" ab-1 ", name="Mouse ", price=Decimal("19.90"))
    assert (product.sku, product.name, product.stock) == ("AB-1", "Mouse", 0)

def test_product_rejects_negative_price():
    with pytest.raises(DomainError):
        Product(id="p1", sku="X", name="Test", price=Decimal("-1"))

def test_outgoing_movement_cannot_make_stock_negative():
    product = Product(id="p1", sku="X", name="Test", price=Decimal("10"), stock=4)
    with pytest.raises(OutOfStock):
        product.apply(MovementType.OUT, 5)
    assert product.stock == 4

def test_incoming_movement_increases_stock():
    product = Product(id="p1", sku="X", name="Test", price=Decimal("10"))
    product.apply(MovementType.IN, 7)
    assert product.stock == 7