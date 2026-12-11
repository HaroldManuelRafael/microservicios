"""create initial inventory tables
Revision ID: 0001_inventory
Revises:
"""
import sqlalchemy as sa
from alembic import op

revision = "0001_inventory"
down_revision = None
branch_labels = None
depends_on = None

def upgrade() -> None:
    op.create_table(
        "products",
        sa.Column("id", sa.String(36), primary_key=True),
        sa.Column("sku", sa.String(60), nullable=False),
        sa.Column("name", sa.String(180), nullable=False),
        sa.Column("price", sa.Numeric(14, 2), nullable=False),
        sa.Column("stock", sa.Integer(), nullable=False),
        sa.CheckConstraint("stock >= 0", name="ck_products_stock"),
        sa.CheckConstraint("price >= 0", name="ck_products_price"),
    )
    op.create_index("ix_products_sku", "products", ["sku"], unique=True)
    op.create_table(
        "movements",
        sa.Column("id", sa.String(36), primary_key=True),
        sa.Column("product_id", sa.String(36), sa.ForeignKey("products.id"), nullable=False),
        sa.Column("kind", sa.String(3), nullable=False),
        sa.Column("quantity", sa.Integer(), nullable=False),
        sa.Column("request_id", sa.String(120), nullable=False, unique=True),
        sa.CheckConstraint("quantity > 0", name="ck_movements_quantity"),
        sa.CheckConstraint("kind IN ('IN', 'OUT')", name="ck_movements_kind"),
    )
    op.create_index("ix_movements_product_id", "movements", ["product_id"])

def downgrade() -> None:
    op.drop_table("movements")
    op.drop_table("products")