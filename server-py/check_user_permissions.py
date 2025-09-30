import sqlite3
import json

def check_user_permissions():
    conn = sqlite3.connect('app/database.db')
    cursor = conn.cursor()
    
    # Listar todas as tabelas
    cursor.execute("SELECT name FROM sqlite_master WHERE type='table';")
    tables = cursor.fetchall()
    
    print('=== TABELAS DISPONÍVEIS ===')
    for table in tables:
        print(f'- {table[0]}')
    
    # Tentar encontrar a tabela de usuários
    user_tables = [t[0] for t in tables if 'user' in t[0].lower() or 'usuario' in t[0].lower()]
    
    if user_tables:
        print(f'\n=== TABELAS DE USUÁRIOS ENCONTRADAS ===')
        for table in user_tables:
            print(f'- {table}')
            
            # Verificar estrutura da tabela
            cursor.execute(f"PRAGMA table_info({table});")
            columns = cursor.fetchall()
            print(f'  Colunas: {[col[1] for col in columns]}')
            
            # Buscar Maria Santos
            try:
                cursor.execute(f"SELECT * FROM {table} WHERE email LIKE '%maria.santos%' OR nome LIKE '%Maria Santos%';")
                users = cursor.fetchall()
                
                if users:
                    print(f'  Usuários encontrados: {len(users)}')
                    for user in users:
                        print(f'    {user}')
                else:
                    print('  Nenhum usuário Maria Santos encontrado')
            except Exception as e:
                print(f'  Erro ao buscar usuário: {e}')
    
    conn.close()

if __name__ == "__main__":
    check_user_permissions()