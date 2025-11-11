import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Textarea } from "@/components/ui/textarea";
import { DISCIPLESHIP_THEMES, THEME_DESCRIPTIONS } from "@/const";
import { trpc } from "@/lib/trpc";
import { Loader2 } from "lucide-react";
import { useState } from "react";
import { useLocation } from "wouter";
import { toast } from "sonner";

export default function SelectPlan() {
  const { user, loading } = useAuth();
  const [, setLocation] = useLocation();
  const [selectedTheme, setSelectedTheme] = useState<string>("");
  const [customTheme, setCustomTheme] = useState("");
  const [weeksDuration, setWeeksDuration] = useState("4");

  const createPlan = trpc.plans.create.useMutation({
    onSuccess: () => {
      toast.success("Plano criado com sucesso! Preparando seus estudos...");
      setLocation("/dashboard");
    },
    onError: (error) => {
      toast.error("Erro ao criar plano: " + error.message);
    }
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!selectedTheme) {
      toast.error("Por favor, selecione um tema");
      return;
    }

    if (selectedTheme === "Personalizado" && !customTheme.trim()) {
      toast.error("Por favor, descreva seu tema personalizado");
      return;
    }

    createPlan.mutate({
      theme: selectedTheme,
      customTheme: selectedTheme === "Personalizado" ? customTheme : undefined,
      weeksDuration: parseInt(weeksDuration)
    });
  };

  if (loading) {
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
    <div className="min-h-screen bg-gradient-to-br from-purple-50 to-blue-50 py-12 px-4">
      <div className="container max-w-4xl mx-auto">
        <Card className="shadow-xl">
          <CardHeader className="text-center space-y-2">
            <CardTitle className="text-3xl font-bold">Escolha Seu Plano no Caminhando na Palavra</CardTitle>
            <CardDescription className="text-base">
              Selecione um tema e a duração do seu estudo. Vamos criar conteúdo personalizado para você!
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-8">
              {/* Seleção de Tema */}
              <div className="space-y-4">
                <Label className="text-lg font-semibold">Qual tema você deseja estudar?</Label>
                <RadioGroup value={selectedTheme} onValueChange={setSelectedTheme}>
                  <div className="grid gap-4">
                    {DISCIPLESHIP_THEMES.map((theme) => (
                      <Card
                        key={theme}
                        className={`cursor-pointer transition-all ${
                          selectedTheme === theme
                            ? "border-primary border-2 bg-primary/5"
                            : "hover:border-primary/50"
                        }`}
                        onClick={() => setSelectedTheme(theme)}
                      >
                        <CardHeader className="p-4">
                          <div className="flex items-start gap-3">
                            <RadioGroupItem value={theme} id={theme} className="mt-1" />
                            <div className="flex-1">
                              <Label htmlFor={theme} className="text-base font-semibold cursor-pointer">
                                {theme}
                              </Label>
                              <p className="text-sm text-muted-foreground mt-1">
                                {THEME_DESCRIPTIONS[theme]}
                              </p>
                            </div>
                          </div>
                        </CardHeader>
                      </Card>
                    ))}
                  </div>
                </RadioGroup>

                {/* Campo de tema personalizado */}
                {selectedTheme === "Personalizado" && (
                  <div className="space-y-2 mt-4">
                    <Label htmlFor="customTheme">Descreva o tema que você gostaria de estudar</Label>
                    <Textarea
                      id="customTheme"
                      placeholder="Ex: Estudo sobre os profetas do Antigo Testamento, Parábolas de Jesus, etc."
                      value={customTheme}
                      onChange={(e) => setCustomTheme(e.target.value)}
                      rows={3}
                    />
                  </div>
                )}
              </div>

              {/* Duração */}
              <div className="space-y-4">
                <Label htmlFor="duration" className="text-lg font-semibold">
                  Por quantas semanas você deseja estudar?
                </Label>
                <div className="flex items-center gap-4">
                  <Input
                    id="duration"
                    type="number"
                    min="1"
                    max="12"
                    value={weeksDuration}
                    onChange={(e) => setWeeksDuration(e.target.value)}
                    className="w-24 text-center text-lg font-semibold"
                  />
                  <span className="text-muted-foreground">
                    semanas (1 a 12)
                  </span>
                </div>
                <p className="text-sm text-muted-foreground">
                  Você receberá 1 estudo semanal e 7 devocionais diários por semana.
                </p>
              </div>

              {/* Resumo */}
              {selectedTheme && (
                <Card className="bg-primary/5 border-primary/20">
                  <CardHeader>
                    <CardTitle className="text-lg">Resumo do Seu Plano</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-2">
                    <div className="flex justify-between">
                      <span className="font-medium">Tema:</span>
                      <span>{selectedTheme}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="font-medium">Duração:</span>
                      <span>{weeksDuration} semanas</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="font-medium">Estudos semanais:</span>
                      <span>{weeksDuration}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="font-medium">Devocionais diários:</span>
                      <span>{parseInt(weeksDuration) * 7}</span>
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* Botões */}
              <div className="flex gap-4">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setLocation("/dashboard")}
                  className="flex-1"
                >
                  Voltar
                </Button>
                <Button
                  type="submit"
                  className="flex-1"
                  size="lg"
                  disabled={!selectedTheme || createPlan.isPending}
                >
                  {createPlan.isPending ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Criando...
                    </>
                  ) : (
                    "Iniciar Plano"
                  )}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
