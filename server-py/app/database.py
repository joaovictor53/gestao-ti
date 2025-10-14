import os
from dotenv import load_dotenv
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker, declarative_base

load_dotenv()  # Carregar variáveis do arquivo .env

DATABASE_URL = os.getenv("DATABASE_URL", "sqlite:///./app/database.db")
if not DATABASE_URL:
    raise RuntimeError("DATABASE_URL não definido no .env")

engine = create_engine(DATABASE_URL, pool_pre_ping=True)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()

# Dependência para FastAPI
from typing import Generator

def get_db() -> Generator:
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

# Funções para gerenciar tabelas
def create_tables():
    """Cria todas as tabelas no banco de dados"""
    from app.models import Base
    Base.metadata.create_all(bind=engine)

def drop_tables():
    """Remove todas as tabelas do banco de dados"""
    from app.models import Base
    Base.metadata.drop_all(bind=engine)