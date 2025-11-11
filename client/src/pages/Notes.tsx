import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { trpc } from "@/lib/trpc";
import { ArrowLeft, Edit, Loader2, Plus, StickyNote, Trash2 } from "lucide-react";
import { useState } from "react";
import { useLocation } from "wouter";
import { toast } from "sonner";

export default function Notes() {
  const { user, loading } = useAuth();
  const [, setLocation] = useLocation();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingNote, setEditingNote] = useState<number | null>(null);
  const [noteContent, setNoteContent] = useState("");

  const { data: activePlan } = trpc.plans.getActive.useQuery();
  const { data: notes, isLoading: notesLoading } = trpc.notes.getAll.useQuery(
    { planId: activePlan?.id },
    { enabled: !!activePlan }
  );

  const utils = trpc.useUtils();

  const createNote = trpc.notes.create.useMutation({
    onSuccess: () => {
      toast.success("Anotação criada com sucesso!");
      setIsDialogOpen(false);
      setNoteContent("");
      utils.notes.getAll.invalidate();
    },
    onError: (error) => {
      toast.error("Erro ao criar anotação: " + error.message);
    }
  });

  const updateNote = trpc.notes.update.useMutation({
    onSuccess: () => {
      toast.success("Anotação atualizada!");
      setIsDialogOpen(false);
      setEditingNote(null);
      setNoteContent("");
      utils.notes.getAll.invalidate();
    },
    onError: (error) => {
      toast.error("Erro ao atualizar anotação: " + error.message);
    }
  });

  const deleteNote = trpc.notes.delete.useMutation({
    onSuccess: () => {
      toast.success("Anotação excluída!");
      utils.notes.getAll.invalidate();
    },
    onError: (error) => {
      toast.error("Erro ao excluir anotação: " + error.message);
    }
  });

  const handleSave = () => {
    if (!noteContent.trim()) {
      toast.error("Por favor, escreva algo na anotação");
      return;
    }

    if (editingNote) {
      updateNote.mutate({
        noteId: editingNote,
        content: noteContent
      });
    } else {
      createNote.mutate({
        content: noteContent,
        planId: activePlan?.id
      });
    }
  };

  const handleEdit = (note: any) => {
    setEditingNote(note.id);
    setNoteContent(note.content);
    setIsDialogOpen(true);
  };

  const handleDelete = (noteId: number) => {
    if (confirm("Tem certeza que deseja excluir esta anotação?")) {
      deleteNote.mutate({ noteId });
    }
  };

  const handleNewNote = () => {
    setEditingNote(null);
    setNoteContent("");
    setIsDialogOpen(true);
  };

  if (loading || notesLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!user) {
    setLocation("/");
    return null;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 to-blue-50 py-8 px-4">
      <div className="container max-w-4xl mx-auto">
        {/* Header */}
        <div className="mb-6">
          <Button
            variant="ghost"
            onClick={() => setLocation("/dashboard")}
            className="mb-4"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Voltar ao Dashboard
          </Button>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <StickyNote className="w-8 h-8 text-primary" />
              <div>
                <h1 className="text-3xl font-bold">Minhas Anotações</h1>
                <p className="text-muted-foreground">
                  Registre seus pensamentos e aprendizados
                </p>
              </div>
            </div>
            <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
              <DialogTrigger asChild>
                <Button onClick={handleNewNote}>
                  <Plus className="w-4 h-4 mr-2" />
                  Nova Anotação
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>
                    {editingNote ? "Editar Anotação" : "Nova Anotação"}
                  </DialogTitle>
                  <DialogDescription>
                    Escreva suas reflexões, aprendizados ou lembretes
                  </DialogDescription>
                </DialogHeader>
                <div className="space-y-4">
                  <Textarea
                    placeholder="Digite sua anotação aqui..."
                    value={noteContent}
                    onChange={(e) => setNoteContent(e.target.value)}
                    rows={8}
                    className="resize-none"
                  />
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      onClick={() => {
                        setIsDialogOpen(false);
                        setEditingNote(null);
                        setNoteContent("");
                      }}
                      className="flex-1"
                    >
                      Cancelar
                    </Button>
                    <Button
                      onClick={handleSave}
                      disabled={createNote.isPending || updateNote.isPending}
                      className="flex-1"
                    >
                      {(createNote.isPending || updateNote.isPending) ? (
                        <>
                          <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                          Salvando...
                        </>
                      ) : (
                        "Salvar"
                      )}
                    </Button>
                  </div>
                </div>
              </DialogContent>
            </Dialog>
          </div>
        </div>

        {/* Lista de Anotações */}
        {!notes || notes.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center">
              <StickyNote className="w-16 h-16 text-muted-foreground mx-auto mb-4 opacity-50" />
              <h3 className="text-xl font-semibold mb-2">Nenhuma anotação ainda</h3>
              <p className="text-muted-foreground mb-6">
                Comece a registrar seus pensamentos e aprendizados
              </p>
              <Button onClick={handleNewNote}>
                <Plus className="w-4 h-4 mr-2" />
                Criar Primeira Anotação
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-4">
            {notes.map((note) => (
              <Card key={note.id} className="hover:shadow-md transition-shadow">
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <CardDescription>
                        {new Date(note.createdAt).toLocaleDateString('pt-BR', {
                          day: 'numeric',
                          month: 'long',
                          year: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit'
                        })}
                      </CardDescription>
                    </div>
                    <div className="flex gap-2">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleEdit(note)}
                      >
                        <Edit className="w-4 h-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleDelete(note.id)}
                        disabled={deleteNote.isPending}
                      >
                        {deleteNote.isPending ? (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                          <Trash2 className="w-4 h-4 text-destructive" />
                        )}
                      </Button>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <p className="text-base whitespace-pre-wrap leading-relaxed">
                    {note.content}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
