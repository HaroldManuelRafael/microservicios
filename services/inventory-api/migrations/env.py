
from alembic import context
from infrastructure.db import Base
from infrastructure.settings import Settings
from sqlalchemy import create_engine, pool

from infrastructure import tables  # noqa: F401

config = context.config
settings = Settings()

target_metadata = Base.metadata

arguments = context.get_x_argument(as_dictionary=True)
environment = arguments.get("env", "development")

if environment == "test":
    database_url = settings.test_database_url

    if not database_url:
        raise RuntimeError("TEST_DATABASE_URL no configurada")

    if database_url == settings.database_url:
        raise RuntimeError(
            "La base de datos TEST no puede ser la misma que desarrollo"
        )

elif environment == "development":
    database_url = settings.database_url

else:
    raise ValueError(f"Entorno no soportado: {environment}")


def run_migrations_offline() -> None:
    context.configure(
        url=database_url,
        target_metadata=target_metadata,
        literal_binds=True,
        dialect_opts={"paramstyle": "named"},
    )

    with context.begin_transaction():
        context.run_migrations()


def run_migrations_online() -> None:
    engine = create_engine(
        database_url,
        poolclass=pool.NullPool,
    )

    try:
        with engine.connect() as connection:
            context.configure(
                connection=connection,
                target_metadata=target_metadata,
            )

            with context.begin_transaction():
                context.run_migrations()
    finally:
        engine.dispose()


if context.is_offline_mode():
    run_migrations_offline()
else:
    run_migrations_online()