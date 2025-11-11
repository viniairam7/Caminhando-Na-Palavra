import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress as ProgressBar } from "@/components/ui/progress";
import { trpc } from "@/lib/trpc";
import { ArrowLeft, Award, BookOpen, Calendar, CheckCircle2, Heart, Loader2, TrendingUp } from "lucide-react";
import { useLocation } from "wouter";

export default function Progress() {
  const { user, loading } = useAuth();
  const [, setLocation] = useLocation();

  const { data: activePlan } = trpc.plans.getActive.useQuery();
  const { data: stats, isLoading: statsLoading } = trpc.progress.getStats.useQuery(
    { planId: activePlan?.id || 0 },
    { enabled: !!activePlan }
  );
  const { data: progress, isLoading: progressLoading } = trpc.progress.getByPlan.useQuery(
    { planId: activePlan?.id || 0 },
    { enabled: !!activePlan }
  );

  if (loading || statsLoading || progressLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!user || !activePlan) {
    setLocation("/dashboard");
    return null;
  }

  const completedStudies = progress?.filter(p => p.type === "study" && p.completed === 1) || [];
  const completedDevotionals = progress?.filter(p => p.type === "devotional" && p.completed === 1) || [];
  
  const daysActive = Math.floor(
    (new Date().getTime() - new Date(activePlan.startDate).getTime()) / (1000 * 60 * 60 * 24)
  );

  const progressPercentage = stats?.percentage || 0;
  const isCompleted = activePlan.status === "completed";

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 to-blue-50 py-8 px-4">
      <div className="container max-w-6xl mx-auto">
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
          <div className="flex items-center gap-3">
            <TrendingUp className="w-8 h-8 text-primary" />
            <div>
              <h1 className="text-3xl font-bold">Seu Progresso</h1>
              <p className="text-muted-foreground">
                Acompanhe sua jornada espiritual
              </p>
            </div>
          </div>
        </div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {/* Progresso Geral */}
          <Card className="md:col-span-2 lg:col-span-3">
            <CardHeader>
              <CardTitle className="text-2xl">Progresso Geral</CardTitle>
              <CardDescription>
                {activePlan.theme}
                {activePlan.customTheme && ` - ${activePlan.customTheme}`}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span className="font-medium">Conclusão do Plano</span>
                  <span className="text-2xl font-bold text-primary">{progressPercentage}%</span>
                </div>
                <ProgressBar value={progressPercentage} className="h-4" />
              </div>
              
              {isCompleted && (
                <div className="p-4 bg-green-50 border-2 border-green-500 rounded-lg">
                  <div className="flex items-center gap-3">
                    <Award className="w-8 h-8 text-green-600" />
                    <div>
                      <p className="font-bold text-green-900">Parabéns! Plano Concluído! 🎉</p>
                      <p className="text-sm text-green-700">
                        Você completou sua jornada de {activePlan.weeksDuration} semanas!
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Estatísticas */}
          <Card>
            <CardHeader>
              <div className="flex items-center gap-2">
                <BookOpen className="w-5 h-5 text-purple-600" />
                <CardTitle>Estudos Semanais</CardTitle>
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-center">
                <div className="text-4xl font-bold text-purple-600 mb-2">
                  {stats?.completedStudies || 0}
                </div>
                <p className="text-muted-foreground">
                  de {stats?.totalStudies || 0} concluídos
                </p>
                <ProgressBar 
                  value={((stats?.completedStudies || 0) / (stats?.totalStudies || 1)) * 100} 
                  className="mt-4 h-2"
                />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <div className="flex items-center gap-2">
                <Heart className="w-5 h-5 text-blue-600" />
                <CardTitle>Devocionais Diários</CardTitle>
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-center">
                <div className="text-4xl font-bold text-blue-600 mb-2">
                  {stats?.completedDevotionals || 0}
                </div>
                <p className="text-muted-foreground">
                  de {stats?.totalDevotionals || 0} concluídos
                </p>
                <ProgressBar 
                  value={((stats?.completedDevotionals || 0) / (stats?.totalDevotionals || 1)) * 100} 
                  className="mt-4 h-2"
                />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <div className="flex items-center gap-2">
                <Calendar className="w-5 h-5 text-indigo-600" />
                <CardTitle>Dias Ativos</CardTitle>
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-center">
                <div className="text-4xl font-bold text-indigo-600 mb-2">
                  {daysActive}
                </div>
                <p className="text-muted-foreground">
                  dias na jornada
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Histórico de Estudos */}
          <Card className="md:col-span-2 lg:col-span-3">
            <CardHeader>
              <CardTitle>Estudos Concluídos</CardTitle>
              <CardDescription>
                Histórico dos seus estudos semanais
              </CardDescription>
            </CardHeader>
            <CardContent>
              {completedStudies.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  <BookOpen className="w-12 h-12 mx-auto mb-3 opacity-50" />
                  <p>Nenhum estudo concluído ainda</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {completedStudies.map((item) => (
                    <div
                      key={item.id}
                      className="flex items-center justify-between p-4 bg-green-50 border border-green-200 rounded-lg"
                    >
                      <div className="flex items-center gap-3">
                        <CheckCircle2 className="w-5 h-5 text-green-600" />
                        <div>
                          <p className="font-medium">Estudo concluído</p>
                          <p className="text-sm text-muted-foreground">
                            {item.completedAt && new Date(item.completedAt).toLocaleDateString('pt-BR', {
                              day: 'numeric',
                              month: 'long',
                              year: 'numeric'
                            })}
                          </p>
                        </div>
                      </div>
                      {item.learnings && (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => {
                            // Mostrar detalhes em um toast ou modal
                            alert(`Aprendizados:\n${item.learnings}\n\nDesafios:\n${item.challenges || 'Nenhum'}\n\nAplicação:\n${item.applied || 'Nenhuma'}`);
                          }}
                        >
                          Ver Reflexões
                        </Button>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Sequência de Devocionais */}
          <Card className="md:col-span-2 lg:col-span-3">
            <CardHeader>
              <CardTitle>Consistência nos Devocionais</CardTitle>
              <CardDescription>
                Últimos 7 dias
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex gap-2 justify-center">
                {Array.from({ length: 7 }).map((_, i) => {
                  const dayDate = new Date();
                  dayDate.setDate(dayDate.getDate() - (6 - i));
                  
                  // Verificar se há devocional concluído neste dia
                  const hasDevotional = completedDevotionals.some(d => {
                    if (!d.completedAt) return false;
                    const completedDate = new Date(d.completedAt);
                    return completedDate.toDateString() === dayDate.toDateString();
                  });

                  return (
                    <div key={i} className="flex flex-col items-center gap-2">
                      <div
                        className={`w-12 h-12 rounded-full flex items-center justify-center ${
                          hasDevotional
                            ? 'bg-green-500 text-white'
                            : 'bg-gray-200 text-gray-400'
                        }`}
                      >
                        {hasDevotional ? (
                          <CheckCircle2 className="w-6 h-6" />
                        ) : (
                          <span className="text-xl">·</span>
                        )}
                      </div>
                      <span className="text-xs text-muted-foreground">
                        {dayDate.toLocaleDateString('pt-BR', { weekday: 'short' })}
                      </span>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
