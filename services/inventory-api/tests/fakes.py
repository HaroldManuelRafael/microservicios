from domain.models import Movement, Product

class FakeInventoryRepository:
    def __init__(self):
        self.products: dict [str, Product] = {}
        self.movements: dict[str, Movement] = {}
        self.commits = 0
        
    def by_sku(self, sku):
        return next((p for p in self.products.values() if p.sku == sku),None)
    
    def by_id_for_update(self, product_id):
        return self.products.get(product_id)
    
    def list_products(self):
        return list(self.products.values())
    
    def add_product(self, product):
        self.products[self.products.id] = product
        
    def save_product(self, product):
        self.products[product.id] = product
        
    def movement_by_request(self, request_id):
        return self.movements.get(request_id)
    
    def add_movement(self, movement):
        self.movements[movement.request_id] = movement
        
    def commit(self):
        self.commit += 1