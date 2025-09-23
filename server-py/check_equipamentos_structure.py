from sqlalchemy import create_engine, text
import os
from dotenv import load_dotenv

load_dotenv()

DATABASE_URL = os.getenv("DATABASE_URL")
engine = create_engine(DATABASE_URL)

with engine.connect() as conn:
    result = conn.execute(text("SELECT column_name, data_type FROM information_schema.columns WHERE table_name = 'equipamentos' ORDER BY ordinal_position;"))
    print("Colunas da tabela equipamentos:")
    for row in result:
        print(f'{row[0]}: {row[1]}')