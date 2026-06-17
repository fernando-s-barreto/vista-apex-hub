import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import logo from "@/assets/logo-ituniverse.png.asset.json";
import { Lock, User as UserIcon, Loader2 } from "lucide-react";

export const Route = createFileRoute("/login")({
  head: () => ({
    meta: [
      { title: "Entrar · IT Universe" },
      { name: "description", content: "Acesso ao IT Universe Demand Manager." },
    ],
  }),
  component: LoginPage,
});

function LoginPage() {
  const navigate = useNavigate();
  const [login, setLogin] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  function submit(e: FormEvent) {
    e.preventDefault();
    setLoading(true);
    setTimeout(() => {
      if (login.trim().toLowerCase() === "estagiario" && password === "tcc123") {
        try { localStorage.setItem("itu_auth", "1"); } catch {}
        toast.success("Bem-vindo!", { description: "Login realizado com sucesso." });
        navigate({ to: "/" });
      } else {
        toast.error("Credenciais inválidas", { description: "Verifique usuário e senha." });
        setLoading(false);
      }
    }, 400);
  }

  return (
    <div className="relative min-h-screen w-full overflow-hidden bg-gradient-to-br from-[#1a0606] via-[#0c0c0e] to-[#0c0c0e] text-white">
      <div className="pointer-events-none absolute -top-32 -left-32 h-[420px] w-[420px] rounded-full bg-brand/30 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-40 -right-32 h-[480px] w-[480px] rounded-full bg-brand/20 blur-3xl" />

      <div className="relative z-10 mx-auto flex min-h-screen max-w-md flex-col items-center justify-center px-6">
        <div className="mb-6 flex flex-col items-center">
          <img src={logo.url} alt="IT Universe" className="h-20 w-20 object-contain drop-shadow-[0_8px_24px_rgba(239,57,53,0.45)]" />
          <div className="mt-3 text-center leading-tight">
            <div className="text-lg font-bold tracking-wide">IT UNIVERSE</div>
            <div className="text-[11px] font-semibold tracking-[0.22em] text-brand">DEMAND MANAGER</div>
          </div>
        </div>

        <form
          onSubmit={submit}
          className="w-full rounded-2xl border border-white/10 bg-white/[0.04] p-6 backdrop-blur-xl shadow-2xl"
        >
          <h1 className="text-xl font-bold">Entrar</h1>
          <p className="mt-1 text-sm text-white/60">Use suas credenciais para acessar a plataforma.</p>

          <div className="mt-5 space-y-3">
            <div>
              <label className="mb-1 block text-xs font-medium text-white/70">Usuário</label>
              <div className="relative">
                <UserIcon className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-white/40" />
                <input
                  autoFocus
                  value={login}
                  onChange={(e) => setLogin(e.target.value)}
                  placeholder="estagiario"
                  className="h-11 w-full rounded-lg border border-white/10 bg-white/[0.04] pl-9 pr-3 text-sm text-white placeholder:text-white/30 focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/30"
                />
              </div>
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-white/70">Senha</label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-white/40" />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••"
                  className="h-11 w-full rounded-lg border border-white/10 bg-white/[0.04] pl-9 pr-3 text-sm text-white placeholder:text-white/30 focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/30"
                />
              </div>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="mt-6 inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-brand text-sm font-semibold text-brand-foreground transition hover:bg-brand/90 disabled:opacity-60"
          >
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
            {loading ? "Entrando..." : "Entrar"}
          </button>

          <div className="mt-4 rounded-lg border border-white/10 bg-white/[0.03] p-3 text-[11px] text-white/60">
            <div className="font-semibold text-white/80">Acesso demo</div>
            Usuário: <span className="font-mono text-white">estagiario</span> · Senha:{" "}
            <span className="font-mono text-white">tcc123</span>
          </div>
        </form>

        <div className="mt-6 text-[11px] text-white/40">© IT Universe · Demand Manager</div>
      </div>
    </div>
  );
}