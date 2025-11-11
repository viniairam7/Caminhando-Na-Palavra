import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { trpc } from "@/lib/trpc";
import { ArrowLeft, BookOpen, CheckCircle2, Loader2, StickyNote } from "lucide-react";
import { useState } from "react";
import { useLocation, useParams } from "wouter";
import { toast } from "sonner";

export default function StudyView() {
  const { weekNumber } = useParams<{ weekNumber: string }>();
  const { user, loading } = useAuth();
  const [, setLocation] = useLocation();
  const [showCompletionForm, setShowCompletionForm] = useState(false);
  const [learnings, setLearnings] = useState("");
  const [challenges, setChallenges] = useState("");
  const [applied, setApplied] = useState("");

  const { data: activePlan } = trpc.plans.getActive.useQuery();
  const { data: study, isLoading: studyLoading } = trpc.studies.getByWeek.useQuery(
    { planId: activePlan?.id || 0, weekNumber: parseInt(weekNumber || "1") },
    { enabled: !!activePlan }
  );

  const generateStudy = trpc.studies.generate.useMutation({
    onSuccess: () => {
      toast.success("Estudo gerado com sucesso!");
    },
    onError: (error) => {
      toast.error("Erro ao gerar estudo: " + error.message);
    }
  });

  const { data: progress } = trpc.progress.getByPlan.useQuery(
    { planId: activePlan?.id || 0 },
    { enabled: !!activePlan }
  );

  const markComplete = trpc.progress.markStudyComplete.useMutation({
    onSuccess: () => {
      toast.success("Estudo marcado como concluído! 🎉");
      setShowCompletionForm(false);
      setLocation("/dashboard");
    },
    onError: (error) => {
      toast.error("Erro ao marcar estudo: " + error.message);
    }
  });

  const utils = trpc.useUtils();

  const handleGenerateStudy = () => {
    if (!activePlan) return;
    generateStudy.mutate(
      { planId: activePlan.id, weekNumber: parseInt(weekNumber || "1") },
      {
        onSuccess: () => {
          utils.studies.getByWeek.invalidate();
        }
      }
    );
  };

  const handleComplete = () => {
    if (!activePlan || !study) return;
    markComplete.mutate({
      planId: activePlan.id,
      studyId: study.id,
      learnings: learnings || undefined,
      challenges: challenges || undefined,
      applied: applied || undefined
    });
  };

  if (loading || studyLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!user || !activePlan) {
    setLocation("/");
    return null;
  }

  const isCompleted = progress?.some(
    p => p.studyId === study?.id && p.completed === 1
  );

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
            <BookOpen className="w-8 h-8 text-primary" />
            <h1 className="text-3xl font-bold">Estudo Semanal - Semana {weekNumber}</h1>
          </div>
          <p className="text-muted-foreground">
            {activePlan.theme}
            {activePlan.customTheme && ` - ${activePlan.customTheme}`}
          </p>
        </div>

        {/* Conteúdo do Estudo */}
        {!study && !generateStudy.isPending && (
          <Card>
            <CardHeader>
              <CardTitle>Estudo não gerado ainda</CardTitle>
              <CardDescription>
                Clique no botão abaixo para gerar o estudo desta semana
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button onClick={handleGenerateStudy} size="lg">
                <BookOpen className="w-4 h-4 mr-2" />
                Gerar Estudo
              </Button>
            </CardContent>
          </Card>
        )}

        {generateStudy.isPending && (
          <Card>
            <CardContent className="py-12 text-center">
              <Loader2 className="w-12 h-12 animate-spin text-primary mx-auto mb-4" />
              <p className="text-lg font-medium">Gerando seu estudo personalizado...</p>
              <p className="text-sm text-muted-foreground mt-2">
                Isso pode levar alguns segundos
              </p>
            </CardContent>
          </Card>
        )}

        {study && (
          <div className="space-y-6">
            {/* Status */}
            {isCompleted && (
              <Card className="border-green-500 bg-green-50">
                <CardContent className="py-4">
                  <div className="flex items-center gap-2 text-green-700">
                    <CheckCircle2 className="w-5 h-5" />
                    <span className="font-medium">Estudo concluído!</span>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Título */}
            <Card>
              <CardHeader>
                <CardTitle className="text-2xl">{study.title}</CardTitle>
                <CardDescription className="text-base">
                  {study.bibleReference}
                </CardDescription>
              </CardHeader>
            </Card>

            {/* Texto Bíblico */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <BookOpen className="w-5 h-5" />
                  Texto Bíblico
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="p-4 bg-primary/5 rounded-lg border border-primary/20">
                  <p className="text-base leading-relaxed whitespace-pre-wrap">
                    {study.bibleText}
                  </p>
                </div>
              </CardContent>
            </Card>

            {/* Explicação */}
            <Card>
              <CardHeader>
                <CardTitle>Explicação</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-base leading-relaxed whitespace-pre-wrap">
                  {study.explanation}
                </p>
              </CardContent>
            </Card>

            {/* Reflexão */}
            <Card>
              <CardHeader>
                <CardTitle>Reflexão Prática</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-base leading-relaxed whitespace-pre-wrap">
                  {study.reflection}
                </p>
              </CardContent>
            </Card>

            {/* Desafio da Semana */}
            <Card className="border-primary">
              <CardHeader>
                <CardTitle className="text-primary">Desafio da Semana</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-base leading-relaxed whitespace-pre-wrap">
                  {study.weeklyChallenge}
                </p>
              </CardContent>
            </Card>

            {/* Formulário de Conclusão */}
            {!isCompleted && (
              <Card>
                <CardHeader>
                  <CardTitle>Concluir Estudo</CardTitle>
                  <CardDescription>
                    Compartilhe suas reflexões e marque este estudo como concluído
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  {!showCompletionForm ? (
                    <Button
                      onClick={() => setShowCompletionForm(true)}
                      size="lg"
                      className="w-full"
                    >
                      <CheckCircle2 className="w-4 h-4 mr-2" />
                      Marcar como Concluído
                    </Button>
                  ) : (
                    <div className="space-y-4">
                      <div className="space-y-2">
                        <Label htmlFor="learnings">O que você aprendeu? (opcional)</Label>
                        <Textarea
                          id="learnings"
                          placeholder="Compartilhe seus principais aprendizados..."
                          value={learnings}
                          onChange={(e) => setLearnings(e.target.value)}
                          rows={3}
                        />
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="challenges">Qual foi o maior desafio? (opcional)</Label>
                        <Textarea
                          id="challenges"
                          placeholder="Descreva os desafios que enfrentou..."
                          value={challenges}
                          onChange={(e) => setChallenges(e.target.value)}
                          rows={3}
                        />
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="applied">O que você colocou em prática? (opcional)</Label>
                        <Textarea
                          id="applied"
                          placeholder="Como você aplicou este estudo na sua vida..."
                          value={applied}
                          onChange={(e) => setApplied(e.target.value)}
                          rows={3}
                        />
                      </div>

                      <div className="flex gap-2">
                        <Button
                          variant="outline"
                          onClick={() => setShowCompletionForm(false)}
                          className="flex-1"
                        >
                          Cancelar
                        </Button>
                        <Button
                          onClick={handleComplete}
                          disabled={markComplete.isPending}
                          className="flex-1"
                        >
                          {markComplete.isPending ? (
                            <>
                              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                              Salvando...
                            </>
                          ) : (
                            <>
                              <CheckCircle2 className="w-4 h-4 mr-2" />
                              Concluir
                            </>
                          )}
                        </Button>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            )}

            {/* Botão de Anotações */}
            <Button
              variant="outline"
              className="w-full"
              onClick={() => setLocation("/notes")}
            >
              <StickyNote className="w-4 h-4 mr-2" />
              Fazer Anotação sobre este Estudo
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
