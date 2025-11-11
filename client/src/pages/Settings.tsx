import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Switch } from "@/components/ui/switch";
import { trpc } from "@/lib/trpc";
import { ArrowLeft, Loader2, Save, Settings as SettingsIcon } from "lucide-react";
import { useEffect, useState } from "react";
import { useLocation } from "wouter";
import { toast } from "sonner";

export default function Settings() {
  const { user, loading, logout } = useAuth();
  const [, setLocation] = useLocation();

  const { data: settings, isLoading: settingsLoading } = trpc.settings.get.useQuery();
  const { data: profile } = trpc.profile.get.useQuery();

  const [devotionalTime, setDevotionalTime] = useState<"morning" | "afternoon" | "evening">("morning");
  const [devotionalHour, setDevotionalHour] = useState("8");
  const [enableNotifications, setEnableNotifications] = useState(true);
  const [enableAudio, setEnableAudio] = useState(false);

  const [profileAge, setProfileAge] = useState("");
  const [profileCity, setProfileCity] = useState("");
  const [profileChurch, setProfileChurch] = useState("");

  useEffect(() => {
    if (settings) {
      setDevotionalTime(settings.devotionalTime);
      setDevotionalHour(settings.devotionalHour.toString());
      setEnableNotifications(settings.enableNotifications === 1);
      setEnableAudio(settings.enableAudio === 1);
    }
  }, [settings]);

  useEffect(() => {
    if (profile) {
      setProfileAge(profile.age?.toString() || "");
      setProfileCity(profile.city || "");
      setProfileChurch(profile.church || "");
    }
  }, [profile]);

  const utils = trpc.useUtils();

  const updateSettings = trpc.settings.update.useMutation({
    onSuccess: () => {
      toast.success("Configurações salvas!");
      utils.settings.get.invalidate();
    },
    onError: (error) => {
      toast.error("Erro ao salvar: " + error.message);
    }
  });

  const updateProfile = trpc.profile.update.useMutation({
    onSuccess: () => {
      toast.success("Perfil atualizado!");
      utils.profile.get.invalidate();
    },
    onError: (error) => {
      toast.error("Erro ao atualizar perfil: " + error.message);
    }
  });

  const handleSaveSettings = () => {
    updateSettings.mutate({
      devotionalTime,
      devotionalHour: parseInt(devotionalHour),
      enableNotifications: enableNotifications ? 1 : 0,
      enableAudio: enableAudio ? 1 : 0
    });
  };

  const handleSaveProfile = () => {
    updateProfile.mutate({
      age: profileAge ? parseInt(profileAge) : undefined,
      city: profileCity || undefined,
      church: profileChurch || undefined
    });
  };

  const handleLogout = async () => {
    await logout();
    setLocation("/");
  };

  if (loading || settingsLoading) {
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
          <div className="flex items-center gap-3">
            <SettingsIcon className="w-8 h-8 text-primary" />
            <div>
              <h1 className="text-3xl font-bold">Configurações</h1>
              <p className="text-muted-foreground">
                Personalize sua experiência
              </p>
            </div>
          </div>
        </div>

        <div className="space-y-6">
          {/* Perfil */}
          <Card>
            <CardHeader>
              <CardTitle>Perfil</CardTitle>
              <CardDescription>
                Suas informações pessoais
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>Nome</Label>
                <Input value={user.name || ""} disabled />
                <p className="text-xs text-muted-foreground">
                  Nome vinculado à sua conta
                </p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="age">Idade</Label>
                <Input
                  id="age"
                  type="number"
                  value={profileAge}
                  onChange={(e) => setProfileAge(e.target.value)}
                  placeholder="Digite sua idade"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="city">Cidade</Label>
                <Input
                  id="city"
                  value={profileCity}
                  onChange={(e) => setProfileCity(e.target.value)}
                  placeholder="Ex: São Paulo, SP"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="church">Igreja</Label>
                <Input
                  id="church"
                  value={profileChurch}
                  onChange={(e) => setProfileChurch(e.target.value)}
                  placeholder="Nome da igreja"
                />
              </div>

              <Button
                onClick={handleSaveProfile}
                disabled={updateProfile.isPending}
              >
                {updateProfile.isPending ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Salvando...
                  </>
                ) : (
                  <>
                    <Save className="w-4 h-4 mr-2" />
                    Salvar Perfil
                  </>
                )}
              </Button>
            </CardContent>
          </Card>

          {/* Configurações de Devocional */}
          <Card>
            <CardHeader>
              <CardTitle>Devocional Diário</CardTitle>
              <CardDescription>
                Configure quando você deseja receber seus devocionais
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-3">
                <Label>Período do dia</Label>
                <RadioGroup value={devotionalTime} onValueChange={(v: any) => setDevotionalTime(v)}>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="morning" id="morning" />
                    <Label htmlFor="morning" className="cursor-pointer">
                      Manhã (6h - 12h)
                    </Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="afternoon" id="afternoon" />
                    <Label htmlFor="afternoon" className="cursor-pointer">
                      Tarde (12h - 18h)
                    </Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="evening" id="evening" />
                    <Label htmlFor="evening" className="cursor-pointer">
                      Noite (18h - 23h)
                    </Label>
                  </div>
                </RadioGroup>
              </div>

              <div className="space-y-2">
                <Label htmlFor="hour">Horário específico (opcional)</Label>
                <Input
                  id="hour"
                  type="number"
                  min="0"
                  max="23"
                  value={devotionalHour}
                  onChange={(e) => setDevotionalHour(e.target.value)}
                />
                <p className="text-xs text-muted-foreground">
                  Hora do dia (0-23) para receber notificações
                </p>
              </div>

              <Button
                onClick={handleSaveSettings}
                disabled={updateSettings.isPending}
              >
                {updateSettings.isPending ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Salvando...
                  </>
                ) : (
                  <>
                    <Save className="w-4 h-4 mr-2" />
                    Salvar Configurações
                  </>
                )}
              </Button>
            </CardContent>
          </Card>

          {/* Notificações */}
          <Card>
            <CardHeader>
              <CardTitle>Notificações</CardTitle>
              <CardDescription>
                Gerencie como você recebe lembretes
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label>Ativar notificações</Label>
                  <p className="text-sm text-muted-foreground">
                    Receba lembretes de devocionais e estudos
                  </p>
                </div>
                <Switch
                  checked={enableNotifications}
                  onCheckedChange={setEnableNotifications}
                />
              </div>

              <div className="flex items-center justify-between opacity-50">
                <div className="space-y-0.5">
                  <Label>Áudio nos devocionais</Label>
                  <p className="text-sm text-muted-foreground">
                    Recurso em desenvolvimento
                  </p>
                </div>
                <Switch
                  checked={enableAudio}
                  onCheckedChange={setEnableAudio}
                  disabled
                />
              </div>
            </CardContent>
          </Card>

          {/* Conta */}
          <Card>
            <CardHeader>
              <CardTitle>Conta</CardTitle>
              <CardDescription>
                Gerenciar sua conta
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button
                variant="destructive"
                onClick={handleLogout}
              >
                Sair da Conta
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
