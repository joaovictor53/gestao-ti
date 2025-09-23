from app.database import engine
from sqlalchemy import text

with engine.connect() as conn:
    try:
        # Verificar se existem usuários
        result = conn.execute(text("SELECT COUNT(*) as total FROM usuarios"))
        total_users = result.fetchone()[0]
        print(f'Total de usuários: {total_users}')
        
        if total_users > 0:
            # Mostrar alguns usuários
            result = conn.execute(text("SELECT id, nome, email, tipo FROM usuarios LIMIT 5"))
            print('\nUsuários encontrados:')
            for row in result:
                print(f'ID: {row[0]}, Nome: {row[1]}, Email: {row[2]}, Tipo: {row[3]}')
        else:
            print('\nNenhum usuário encontrado na base de dados!')
            
        # Verificar departamentos
        result = conn.execute(text("SELECT COUNT(*) as total FROM departamentos"))
        total_depts = result.fetchone()[0]
        print(f'\nTotal de departamentos: {total_depts}')
        
    except Exception as e:
        print(f'Erro ao consultar dados: {e}')