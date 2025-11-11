import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { trpc } from "@/lib/trpc";
import { ArrowLeft, CheckCircle2, Heart, Loader2 } from "lucide-react";
import { useLocation, useParams } from "wouter";
import { toast } from "sonner";

export default function DevotionalView() {
  const { devotionalId } = useParams<{ devotionalId: string }>();
  const { user, loading } = useAuth();
  const [, setLocation] = useLocation();

  const { data: activePlan } = trpc.plans.getActive.useQuery();
  
  // Buscar devocional de hoje para comparação
  const { data: todayDevotional } = trpc.devotionals.getToday.useQuery();
  
  const { data: progress } = trpc.progress.getByPlan.useQuery(
    { planId: activePlan?.id || 0 },
    { enabled: !!activePlan }
  );

  const markComplete = trpc.progress.markDevotionalComplete.useMutation({
    onSuccess: () => {
      toast.success("Devocional concluído! 🙏");
      utils.progress.getByPlan.invalidate();
    },
    onError: (error) => {
      toast.error("Erro ao marcar devocional: " + error.message);
    }
  });

  const utils = trpc.useUtils();

  const handleComplete = () => {
    if (!activePlan || !todayDevotional) return;
    markComplete.mutate({
      planId: activePlan.id,
      devotionalId: todayDevotional.id
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!user || !activePlan || !todayDevotional) {
    setLocation("/dashboard");
    return null;
  }

  const isCompleted = progress?.some(
    p => p.devotionalId === todayDevotional.id && p.completed === 1
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 to-blue-50 py-8 px-4">
      <div className="container max-w-3xl mx-auto">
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
          <div className="flex items-center gap-3 mb-2">
            <Heart className="w-8 h-8 text-primary" />
            <h1 className="text-3xl font-bold">Devocional de Hoje</h1>
          </div>
          <p className="text-muted-foreground">
            {new Date().toLocaleDateString('pt-BR', { 
              weekday: 'long', 
              day: 'numeric', 
              month: 'long',
              year: 'numeric'
            })}
          </p>
        </div>

        <div className="space-y-6">
          {/* Status */}
          {isCompleted && (
            <Card className="border-green-500 bg-green-50">
              <CardContent className="py-4">
                <div className="flex items-center gap-2 text-green-700">
                  <CheckCircle2 className="w-5 h-5" />
                  <span className="font-medium">Devocional concluído hoje!</span>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Versículo */}
          <Card className="border-2 border-primary">
            <CardHeader>
              <CardTitle className="text-primary text-xl">
                {todayDevotional.verseReference}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <blockquote className="text-lg leading-relaxed italic border-l-4 border-primary pl-4">
                {todayDevotional.verse}
              </blockquote>
            </CardContent>
          </Card>

          {/* Explicação */}
          <Card>
            <CardHeader>
              <CardTitle>Reflexão</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-base leading-relaxed whitespace-pre-wrap">
                {todayDevotional.explanation}
              </p>
            </CardContent>
          </Card>

          {/* Oração */}
          <Card className="bg-purple-50 border-purple-200">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Heart className="w-5 h-5 text-purple-600" />
                Oração Guiada
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-base leading-relaxed whitespace-pre-wrap italic">
                {todayDevotional.prayer}
              </p>
            </CardContent>
          </Card>

          {/* Aplicação Prática */}
          <Card className="bg-blue-50 border-blue-200">
            <CardHeader>
              <CardTitle className="text-blue-900">Aplicação Prática para Hoje</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-base leading-relaxed whitespace-pre-wrap">
                {todayDevotional.practicalApplication}
              </p>
            </CardContent>
          </Card>

          {/* Botão de Conclusão */}
          {!isCompleted && (
            <Card>
              <CardContent className="py-6">
                <Button
                  onClick={handleComplete}
                  disabled={markComplete.isPending}
                  size="lg"
                  className="w-full"
                >
                  {markComplete.isPending ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Salvando...
                    </>
                  ) : (
                    <>
                      <CheckCircle2 className="w-4 h-4 mr-2" />
                      Marcar como Lido
                    </>
                  )}
                </Button>
              </CardContent>
            </Card>
          )}

          {/* Mensagem de Encorajamento */}
          <Card className="bg-gradient-to-r from-purple-100 to-blue-100">
            <CardContent className="py-6 text-center">
              <p className="text-base font-medium text-gray-700">
                "Que este dia seja abençoado e que você possa viver à luz desta Palavra!"
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
