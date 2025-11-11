import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { APP_TITLE } from "@/const";
import { trpc } from "@/lib/trpc";
import { Loader2 } from "lucide-react";
import { useState } from "react";
import { useLocation } from "wouter";
import { toast } from "sonner";

export default function Onboarding() {
  const { user, loading } = useAuth();
  const [, setLocation] = useLocation();
  const [formData, setFormData] = useState({
    age: "",
    city: "",
    church: ""
  });

  const createProfile = trpc.profile.create.useMutation({
    onSuccess: () => {
      toast.success("Perfil criado com sucesso!");
      setLocation("/select-plan");
    },
    onError: (error) => {
      toast.error("Erro ao criar perfil: " + error.message);
    }
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    createProfile.mutate({
      age: formData.age ? parseInt(formData.age) : undefined,
      city: formData.city || undefined,
      church: formData.church || undefined,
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
    <div className="min-h-screen bg-gradient-to-br from-purple-50 to-blue-50 flex items-center justify-center p-4">
      <Card className="w-full max-w-lg shadow-xl">
        <CardHeader className="text-center space-y-2">
          <CardTitle className="text-3xl font-bold">Bem-vindo ao Caminhando na Palavra! 🙏</CardTitle>
          <CardDescription className="text-base">
            Olá! Vamos conhecer você melhor para personalizar sua jornada de fé.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="age">Idade (opcional)</Label>
              <Input
                id="age"
                type="number"
                min="1"
                max="120"
                placeholder="Digite sua idade"
                value={formData.age}
                onChange={(e) => setFormData({ ...formData, age: e.target.value })}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="city">Cidade (opcional)</Label>
              <Input
                id="city"
                type="text"
                placeholder="Ex: São Paulo, SP"
                value={formData.city}
                onChange={(e) => setFormData({ ...formData, city: e.target.value })}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="church">Você participa de alguma igreja? (opcional)</Label>
              <Input
                id="church"
                type="text"
                placeholder="Nome da igreja"
                value={formData.church}
                onChange={(e) => setFormData({ ...formData, church: e.target.value })}
              />
              <p className="text-sm text-muted-foreground">
                Essas informações nos ajudam a personalizar melhor sua experiência.
              </p>
            </div>

            <div className="pt-4">
              <Button
                type="submit"
                className="w-full"
                size="lg"
                disabled={createProfile.isPending}
              >
                {createProfile.isPending ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Salvando...
                  </>
                ) : (
                  "Continuar"
                )}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
