from decimal import Decimal
import pytest
from application.use_cases import CreateProduct, ListProducts, RegisterMovement
from domain.errors import DuplicateSku, IdempotencyConflict, NotFound, OutOfStock
from domain.models import MovementType
from fakes import FakeInventoryRepository

def test_create_and_list_product():
    repo = FakeInventoryRepository()
    product = CreateProduct(repo).execute(" a1 ", "Teclado", Decimal("85.50"))
    assert product.sku == "A1"
    assert ListProducts(repo).execute() == [product]
    assert repo.commits == 1
    
def test_duplicate_sku_is_rejected():
    repo = FakeInventoryRepository()
    use_case = CreateProduct(repo)
    use_case.execute("A1", "Teclado", Decimal("85"))
    with pytest.raises(DuplicateSku):
        use_case.execute(" a1 ", "Otro", Decimal("90"))

def test_movement_and_idempotent_retry():
    repo = FakeInventoryRepository()
    product = CreateProduct(repo).execute("A1", "Teclado", Decimal("85"))
    command = RegisterMovement(repo)
    first = command.execute(product.id, MovementType.IN, 10, "req-1")
    repeated = command.execute(product.id, MovementType.IN, 10, "req-1")
    assert first == repeated
    assert repo.products[product.id].stock == 10
    assert repo.commits == 2

def test_request_id_cannot_be_reused_with_other_quantity():
    repo = FakeInventoryRepository()
    product = CreateProduct(repo).execute("A1", "Teclado", Decimal("85"))
    command = RegisterMovement(repo)
    command.execute(product.id, MovementType.IN, 10, "req-1")
    with pytest.raises(IdempotencyConflict):
        command.execute(product.id, MovementType.IN, 11, "req-1")

def test_outgoing_request_rejects_insufficient_stock():
    repo = FakeInventoryRepository()
    product = CreateProduct(repo).execute("A1", "Teclado", Decimal("85"))
    with pytest.raises(OutOfStock):
        RegisterMovement(repo).execute(product.id, MovementType.OUT, 1, "req-out")

def test_movement_requires_existing_product():
    repo = FakeInventoryRepository()
    with pytest.raises(NotFound):
        RegisterMovement(repo).execute("missing", MovementType.IN, 3, "req-3")