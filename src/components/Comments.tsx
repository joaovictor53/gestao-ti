import React, { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent } from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'
import { MessageSquare, Send, Edit, Trash2 } from 'lucide-react'
import { useComentariosChamado, useCreateComentario, useUpdateComentario, useDeleteComentario } from '@/hooks/use-comentarios'
import { useToast } from '@/hooks/use-toast'

interface CommentsProps {
  chamadoId: number
}

interface CommentFormData {
  conteudo: string
}

const formatDate = (dateString: string) => {
  return new Date(dateString).toLocaleDateString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  })
}

const getInitials = (name: string) => {
  return name.split(' ').map((n: string) => n[0]).join('').toUpperCase()
}

const Comments: React.FC<CommentsProps> = ({ chamadoId }) => {
  const [newComment, setNewComment] = useState('')
  const [editingComment, setEditingComment] = useState<any>(null)
  const [editContent, setEditContent] = useState('')
  
  const { data: comentarios = [], isLoading } = useComentariosChamado(chamadoId)
  const createComentario = useCreateComentario()
  const updateComentario = useUpdateComentario()
  const deleteComentario = useDeleteComentario()
  const { toast } = useToast()

  const handleSubmitComment = (e: React.FormEvent) => {
    e.preventDefault()
    if (!newComment.trim()) return

    createComentario.mutate({
      chamado_id: chamadoId,
      conteudo: newComment.trim()
    })
    setNewComment('')
  }

  const handleEditComment = (comment: any) => {
    setEditingComment(comment)
    setEditContent(comment.conteudo)
  }

  const handleUpdateComment = () => {
    if (!editContent.trim() || !editingComment) return

    updateComentario.mutate({
      id: editingComment.id,
      conteudo: editContent.trim()
    })
    setEditingComment(null)
    setEditContent('')
  }

  const handleDeleteComment = (commentId: number) => {
    if (window.confirm('Tem certeza que deseja excluir este comentário?')) {
      deleteComentario.mutate(commentId)
    }
  }

  const handleCancelEdit = () => {
    setEditingComment(null)
    setEditContent('')
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-8">
        <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary"></div>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <MessageSquare className="h-5 w-5" />
        <h4 className="font-semibold">Comentários ({comentarios.length})</h4>
      </div>

      {/* Lista de comentários */}
      <div className="space-y-3 max-h-96 overflow-y-auto">
        {comentarios.length === 0 ? (
          <div className="text-center py-6 text-muted-foreground">
            <MessageSquare className="h-8 w-8 mx-auto mb-2 opacity-50" />
            <p>Nenhum comentário ainda.</p>
            <p className="text-sm">Seja o primeiro a comentar!</p>
          </div>
        ) : (
          comentarios.map((comentario: any) => (
            <Card key={comentario.id} className="p-4">
              <div className="flex items-start gap-3">
                <Avatar className="h-8 w-8">
                  <AvatarFallback className="bg-primary text-primary-foreground text-xs">
                    {getInitials(comentario.usuario?.nome || 'Usuario')}
                  </AvatarFallback>
                </Avatar>
                
                <div className="flex-1 space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="font-medium text-sm">
                        {comentario.usuario?.nome || 'Usuário'}
                      </span>
                      {comentario.usuario?.is_admin && (
                        <Badge variant="secondary" className="text-xs">
                          Admin
                        </Badge>
                      )}
                      <span className="text-xs text-muted-foreground">
                        {formatDate(comentario.created_at)}
                      </span>
                    </div>
                    
                    <div className="flex gap-1">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleEditComment(comentario)}
                        className="h-6 w-6 p-0"
                      >
                        <Edit className="h-3 w-3" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleDeleteComment(comentario.id)}
                        className="h-6 w-6 p-0 text-destructive hover:text-destructive"
                      >
                        <Trash2 className="h-3 w-3" />
                      </Button>
                    </div>
                  </div>
                  
                  {editingComment?.id === comentario.id ? (
                    <div className="space-y-2">
                      <Textarea
                        value={editContent}
                        onChange={(e) => setEditContent(e.target.value)}
                        className="min-h-[60px] text-sm"
                        placeholder="Editar comentário..."
                      />
                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          onClick={handleUpdateComment}
                          disabled={!editContent.trim() || updateComentario.isPending}
                        >
                          Salvar
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={handleCancelEdit}
                        >
                          Cancelar
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <p className="text-sm text-muted-foreground whitespace-pre-wrap">
                      {comentario.conteudo}
                    </p>
                  )}
                  
                  {comentario.updated_at && comentario.updated_at !== comentario.created_at && (
                    <p className="text-xs text-muted-foreground italic">
                      Editado em {formatDate(comentario.updated_at)}
                    </p>
                  )}
                </div>
              </div>
            </Card>
          ))
        )}
      </div>

      <Separator />

      {/* Formulário para novo comentário */}
      <form onSubmit={handleSubmitComment} className="space-y-3">
        <Textarea
          value={newComment}
          onChange={(e) => setNewComment(e.target.value)}
          placeholder="Adicione um comentário..."
          className="min-h-[80px]"
          disabled={createComentario.isPending}
        />
        <div className="flex justify-end">
          <Button
            type="submit"
            disabled={!newComment.trim() || createComentario.isPending}
            className="gap-2"
          >
            <Send className="h-4 w-4" />
            {createComentario.isPending ? 'Enviando...' : 'Comentar'}
          </Button>
        </div>
      </form>
    </div>
  )
}

export default Comments