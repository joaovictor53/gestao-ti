import { useEffect } from 'react'
import { useGlobalConfirm, setGlobalConfirmFunction } from '@/contexts/ConfirmContext'

const ConfirmInitializer = () => {
  const { confirm } = useGlobalConfirm()

  useEffect(() => {
    setGlobalConfirmFunction(confirm)
  }, [confirm])

  return null
}

export default ConfirmInitializer