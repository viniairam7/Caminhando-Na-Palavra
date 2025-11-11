import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { APP_TITLE, getLoginUrl } from "@/const";
import { trpc } from "@/lib/trpc";
import { BookOpen, Heart, Loader2, Sparkles } from "lucide-react";
import { useEffect } from "react";
import { useLocation } from "wouter";

export default function Home() {
  const { user, loading, isAuthenticated } = useAuth();
  const [, setLocation] = useLocation();
  
  const { data: profile, isLoading: profileLoading } = trpc.profile.get.useQuery(
    undefined,
    { enabled: isAuthenticated }
  );
  
  const { data: activePlan, isLoading: planLoading } = trpc.plans.getActive.useQuery(
    undefined,
    { enabled: isAuthenticated }
  );

  useEffect(() => {
    if (isAuthenticated && !profileLoading && !planLoading) {
      // Se já tem perfil e plano ativo, redirecionar para dashboard
      if (profile && activePlan) {
        setLocation("/dashboard");
      }
      // Se tem perfil mas não tem plano, ir para seleção de plano
      else if (profile?.completedOnboarding) {
        setLocation("/select-plan");
      }
      // Se não tem perfil, ir para onboarding
      else if (!profile) {
        setLocation("/onboarding");
      }
    }
  }, [isAuthenticated, profile, activePlan, profileLoading, planLoading, setLocation]);

  if (loading || profileLoading || planLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-purple-50 to-blue-50">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 via-blue-50 to-indigo-50">
        {/* Hero Section */}
        <div className="container mx-auto px-4 py-16">
          <div className="max-w-4xl mx-auto text-center space-y-8">
            {/* Logo e Título */}
            <div className="space-y-4">
              <div className="flex justify-center">
                <div className="w-20 h-20 bg-primary rounded-2xl flex items-center justify-center shadow-lg">
                  <BookOpen className="w-10 h-10 text-primary-foreground" />
                </div>
              </div>
              <h1 className="text-5xl md:text-6xl font-bold text-gray-900">
                Caminhando na Palavra
              </h1>
              <p className="text-xl md:text-2xl text-gray-600 max-w-2xl mx-auto">
                Sua jornada de fé e crescimento espiritual em Cristo
              </p>
            </div>

            {/* Features Cards */}
            <div className="grid md:grid-cols-3 gap-6 mt-12">
              <Card className="border-2 hover:border-primary/50 transition-colors">
                <CardHeader>
                  <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center mb-4">
                    <BookOpen className="w-6 h-6 text-purple-600" />
                  </div>
                  <CardTitle className="text-lg">Estudos Semanais</CardTitle>
                  <CardDescription>
                    Estudos bíblicos profundos e práticos gerados especialmente para você
                  </CardDescription>
                </CardHeader>
              </Card>

              <Card className="border-2 hover:border-primary/50 transition-colors">
                <CardHeader>
                  <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mb-4">
                    <Heart className="w-6 h-6 text-blue-600" />
                  </div>
                  <CardTitle className="text-lg">Devocionais Diários</CardTitle>
                  <CardDescription>
                    Comece cada dia com uma palavra de encorajamento e direção
                  </CardDescription>
                </CardHeader>
              </Card>

              <Card className="border-2 hover:border-primary/50 transition-colors">
                <CardHeader>
                  <div className="w-12 h-12 bg-indigo-100 rounded-lg flex items-center justify-center mb-4">
                    <Sparkles className="w-6 h-6 text-indigo-600" />
                  </div>
                  <CardTitle className="text-lg">Acompanhamento</CardTitle>
                  <CardDescription>
                    Registre seu progresso e celebre cada conquista espiritual
                  </CardDescription>
                </CardHeader>
              </Card>
            </div>

            {/* CTA */}
            <div className="mt-12 space-y-4">
              <Button
                size="lg"
                className="text-lg px-8 py-6 shadow-lg hover:shadow-xl transition-shadow"
                onClick={() => window.location.href = getLoginUrl()}
              >
                Começar Minha Jornada
              </Button>
              <p className="text-sm text-gray-500">
                Gratuito • Personalizado • Baseado nas Escrituras
              </p>
            </div>
          </div>
        </div>

        {/* Como Funciona */}
        <div className="bg-white py-16">
          <div className="container mx-auto px-4">
            <div className="max-w-4xl mx-auto">
              <h2 className="text-3xl font-bold text-center mb-12 text-gray-900">
                Como Funciona
              </h2>
              <div className="space-y-8">
                <div className="flex gap-6">
                  <div className="flex-shrink-0 w-12 h-12 bg-primary text-primary-foreground rounded-full flex items-center justify-center font-bold text-lg">
                    1
                  </div>
                  <div>
                    <h3 className="text-xl font-semibold mb-2">Escolha Seu Tema</h3>
                    <p className="text-gray-600">
                      Selecione entre temas como Crescimento Espiritual, Identidade em Cristo, Vida de Oração e mais.
                    </p>
                  </div>
                </div>

                <div className="flex gap-6">
                  <div className="flex-shrink-0 w-12 h-12 bg-primary text-primary-foreground rounded-full flex items-center justify-center font-bold text-lg">
                    2
                  </div>
                  <div>
                    <h3 className="text-xl font-semibold mb-2">Defina Sua Duração</h3>
                    <p className="text-gray-600">
                      Escolha estudar por 1 a 12 semanas, de acordo com seu ritmo e disponibilidade.
                    </p>
                  </div>
                </div>

                <div className="flex gap-6">
                  <div className="flex-shrink-0 w-12 h-12 bg-primary text-primary-foreground rounded-full flex items-center justify-center font-bold text-lg">
                    3
                  </div>
                  <div>
                    <h3 className="text-xl font-semibold mb-2">Receba Conteúdo Personalizado</h3>
                    <p className="text-gray-600">
                      Estudos semanais profundos e devocionais diários criados especialmente para sua jornada.
                    </p>
                  </div>
                </div>

                <div className="flex gap-6">
                  <div className="flex-shrink-0 w-12 h-12 bg-primary text-primary-foreground rounded-full flex items-center justify-center font-bold text-lg">
                    4
                  </div>
                  <div>
                    <h3 className="text-xl font-semibold mb-2">Acompanhe Seu Crescimento</h3>
                    <p className="text-gray-600">
                      Registre aprendizados, faça anotações e veja seu progresso ao longo do tempo.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return null;
}
