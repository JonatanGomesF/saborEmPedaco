import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  ShoppingBag,
  TrendingUp,
  Tag,
  Palette,
  LogOut,
  Menu,
  X,
  Users,
  MapPin,
  UtensilsCrossed,
  Printer,
} from "lucide-react";
import { supabase } from "../services/supabase";

const navItems = [
  { to: "/admin/pedidos", label: "Pedidos", Icon: ShoppingBag },
  { to: "/admin/cardapio", label: "Cardápio & Itens", Icon: UtensilsCrossed },
  { to: "/admin/promocoes", label: "Promoções", Icon: Tag },
  { to: "/admin/localidade", label: "Taxas & Entregas", Icon: MapPin },
  { to: "/admin/impressora", label: "Impressora Térmica", Icon: Printer },
  { to: "/admin/aparencia", label: "Aparência & Tema", Icon: Palette },
  { to: "/admin/clientes", label: "Clientes", Icon: Users },
  { to: "/admin/dashboard", label: "Métricas", Icon: TrendingUp },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  const logout = async () => {
    await supabase.auth.signOut();
    navigate("/admin/login");
  };

  const NavContent = () => (
    <>
      {/* Logo */}
      <div className="flex items-center gap-3 px-6 py-5 border-b border-white/[0.06]">
        <div className="w-10 h-10 rounded-full bg-white p-0.5 flex items-center justify-center flex-shrink-0 shadow-md border border-red-500/30">
          <img src="/logo.png" alt="Bom Sabor restaurante" className="w-full h-full object-contain rounded-full" />
        </div>
        <div>
          <span className="text-[#C5161D] font-black text-sm tracking-tight">Bom Sabor</span>
          <span className="text-[#008C45] font-black text-sm tracking-tight ml-1">restaurante</span>
          <div className="text-amber-400 text-[9px] font-black tracking-[0.2em] uppercase leading-none mt-0.5">
            Painel Admin
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-4 space-y-0.5 overflow-y-auto">
        {navItems.map(({ to, label, Icon }) => (
          <Link
            key={to}
            to={to}
            onClick={() => setSidebarOpen(false)}
            className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all duration-200 cursor-pointer ${
              location.pathname === to
                ? "bg-[#C5161D] text-white shadow-lg shadow-red-950/50"
                : "text-white/60 hover:text-white hover:bg-white/[0.06]"
            }`}
          >
            <Icon size={16} />
            <span>{label}</span>
          </Link>
        ))}
      </nav>

      {/* Footer */}
      <div className="p-3 border-t border-white/[0.06]">
        <button
          onClick={logout}
          className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-bold text-red-400/80 hover:text-red-400 hover:bg-red-500/10 transition-all duration-200 cursor-pointer"
        >
          <LogOut size={16} />
          <span>Sair</span>
        </button>
      </div>
    </>
  );

  return (
    <div className="min-h-screen bg-[#0e0e0e] text-white flex">
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex flex-col w-60 bg-[#141414] border-r border-white/[0.05] flex-shrink-0 sticky top-0 h-screen">
        <NavContent />
      </aside>

      {/* Mobile Drawer */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 md:hidden animate-fade-in"
          onClick={() => setSidebarOpen(false)}
        >
          <div
            className="w-64 bg-[#141414] h-full flex flex-col animate-slide-in"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex justify-end p-3">
              <button
                onClick={() => setSidebarOpen(false)}
                className="text-white/60 hover:text-white p-1 cursor-pointer"
              >
                <X size={20} />
              </button>
            </div>
            <NavContent />
          </div>
        </div>
      )}

      {/* Main content area */}
      <div className="flex-1 flex flex-col min-w-0">

        {/* Top bar mobile */}
        <header className="md:hidden flex items-center justify-between px-4 py-3 bg-[#141414] border-b border-white/[0.05] sticky top-0 z-20">
          <button
            onClick={() => setSidebarOpen(true)}
            className="text-white/60 hover:text-white transition-colors cursor-pointer"
          >
            <Menu size={20} />
          </button>
          <div className="flex items-center gap-2">
            <img src="/logo.png" alt="Bom Sabor restaurante" className="w-7 h-7 object-contain rounded-full bg-white p-0.5" />
            <span className="text-[#C5161D] font-black text-sm">Bom Sabor</span>
            <span className="text-[#008C45] font-black text-sm">restaurante</span>
          </div>
          <div className="w-5" />
        </header>

        {/* Page content */}
        <main className="flex-1 p-4 md:p-6 lg:p-8">
          {children}
        </main>
      </div>
    </div>
  );
}
