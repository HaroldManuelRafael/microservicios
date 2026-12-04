class DomainError(Exception):
    pass
class OutOfStock(DomainError):
    pass
class NotFound(DomainError):
    pass
class DuplicateSku(DomainError):
    pass
class IdempotencyConflict(DomainError):
    pass