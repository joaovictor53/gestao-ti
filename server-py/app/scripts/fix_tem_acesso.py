from sqlalchemy.orm import Session
from app.database import get_db
from app.models import Pessoa, Usuario
import logging

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

def fix_tem_acesso():
    """
    Script para corrigir o campo tem_acesso das pessoas que já têm usuários associados.
    """
    db = next(get_db())
    try:
        # Buscar todas as pessoas que têm usuários associados
        pessoas_com_usuario = db.query(Pessoa).join(Usuario, Pessoa.id == Usuario.pessoa_id).all()
        
        count = 0
        for pessoa in pessoas_com_usuario:
            if not pessoa.tem_acesso:
                pessoa.tem_acesso = True
                count += 1
                
        if count > 0:
            db.commit()
            logger.info(f"Corrigido o campo tem_acesso para {count} pessoas.")
        else:
            logger.info("Nenhuma pessoa precisou ser corrigida.")
            
    except Exception as e:
        db.rollback()
        logger.error(f"Erro ao corrigir o campo tem_acesso: {e}")
    finally:
        db.close()

if __name__ == "__main__":
    fix_tem_acesso()