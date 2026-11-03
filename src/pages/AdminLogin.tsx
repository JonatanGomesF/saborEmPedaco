import { useState } from "react";
import { supabase } from "../services/supabase";
import { useNavigate } from "react-router-dom";
import { Lock, Mail, Eye, EyeOff } from "lucide-react";

export default function AdminLogin() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const navigate = useNavigate();

  const login = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      setError("Email ou senha inválidos. Tente novamente.");
      setLoading(false);
      return;
    }

    navigate("/admin/pedidos");
  };

  return (
    <div className="min-h-screen bg-[#0e0e0e] flex items-center justify-center p-4 relative overflow-hidden">
      {/* Background radial glow */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_60%_50%_at_50%_60%,rgba(197,22,29,0.15)_0%,transparent_70%)] pointer-events-none" />

      <div className="relative w-full max-w-sm">
        {/* Card */}
        <div
          className="rounded-2xl p-8 space-y-6"
          style={{ background: "rgba(20,20,20,0.95)", border: "1px solid rgba(255,255,255,0.07)", backdropFilter: "blur(12px)" }}
        >
          {/* Header */}
          <div className="flex flex-col items-center gap-3 text-center">
            <div className="w-16 h-16 rounded-full bg-white p-1 flex items-center justify-center shadow-lg border border-red-500/30">
              <img src="/logo.png" alt="Bom Sabor restaurante" className="w-full h-full object-contain rounded-full" />
            </div>
            <div>
              <h1 className="text-white font-black text-xl tracking-tight">
                <span className="text-[#C5161D]">Bom Sabor</span>
                <span className="text-[#008C45] ml-1">restaurante</span>
              </h1>
              <p className="text-amber-400 text-[10px] font-black tracking-[0.2em] mt-0.5 uppercase">Painel Administrativo</p>
            </div>
          </div>

          {/* Divider */}
          <div className="h-px bg-white/[0.06]" />

          {/* Form */}
          <form onSubmit={login} className="space-y-4">
            {error && (
              <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-xs text-center font-medium">
                {error}
              </div>
            )}

            {/* Email input */}
            <div className="space-y-1.5">
              <label className="text-[11px] font-bold text-white/50 tracking-wide uppercase">Email</label>
              <div className="relative flex items-center">
                <Mail size={16} className="absolute left-3.5 text-white/30 pointer-events-none" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@exemplo.com"
                  className="w-full pl-10 pr-4 py-3 rounded-xl bg-white/[0.05] border border-white/[0.08] text-white text-sm placeholder:text-white/20 outline-none focus:border-[#C5161D] focus:bg-white/[0.08] transition-all"
                />
              </div>
            </div>

            {/* Password input */}
            <div className="space-y-1.5">
              <label className="text-[11px] font-bold text-white/50 tracking-wide uppercase">Senha</label>
              <div className="relative flex items-center">
                <Lock size={16} className="absolute left-3.5 text-white/30 pointer-events-none" />
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-10 pr-10 py-3 rounded-xl bg-white/[0.05] border border-white/[0.08] text-white text-sm placeholder:text-white/20 outline-none focus:border-[#C5161D] focus:bg-white/[0.08] transition-all"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3.5 text-white/30 hover:text-white/60 transition-colors cursor-pointer"
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            {/* Submit button */}
            <button
              type="submit"
              disabled={loading}
              className="relative w-full py-3.5 rounded-xl font-black text-xs tracking-widest uppercase bg-[#C5161D] hover:bg-[#9B1015] text-white transition-all shadow-lg shadow-red-950/40 hover:shadow-red-950/60 active:scale-98 disabled:opacity-50 cursor-pointer overflow-hidden mt-2"
            >
              <span className="relative z-10">{loading ? "Entrando..." : "Entrar"}</span>
            </button>
          </form>
        </div>

        {/* Footer */}
        <p className="text-center text-white/30 text-[10px] font-semibold mt-4">
          © {new Date().getFullYear()} Bom Sabor restaurante — Acesso restrito
        </p>
      </div>
    </div>
  );
}
