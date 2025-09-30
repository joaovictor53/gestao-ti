#!/usr/bin/env python3
"""
Adiciona ON DELETE CASCADE em todas as constraints de chave estrangeira que referenciam usuarios(id)
Banco: PostgreSQL (DATABASE_URL em .env)
"""
import sys
import os
from typing import List, Dict

sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from sqlalchemy import text
from app.database import engine

QUERY_FKS_TO_USUARIOS = text(
    """
    SELECT
        tc.constraint_name,
        tc.table_schema,
        tc.table_name,
        kcu.column_name,
        ccu.table_name AS foreign_table_name,
        ccu.column_name AS foreign_column_name
    FROM information_schema.table_constraints AS tc
    JOIN information_schema.key_column_usage AS kcu
      ON tc.constraint_name = kcu.constraint_name AND tc.table_schema = kcu.table_schema
    JOIN information_schema.constraint_column_usage AS ccu
      ON ccu.constraint_name = tc.constraint_name AND ccu.table_schema = tc.table_schema
    WHERE tc.constraint_type = 'FOREIGN KEY'
      AND ccu.table_name = 'usuarios'
      AND ccu.column_name = 'id'
      AND tc.table_schema = 'public'
    ORDER BY tc.table_name, kcu.column_name;
    """
)

CHECK_IS_CASCADE = text(
    """
    SELECT conname AS constraint_name,
           conrelid::regclass AS table_name,
           pg_get_constraintdef(pg_constraint.oid) AS definition
    FROM pg_constraint
    WHERE contype = 'f'
      AND conname = :constraint_name;
    """
)

ALTER_DROP = "ALTER TABLE \"{schema}\".\"{table}\" DROP CONSTRAINT \"{name}\";"
ALTER_ADD_CASCADE = (
    "ALTER TABLE \"{schema}\".\"{table}\" "
    "ADD CONSTRAINT \"{name}\" FOREIGN KEY (\"{column}\") "
    "REFERENCES \"{f_table}\"(\"{f_column}\") ON DELETE CASCADE;"
)

def get_fk_constraints(conn) -> List[Dict[str, str]]:
    rows = conn.execute(QUERY_FKS_TO_USUARIOS).mappings().all()
    return [dict(r) for r in rows]


def is_already_cascade(conn, constraint_name: str) -> bool:
    row = conn.execute(CHECK_IS_CASCADE, {"constraint_name": constraint_name}).mappings().first()
    if not row:
        return False
    definition = row["definition"] or ""
    return "ON DELETE CASCADE" in definition.upper()


def apply_on_delete_cascade():
    try:
        with engine.begin() as conn:
            fks = get_fk_constraints(conn)
            if not fks:
                print("ℹ️ Nenhuma FK encontrada referenciando usuarios(id) no schema public.")
                return True

            updated = 0
            skipped = 0

            for fk in fks:
                name = fk["constraint_name"]
                schema = fk["table_schema"]
                table = fk["table_name"]
                column = fk["column_name"]
                f_table = fk["foreign_table_name"]
                f_column = fk["foreign_column_name"]

                if is_already_cascade(conn, name):
                    print(f"➡️ {table}.{column} já está com ON DELETE CASCADE (constraint: {name})")
                    skipped += 1
                    continue

                drop_sql = ALTER_DROP.format(schema=schema, table=table, name=name)
                add_sql = ALTER_ADD_CASCADE.format(
                    schema=schema, table=table, name=name, column=column, f_table=f_table, f_column=f_column
                )

                conn.execute(text(drop_sql))
                conn.execute(text(add_sql))
                updated += 1
                print(f"✅ ON DELETE CASCADE aplicado: {table}.{column} -> {f_table}.{f_column} (constraint: {name})")

            print(f"\nResumo: {updated} constraints atualizadas, {skipped} já estavam com CASCADE.")
        return True
    except Exception as e:
        print(f"❌ Erro ao aplicar ON DELETE CASCADE: {e}")
        return False


if __name__ == "__main__":
    print("🔧 Aplicando ON DELETE CASCADE para FKs que referenciam usuarios(id)...")
    ok = apply_on_delete_cascade()
    if ok:
        print("✅ Operação concluída.")
    else:
        print("❌ Operação falhou.")