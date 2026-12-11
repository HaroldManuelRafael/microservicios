from sqlalchemy import create_engine
from sqlalchemy.orm import DeclarativeBase, sessionmaker

from infrastructure.settings import Settings

class Base(DeclarativeBase):
    pass

def make_engine(url: str | None = None):
    return create_engine(url or Settings().database_url, pool_pre_ping=True)

def make_session_factory(engine):
    return sessionmaker(bind=engine, autoflush=False, expire_on_commit=False)