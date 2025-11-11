import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { trpc } from "@/lib/trpc";
import { ArrowLeft, Heart, Loader2, CheckCircle2 } from "lucide-react";
import { useLocation } from "wouter";
import { toast } from "sonner";
import { useState } from "react";

export default function AllDevotionals() {
  const { user, loading } = useAuth();
  const [, setLocation] = useLocation();
  const [selectedDevotionalId, setSelectedDevotionalId] = useState<number | null>(null);

  const { data: activePlan } = trpc.plans.getActive.useQuery();
  
  const { data: devotionals, isLoading: devotionalsLoading } = trpc.devotionals.getByPlan.useQuery(
    { planId: activePlan?.id || 0 },
    { enabled: !!activePlan }
  );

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

  const handleMarkComplete = (devotionalId: number) => {
    if (!activePlan) return;
    markComplete.mutate({
      planId: activePlan.id,
      devotionalId
    });
  };

  if (loading || devotionalsLoading) {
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
          <div className="flex items-center gap-3 mb-2">
            <Heart className="w-8 h-8 text-primary" />
            <h1 className="text-3xl font-bold">Todos os Devocionais</h1>
          </div>
          <p className="text-muted-foreground">
            Plano: {activePlan.theme}
          </p>
        </div>

        {/* Devotionals List */}
        {devotionals && devotionals.length > 0 ? (
          <div className="grid gap-4">
            {devotionals.map((devotional) => {
              const isCompleted = progress?.some(
                p => p.devotionalId === devotional.id && p.completed === 1
              );

              return (
                <Card 
                  key={devotional.id}
                  className={`cursor-pointer transition-all hover:shadow-lg ${
                    selectedDevotionalId === devotional.id ? "ring-2 ring-primary" : ""
                  }`}
                  onClick={() => setSelectedDevotionalId(
                    selectedDevotionalId === devotional.id ? null : devotional.id
                  )}
                >
                  <CardHeader className="pb-3">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <CardTitle className="text-lg">
                          Dia {devotional.dayNumber}
                        </CardTitle>
                        <CardDescription>
                          {new Date(devotional.createdAt).toLocaleDateString('pt-BR')}
                        </CardDescription>
                      </div>
                      {isCompleted && (
                        <CheckCircle2 className="w-6 h-6 text-green-500 flex-shrink-0" />
                      )}
                    </div>
                  </CardHeader>

                  {selectedDevotionalId === devotional.id && (
                    <CardContent className="space-y-4">
                      <div>
                        <h3 className="font-semibold text-primary mb-2">Versículo</h3>
                        <p className="text-sm text-muted-foreground">{devotional.verse}</p>
                      </div>

                      <div>
                        <h3 className="font-semibold text-primary mb-2">Explicação</h3>
                        <p className="text-sm text-muted-foreground whitespace-pre-wrap">
                          {devotional.explanation}
                        </p>
                      </div>

                      <div>
                        <h3 className="font-semibold text-primary mb-2">Oração</h3>
                        <p className="text-sm text-muted-foreground italic whitespace-pre-wrap">
                          {devotional.prayer}
                        </p>
                      </div>

                      <div>
                        <h3 className="font-semibold text-primary mb-2">Aplicação Prática</h3>
                        <p className="text-sm text-muted-foreground whitespace-pre-wrap">
                          {devotional.practicalApplication}
                        </p>
                      </div>

                      <Button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleMarkComplete(devotional.id);
                        }}
                        className="w-full"
                        variant={isCompleted ? "outline" : "default"}
                        disabled={markComplete.isPending}
                      >
                        {isCompleted ? "✓ Concluído" : "Marcar como Concluído"}
                      </Button>
                    </CardContent>
                  )}
                </Card>
              );
            })}
          </div>
        ) : (
          <Card>
            <CardContent className="py-12 text-center">
              <p className="text-muted-foreground">Nenhum devocional disponível ainda</p>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
