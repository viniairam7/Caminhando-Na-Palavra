import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { trpc } from "@/lib/trpc";
import { BookOpen, Calendar, CheckCircle2, Heart, Loader2, Plus, Settings } from "lucide-react";
import { useEffect } from "react";
import { useLocation } from "wouter";

export default function Dashboard() {
  const { user, loading } = useAuth();
  const [, setLocation] = useLocation();

  const { data: profile } = trpc.profile.get.useQuery();
  const { data: activePlan, isLoading: planLoading } = trpc.plans.getActive.useQuery();
  const { data: stats, isLoading: statsLoading } = trpc.progress.getStats.useQuery(
    { planId: activePlan?.id || 0 },
    { enabled: !!activePlan }
  );
  const { data: todayDevotional } = trpc.devotionals.getToday.useQuery();

  useEffect(() => {
    if (!loading && !user) {
      setLocation("/");
    } else if (!loading && user && !profile) {
      setLocation("/onboarding");
    } else if (!loading && user && profile && !activePlan && !planLoading) {
      setLocation("/select-plan");
    }
  }, [loading, user, profile, activePlan, planLoading, setLocation]);

  if (loading || planLoading || !activePlan) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  const currentWeek = activePlan.completedWeeks + 1;
  const progressPercentage = stats?.percentage || 0;

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 to-blue-50">
      {/* Header */}
      <div className="bg-white border-b shadow-sm">
        <div className="container mx-auto px-4 py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Olá, {user?.name}! 👋</h1>
              <p className="text-muted-foreground mt-1">
                Continue sua jornada espiritual
              </p>
            </div>
            <Button
              variant="outline"
              size="icon"
              onClick={() => setLocation("/settings")}
            >
              <Settings className="w-5 h-5" />
            </Button>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {/* Plano Atual */}
          <Card className="md:col-span-2 lg:col-span-3">
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="text-2xl">Seu Plano Atual</CardTitle>
                  <CardDescription className="text-base mt-1">
                    {activePlan.theme}
                    {activePlan.customTheme && ` - ${activePlan.customTheme}`}
                  </CardDescription>
                </div>
                <Button
                  variant="outline"
                  onClick={() => setLocation("/plans")}
                >
                  Ver Todos os Planos
                </Button>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="font-medium">Progresso Geral</span>
                  <span className="text-muted-foreground">{progressPercentage}%</span>
                </div>
                <Progress value={progressPercentage} className="h-3" />
              </div>
              
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-4">
                <div className="text-center p-4 bg-purple-50 rounded-lg">
                  <div className="text-2xl font-bold text-purple-600">
                    {stats?.completedStudies || 0}/{stats?.totalStudies || 0}
                  </div>
                  <div className="text-sm text-muted-foreground mt-1">Estudos</div>
                </div>
                <div className="text-center p-4 bg-blue-50 rounded-lg">
                  <div className="text-2xl font-bold text-blue-600">
                    {stats?.completedDevotionals || 0}/{stats?.totalDevotionals || 0}
                  </div>
                  <div className="text-sm text-muted-foreground mt-1">Devocionais</div>
                </div>
                <div className="text-center p-4 bg-indigo-50 rounded-lg">
                  <div className="text-2xl font-bold text-indigo-600">
                    Semana {currentWeek}
                  </div>
                  <div className="text-sm text-muted-foreground mt-1">Atual</div>
                </div>
                <div className="text-center p-4 bg-green-50 rounded-lg">
                  <div className="text-2xl font-bold text-green-600">
                    {stats?.weeksRemaining || 0}
                  </div>
                  <div className="text-sm text-muted-foreground mt-1">Restantes</div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Devocional de Hoje */}
          <Card className="md:col-span-2">
            <CardHeader>
              <div className="flex items-center gap-2">
                <Heart className="w-5 h-5 text-primary" />
                <CardTitle>Devocional de Hoje</CardTitle>
              </div>
              <CardDescription>
                {new Date().toLocaleDateString('pt-BR', { 
                  weekday: 'long', 
                  day: 'numeric', 
                  month: 'long' 
                })}
              </CardDescription>
            </CardHeader>
            <CardContent>
              {todayDevotional ? (
                <div className="space-y-4">
                  <div className="p-4 bg-primary/5 rounded-lg border border-primary/20">
                    <p className="text-sm font-semibold text-primary mb-2">
                      {todayDevotional.verseReference}
                    </p>
                    <p className="text-sm italic">
                      "{todayDevotional.verse.substring(0, 150)}..."
                    </p>
                  </div>
                  <Button
                    className="w-full"
                    onClick={() => setLocation(`/devotional/${todayDevotional.id}`)}
                  >
                    Ler Devocional Completo
                  </Button>
                </div>
              ) : (
                <div className="text-center py-8 text-muted-foreground">
                  <p>Nenhum devocional disponível para hoje</p>
                  <Button
                    variant="outline"
                    className="mt-4"
                    onClick={() => setLocation("/devotionals")}
                  >
                    Ver Todos os Devocionais
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Estudo da Semana */}
          <Card>
            <CardHeader>
              <div className="flex items-center gap-2">
                <BookOpen className="w-5 h-5 text-primary" />
                <CardTitle>Estudo da Semana</CardTitle>
              </div>
              <CardDescription>Semana {currentWeek}</CardDescription>
            </CardHeader>
            <CardContent>
              <Button
                className="w-full"
                onClick={() => setLocation(`/study/${currentWeek}`)}
              >
                <BookOpen className="w-4 h-4 mr-2" />
                Acessar Estudo
              </Button>
              <Button
                variant="outline"
                className="w-full mt-2"
                onClick={() => setLocation("/studies")}
              >
                Ver Todos os Estudos
              </Button>
            </CardContent>
          </Card>

          {/* Ações Rápidas */}
          <Card className="md:col-span-2 lg:col-span-3">
            <CardHeader>
              <CardTitle>Ações Rápidas</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <Button
                  variant="outline"
                  className="h-20 flex-col gap-2"
                  onClick={() => setLocation("/notes")}
                >
                  <Plus className="w-5 h-5" />
                  <span className="text-sm">Nova Anotação</span>
                </Button>
                <Button
                  variant="outline"
                  className="h-20 flex-col gap-2"
                  onClick={() => setLocation("/progress")}
                >
                  <CheckCircle2 className="w-5 h-5" />
                  <span className="text-sm">Ver Progresso</span>
                </Button>
                <Button
                  variant="outline"
                  className="h-20 flex-col gap-2"
                  onClick={() => setLocation("/devotionals")}
                >
                  <Calendar className="w-5 h-5" />
                  <span className="text-sm">Devocionais</span>
                </Button>
                <Button
                  variant="outline"
                  className="h-20 flex-col gap-2"
                  onClick={() => setLocation("/select-plan")}
                >
                  <Plus className="w-5 h-5" />
                  <span className="text-sm">Novo Plano</span>
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
