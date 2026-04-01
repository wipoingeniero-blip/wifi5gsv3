import { useState, useEffect } from "react";
import "./App.css";
import { BrowserRouter, Routes, Route, useNavigate, Navigate } from "react-router-dom";
import axios from "axios";
import { motion, AnimatePresence } from "framer-motion";
import {
  WifiHigh,
  Rocket,
  ShieldCheck,
  Users,
  ChatCircleDots,
  ArrowRight,
  Check,
  SpinnerGap,
  SignOut,
  User,
  Key,
  Phone,
  IdentificationCard,
  Envelope,
  Lock,
  PaperPlaneTilt,
  X,
  List,
  House,
  Storefront,
} from "@phosphor-icons/react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Toaster, toast } from "sonner";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL || "http://localhost:8000";
const API = `${BACKEND_URL.replace(/\/$/, "")}/api`;
const LOGO_URL = "/logo.png";
const CAROUSEL_IMAGES = [
  "https://images.pexels.com/photos/17194840/pexels-photo-17194840.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940",
  "https://images.pexels.com/photos/12932191/pexels-photo-12932191.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940",
  "https://images.unsplash.com/photo-1772550018808-ebbcc271726c?crop=entropy&cs=srgb&fm=jpg&ixid=M3w4NjA1NzV8MHwxfHNlYXJjaHw0fHxmaWJlciUyMG9wdGljJTIwY2FibGVzJTIwZ2xvd2luZyUyMHRlY2h8ZW58MHx8fHwxNzc0OTkyNzMwfDA&ixlib=rb-4.1.0&q=85",
];

const useAuth = () => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem("token"));
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const checkAuth = async () => {
      if (token) {
        try {
          const response = await axios.get(`${API}/auth/me`, {
            headers: { Authorization: `Bearer ${token}` },
          });
          setUser(response.data);
        } catch {
          localStorage.removeItem("token");
          setToken(null);
        }
      }
      setLoading(false);
    };
    checkAuth();
  }, [token]);

  const login = async (email, password) => {
    const response = await axios.post(`${API}/auth/login`, { email, password });
    localStorage.setItem("token", response.data.access_token);
    setToken(response.data.access_token);
    setUser(response.data.user);
    return response.data;
  };

  const register = async (data) => {
    const response = await axios.post(`${API}/auth/register`, data);
    localStorage.setItem("token", response.data.access_token);
    setToken(response.data.access_token);
    setUser(response.data.user);
    return response.data;
  };

  const logout = () => {
    localStorage.removeItem("token");
    setToken(null);
    setUser(null);
  };

  return { user, token, loading, login, register, logout, setUser };
};

const Header = ({ user, onLogout, onAuthClick }) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const navigate = useNavigate();

  return (
    <header className="fixed top-0 left-0 right-0 z-50 backdrop-blur-xl bg-black/50 border-b border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <motion.div
            className="flex items-center gap-3 cursor-pointer"
            whileHover={{ scale: 1.02 }}
            onClick={() => navigate("/")}
            data-testid="logo-home"
          >
            <img src={LOGO_URL} alt="WIFI5GS" className="h-10 w-10 object-contain" />
            <span className="text-xl font-bold text-white tracking-tight">WIFI5GS</span>
          </motion.div>

          <nav className="hidden md:flex items-center gap-6">
            <a href="#planes" className="text-gray-300 hover:text-white transition-colors" data-testid="nav-planes">
              Planes
            </a>
            <a href="#mekaplace" className="text-gray-300 hover:text-white transition-colors" data-testid="nav-mekaplace">
              Mekaplace
            </a>
            <a
              href="https://wifi5gs-social-frontend-vdmi.vercel.app/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#FF6B35] hover:text-[#ff8555] transition-colors font-medium"
              data-testid="nav-tecnicos"
            >
              Técnicos
            </a>
            {user ? (
              <div className="flex items-center gap-4">
                <Button
                  variant="ghost"
                  className="text-gray-300 hover:text-white"
                  onClick={() => navigate("/dashboard")}
                  data-testid="nav-dashboard"
                >
                  <User className="mr-2" weight="fill" />
                  {user.name}
                </Button>
                <Button
                  variant="outline"
                  className="border-[#00A8E8] text-[#00A8E8] hover:bg-[#00A8E8] hover:text-white"
                  onClick={onLogout}
                  data-testid="logout-btn"
                >
                  <SignOut className="mr-2" />
                  Salir
                </Button>
              </div>
            ) : (
              <Button
                className="bg-[#00A8E8] hover:bg-[#0090c5] text-white rounded-full px-6"
                onClick={onAuthClick}
                data-testid="login-btn"
              >
                Iniciar Sesión
              </Button>
            )}
          </nav>

          <button
            type="button"
            className="md:hidden text-white p-2"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            data-testid="mobile-menu-btn"
          >
            {mobileMenuOpen ? <X size={24} /> : <List size={24} />}
          </button>
        </div>

        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="md:hidden border-t border-white/10"
            >
              <div className="py-4 space-y-4">
                <a href="#planes" className="block text-gray-300 hover:text-white" onClick={() => setMobileMenuOpen(false)}>
                  Planes
                </a>
                <a href="#mekaplace" className="block text-gray-300 hover:text-white" onClick={() => setMobileMenuOpen(false)}>
                  Mekaplace
                </a>
                <a
                  href="https://wifi5gs-social-frontend-vdmi.vercel.app/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block text-[#FF6B35]"
                >
                  Técnicos
                </a>
                {user ? (
                  <>
                    <Button variant="ghost" className="w-full justify-start" onClick={() => { navigate("/dashboard"); setMobileMenuOpen(false); }}>
                      Dashboard
                    </Button>
                    <Button variant="outline" className="w-full" onClick={onLogout}>
                      Salir
                    </Button>
                  </>
                ) : (
                  <Button className="w-full bg-[#00A8E8]" onClick={() => { onAuthClick(); setMobileMenuOpen(false); }}>
                    Iniciar Sesión
                  </Button>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </header>
  );
};

const HeroSection = ({ onSelectPlan }) => {
  const [currentImage, setCurrentImage] = useState(0);
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentImage((prev) => (prev + 1) % CAROUSEL_IMAGES.length);
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden" data-testid="hero-section">
      <AnimatePresence mode="wait">
        <motion.div
          key={currentImage}
          initial={{ opacity: 0, scale: 1.1 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 1 }}
          className="absolute inset-0"
        >
          <img src={CAROUSEL_IMAGES[currentImage]} alt="" className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-black/60" />
        </motion.div>
      </AnimatePresence>
      <div className="relative z-10 text-center px-4 max-w-5xl mx-auto">
        <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8 }}>
          <motion.img
            src={LOGO_URL}
            alt="WIFI5GS"
            className="h-24 w-24 mx-auto mb-6"
            animate={{ y: [0, -10, 0], rotateY: [0, 360] }}
            transition={{
              y: { duration: 2, repeat: Infinity, ease: "easeInOut" },
              rotateY: { duration: 3, repeat: Infinity, ease: "linear" },
            }}
          />
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-white mb-4 tracking-tight">
            Internet de{" "}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#00A8E8] to-[#FF6B35]">Alta Velocidad</span>
          </h1>
          <p className="text-lg sm:text-xl text-gray-300 mb-8 max-w-2xl mx-auto">
            Conecta tu hogar con fibra óptica. Planes desde 100 Mbps hasta 500 Mbps.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button
              size="lg"
              className="bg-[#00A8E8] hover:bg-[#0090c5] text-white rounded-full px-8 py-6 text-lg group"
              onClick={onSelectPlan}
              data-testid="hero-clientes-btn"
            >
              <Rocket className="mr-2 group-hover:animate-bounce" weight="fill" />
              Ver Planes
              <ArrowRight className="ml-2 group-hover:translate-x-1 transition-transform" />
            </Button>
            <Button
              size="lg"
              variant="outline"
              className="border-[#FF6B35] text-[#FF6B35] hover:bg-[#FF6B35] hover:text-white rounded-full px-8 py-6 text-lg"
              onClick={() => window.open("https://wifi5gs-social-frontend-vdmi.vercel.app/", "_blank")}
              data-testid="hero-tecnicos-btn"
            >
              <Users className="mr-2" weight="fill" />
              Portal Técnicos
            </Button>
          </div>
        </motion.div>
        <div className="flex justify-center gap-2 mt-12">
          {CAROUSEL_IMAGES.map((_, index) => (
            <button
              key={index}
              type="button"
              className={`w-3 h-3 rounded-full transition-all ${index === currentImage ? "bg-[#00A8E8] w-8" : "bg-white/30"}`}
              onClick={() => setCurrentImage(index)}
              data-testid={`carousel-dot-${index}`}
            />
          ))}
        </div>
      </div>
      <motion.div className="absolute bottom-8 left-1/2 transform -translate-x-1/2" animate={{ y: [0, 10, 0] }} transition={{ duration: 1.5, repeat: Infinity }}>
        <div className="w-6 h-10 border-2 border-white/30 rounded-full flex justify-center pt-2">
          <div className="w-1.5 h-3 bg-[#00A8E8] rounded-full" />
        </div>
      </motion.div>
    </section>
  );
};

const PlansSection = ({ onSelectPlan, plans }) => {
  const planIcons = [WifiHigh, Rocket, ShieldCheck];
  return (
    <section id="planes" className="py-24 bg-[#050505] relative" data-testid="plans-section">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_#00A8E8_0%,_transparent_50%)] opacity-5" />
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 relative">
        <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="text-center mb-16">
          <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4">Elige tu Plan Ideal</h2>
          <p className="text-gray-400 text-lg max-w-2xl mx-auto">Velocidades adaptadas a tus necesidades.</p>
        </motion.div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {plans.map((plan, index) => {
            const Icon = planIcons[index] || WifiHigh;
            const isPopular = plan.id === "300m";
            return (
              <motion.div key={plan.id} initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: index * 0.1 }}>
                <Card
                  className={`relative bg-[#0F0F10]/80 backdrop-blur-xl border-white/10 hover:border-[#00A8E8]/50 transition-all duration-300 h-full ${isPopular ? "ring-2 ring-[#FF6B35] scale-105" : ""}`}
                  data-testid={`plan-card-${plan.id}`}
                >
                  {isPopular && (
                    <div className="absolute -top-3 left-1/2 transform -translate-x-1/2 bg-[#FF6B35] text-white text-xs font-bold px-4 py-1 rounded-full">POPULAR</div>
                  )}
                  <CardHeader className="text-center pb-4">
                    <div className={`w-16 h-16 mx-auto mb-4 rounded-2xl flex items-center justify-center ${isPopular ? "bg-[#FF6B35]/20" : "bg-[#00A8E8]/20"}`}>
                      <Icon size={32} weight="fill" className={isPopular ? "text-[#FF6B35]" : "text-[#00A8E8]"} />
                    </div>
                    <CardTitle className="text-white text-xl">{plan.name}</CardTitle>
                    <CardDescription className="text-gray-400">{plan.speed}</CardDescription>
                    <div className="mt-4">
                      <span className={`text-4xl font-bold ${isPopular ? "text-[#FF6B35]" : "text-[#00A8E8]"}`}>{plan.price.split("/")[0]}</span>
                      <span className="text-gray-400">/mes</span>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <ul className="space-y-3">
                      {plan.features.map((feature, i) => (
                        <li key={i} className="flex items-center gap-2 text-gray-300 text-sm">
                          <Check size={16} className={isPopular ? "text-[#FF6B35]" : "text-[#00A8E8]"} weight="bold" />
                          {feature}
                        </li>
                      ))}
                    </ul>
                    <Button
                      className={`w-full rounded-full ${isPopular ? "bg-[#FF6B35] hover:bg-[#e55a2a]" : "bg-[#00A8E8] hover:bg-[#0090c5]"} text-white mt-4`}
                      onClick={() => onSelectPlan(plan)}
                      data-testid={`select-plan-${plan.id}`}
                    >
                      Seleccionar Plan
                    </Button>
                  </CardContent>
                </Card>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

const MekaplaceSection = () => (
  <section id="mekaplace" className="py-24 relative overflow-hidden" data-testid="mekaplace-section">
    <div
      className="absolute inset-0 bg-cover bg-center"
      style={{
        backgroundImage:
          "url('https://images.unsplash.com/photo-1773999088234-b7c26a681ff8?crop=entropy&cs=srgb&fm=jpg&ixid=M3w4NjA1NzV8MHwxfHNlYXJjaHwxfHxmaWJlciUyMG9wdGljJTIwY2FibGVzJTIwZ2xvd2luZyUyMHRlY2h8ZW58MHx8fHwxNzc0OTkyNzMwfDA&ixlib=rb-4.1.0&q=85')",
      }}
    />
    <div className="absolute inset-0 bg-gradient-to-r from-black/90 via-black/70 to-transparent" />
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
      <div className="max-w-2xl">
        <motion.div initial={{ opacity: 0, x: -30 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }}>
          <span className="inline-block px-4 py-2 rounded-full bg-[#FF6B35]/20 text-[#FF6B35] text-sm font-medium mb-6">NUEVO</span>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-white mb-6">
            Descubre <span className="text-[#FF6B35]">Mekaplace</span>
          </h2>
          <p className="text-lg text-gray-300 mb-8">
            Tu marketplace de servicios tecnológicos. Técnicos certificados y equipos de red en un solo lugar.
          </p>
          <Button
            size="lg"
            className="bg-[#FF6B35] hover:bg-[#e55a2a] text-white rounded-full px-8 py-6 text-lg group"
            onClick={() => window.open("https://wifi5gs-social-frontend-vdmi.vercel.app/hotspot-auth", "_blank")}
            data-testid="mekaplace-btn"
          >
            <Storefront className="mr-2" weight="fill" />
            Visitar Mekaplace
            <ArrowRight className="ml-2 group-hover:translate-x-1 transition-transform" />
          </Button>
        </motion.div>
      </div>
    </div>
  </section>
);

const AuthModal = ({ isOpen, onClose, onSuccess, initialMode = "login" }) => {
  const [mode, setMode] = useState(initialMode);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({ email: "", password: "", name: "", phone: "", cedula: "" });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (mode === "login") {
        await onSuccess.login(formData.email, formData.password);
        toast.success("¡Bienvenido de vuelta!");
      } else {
        await onSuccess.register(formData);
        toast.success("¡Cuenta creada exitosamente!");
      }
      onClose();
    } catch (error) {
      toast.error(error.response?.data?.detail || "Error de autenticación");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="bg-[#0F0F10] border-white/10 text-white max-w-md" data-testid="auth-modal">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold text-center">{mode === "login" ? "Iniciar Sesión" : "Crear Cuenta"}</DialogTitle>
          <DialogDescription className="text-center text-gray-400">
            {mode === "login" ? "Ingresa tus credenciales" : "Completa tus datos para registrarte"}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4 mt-4">
          {mode === "register" && (
            <div className="space-y-4">
              <div className="relative">
                <User className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
                <Input type="text" placeholder="Nombre completo" className="pl-10 bg-black/40 border-white/10 text-white" value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} required data-testid="register-name" />
              </div>
              <div className="relative">
                <Phone className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
                <Input type="tel" placeholder="Teléfono" className="pl-10 bg-black/40 border-white/10 text-white" value={formData.phone} onChange={(e) => setFormData({ ...formData, phone: e.target.value })} data-testid="register-phone" />
              </div>
              <div className="relative">
                <IdentificationCard className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
                <Input type="text" placeholder="Cédula" className="pl-10 bg-black/40 border-white/10 text-white" value={formData.cedula} onChange={(e) => setFormData({ ...formData, cedula: e.target.value })} data-testid="register-cedula" />
              </div>
            </div>
          )}
          <div className="relative">
            <Envelope className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
            <Input type="email" placeholder="Correo electrónico" className="pl-10 bg-black/40 border-white/10 text-white" value={formData.email} onChange={(e) => setFormData({ ...formData, email: e.target.value })} required data-testid="auth-email" />
          </div>
          <div className="relative">
            <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
            <Input type="password" placeholder="Contraseña" className="pl-10 bg-black/40 border-white/10 text-white" value={formData.password} onChange={(e) => setFormData({ ...formData, password: e.target.value })} required data-testid="auth-password" />
          </div>
          <Button type="submit" className="w-full bg-[#00A8E8] hover:bg-[#0090c5] text-white rounded-full py-6" disabled={loading} data-testid="auth-submit">
            {loading ? <SpinnerGap className="animate-spin mr-2" size={20} /> : null}
            {mode === "login" ? "Iniciar Sesión" : "Crear Cuenta"}
          </Button>
        </form>
        <div className="text-center mt-4">
          <button type="button" className="text-[#00A8E8] hover:underline" onClick={() => setMode(mode === "login" ? "register" : "login")} data-testid="auth-toggle">
            {mode === "login" ? "¿No tienes cuenta? Regístrate" : "¿Ya tienes cuenta? Inicia sesión"}
          </button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

const ChatbotModal = ({ isOpen, onClose, selectedPlan, token, user, onUpdateUser }) => {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [activationCode, setActivationCode] = useState(null);
  const [showInfoForm, setShowInfoForm] = useState(false);
  const [infoForm, setInfoForm] = useState({ name: user?.name || "", cedula: user?.cedula || "", phone: user?.phone || "" });

  useEffect(() => {
    if (isOpen && selectedPlan) {
      setMessages([
        {
          role: "assistant",
          content: `¡Hola! Has seleccionado **${selectedPlan.name}** (${selectedPlan.speed}) por ${selectedPlan.price}.\n\n¿Deseas activar? Escribe "activar" para generar tu código.`,
        },
      ]);
      setActivationCode(null);
    }
  }, [isOpen, selectedPlan]);

  const sendMessage = async () => {
    if (!input.trim() || loading) return;
    const userMessage = input.trim();
    setInput("");
    setMessages((prev) => [...prev, { role: "user", content: userMessage }]);
    setLoading(true);
    try {
      const response = await axios.post(
        `${API}/chat`,
        { message: userMessage, plan_id: selectedPlan?.id },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setMessages((prev) => [...prev, { role: "assistant", content: response.data.response }]);
      if (response.data.activation_code) setActivationCode(response.data.activation_code);
      if (response.data.requires_info) setShowInfoForm(true);
    } catch {
      toast.error("Error al enviar mensaje");
    } finally {
      setLoading(false);
    }
  };

  const submitInfo = async () => {
    setLoading(true);
    try {
      const response = await axios.post(
        `${API}/chat/update-info`,
        { ...infoForm, plan_id: selectedPlan?.id },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      if (response.data.success) {
        setActivationCode(response.data.activation_code);
        setShowInfoForm(false);
        onUpdateUser({ ...user, ...infoForm });
        const syncMessage = response.data.mikrotik_synced
          ? "Código sincronizado con MikroTik."
          : "Pendiente de sincronización con MikroTik.";
        setMessages((prev) => [
          ...prev,
          {
            role: "assistant",
            content: `Tu código: **${response.data.activation_code}**\n\n${syncMessage}`,
          },
        ]);
        toast.success("¡Código generado!");
      }
    } catch {
      toast.error("Error al actualizar información");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="bg-[#0F0F10] border-white/10 text-white max-w-lg h-[80vh] flex flex-col" data-testid="chatbot-modal">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <ChatCircleDots weight="fill" className="text-[#00A8E8]" />
            Asistente WIFI5GS
          </DialogTitle>
          {selectedPlan && (
            <DialogDescription className="text-gray-400">
              Plan: {selectedPlan.name} — {selectedPlan.speed}
            </DialogDescription>
          )}
        </DialogHeader>
        <ScrollArea className="flex-1 pr-4">
          <div className="space-y-4 py-4">
            {messages.map((msg, index) => (
              <motion.div key={index} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}>
                <div className={`max-w-[80%] rounded-2xl px-4 py-3 ${msg.role === "user" ? "bg-[#00A8E8] text-white" : "bg-white/10 text-gray-200"}`}>
                  <p className="whitespace-pre-wrap text-sm">{msg.content}</p>
                </div>
              </motion.div>
            ))}
            {loading && (
              <div className="flex justify-start">
                <div className="bg-white/10 rounded-2xl px-4 py-3">
                  <SpinnerGap className="animate-spin text-[#00A8E8]" size={20} />
                </div>
              </div>
            )}
          </div>
        </ScrollArea>
        {showInfoForm && (
          <div className="border-t border-white/10 pt-4 space-y-3">
            <p className="text-sm text-gray-400">Completa tu información:</p>
            <Input placeholder="Nombre" value={infoForm.name} onChange={(e) => setInfoForm({ ...infoForm, name: e.target.value })} className="bg-black/40 border-white/10 text-white" data-testid="chat-info-name" />
            <Input placeholder="Cédula" value={infoForm.cedula} onChange={(e) => setInfoForm({ ...infoForm, cedula: e.target.value })} className="bg-black/40 border-white/10 text-white" data-testid="chat-info-cedula" />
            <Input placeholder="Teléfono" value={infoForm.phone} onChange={(e) => setInfoForm({ ...infoForm, phone: e.target.value })} className="bg-black/40 border-white/10 text-white" data-testid="chat-info-phone" />
            <Button onClick={submitInfo} className="w-full bg-[#00A8E8]" disabled={loading} data-testid="chat-submit-info">
              {loading ? <SpinnerGap className="animate-spin mr-2" size={20} /> : null}
              Enviar y generar código
            </Button>
          </div>
        )}
        {activationCode && (
          <div className="border-t border-white/10 pt-4">
            <div className="bg-[#00A8E8]/20 border border-[#00A8E8] rounded-xl p-4 text-center">
              <Key weight="fill" className="mx-auto text-[#00A8E8] mb-2" size={32} />
              <p className="text-sm text-gray-400">Código de activación</p>
              <p className="text-2xl font-mono font-bold text-[#00A8E8]" data-testid="activation-code">
                {activationCode}
              </p>
            </div>
          </div>
        )}
        {!showInfoForm && (
          <div className="border-t border-white/10 pt-4">
            <div className="flex gap-2">
              <Input
                placeholder="Escribe tu mensaje..."
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && sendMessage()}
                className="bg-black/40 border-white/10 text-white flex-1"
                disabled={loading}
                data-testid="chat-input"
              />
              <Button onClick={sendMessage} className="bg-[#00A8E8] rounded-full" disabled={loading} data-testid="chat-send">
                <PaperPlaneTilt weight="fill" />
              </Button>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
};

const Dashboard = ({ user, token }) => {
  const [activationCodes, setActivationCodes] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchCodes = async () => {
      try {
        const response = await axios.get(`${API}/activation-codes`, { headers: { Authorization: `Bearer ${token}` } });
        setActivationCodes(response.data);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    fetchCodes();
  }, [token]);

  if (!user) return <Navigate to="/" replace />;

  return (
    <div className="min-h-screen bg-[#050505] pt-20" data-testid="dashboard-page">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <Card className="bg-[#0F0F10]/80 backdrop-blur-xl border-white/10 mb-8">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 rounded-full bg-[#00A8E8]/20 flex items-center justify-center">
                  <User weight="fill" className="text-[#00A8E8]" size={32} />
                </div>
                <div>
                  <CardTitle className="text-white text-xl">{user.name}</CardTitle>
                  <CardDescription className="text-gray-400">{user.email}</CardDescription>
                </div>
              </div>
              <Button variant="outline" className="border-white/10 text-gray-400 hover:text-white" onClick={() => navigate("/")} data-testid="back-home">
                <House className="mr-2" />
                Inicio
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-black/40 rounded-xl p-4">
                <p className="text-gray-400 text-sm">Teléfono</p>
                <p className="text-white font-medium">{user.phone || "—"}</p>
              </div>
              <div className="bg-black/40 rounded-xl p-4">
                <p className="text-gray-400 text-sm">Cédula</p>
                <p className="text-white font-medium">{user.cedula || "—"}</p>
              </div>
              <div className="bg-black/40 rounded-xl p-4">
                <p className="text-gray-400 text-sm">Códigos</p>
                <p className="text-[#00A8E8] font-bold text-2xl">{activationCodes.length}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <h2 className="text-2xl font-bold text-white mb-6">Mis códigos de activación</h2>
        {loading ? (
          <div className="text-center py-12">
            <SpinnerGap className="animate-spin mx-auto text-[#00A8E8]" size={48} />
          </div>
        ) : activationCodes.length === 0 ? (
          <Card className="bg-[#0F0F10]/80 border-white/10">
            <CardContent className="text-center py-12">
              <p className="text-gray-400">No hay códigos aún</p>
              <Button className="mt-6 bg-[#00A8E8] rounded-full" onClick={() => navigate("/")} data-testid="go-to-plans">
                Ver planes
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {activationCodes.map((code, index) => (
              <motion.div key={code.id} initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: index * 0.05 }}>
                <Card className="bg-[#0F0F10]/80 border-white/10" data-testid={`code-card-${code.code}`}>
                  <CardHeader>
                    <CardTitle className="text-white">{code.plan_name}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-xl font-mono text-[#00A8E8] text-center">{code.code}</p>
                    <p className="text-sm text-gray-500 mt-2 text-center">{new Date(code.created_at).toLocaleDateString()}</p>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

const Footer = () => (
  <footer className="bg-[#0F0F10] border-t border-white/10 py-12" data-testid="footer">
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-center justify-between gap-6">
      <div className="flex items-center gap-3">
        <img src={LOGO_URL} alt="WIFI5GS" className="h-10 w-10" />
        <span className="text-white font-bold text-xl">WIFI5GS</span>
      </div>
      <div className="flex gap-6">
        <a href="#planes" className="text-gray-400 hover:text-white">
          Planes
        </a>
        <a href="#mekaplace" className="text-gray-400 hover:text-white">
          Mekaplace
        </a>
        <a href="https://wifi5gs-social-frontend-vdmi.vercel.app/" target="_blank" rel="noopener noreferrer" className="text-[#FF6B35] hover:text-[#ff8555]">
          Técnicos
        </a>
      </div>
      <p className="text-gray-500 text-sm">© {new Date().getFullYear()} WIFI5GS</p>
    </div>
  </footer>
);

const HomePage = ({ auth, onAuthClick }) => {
  const [plans, setPlans] = useState([]);
  const [selectedPlan, setSelectedPlan] = useState(null);
  const [chatOpen, setChatOpen] = useState(false);

  useEffect(() => {
    axios
      .get(`${API}/plans`)
      .then((res) => setPlans(res.data))
      .catch(console.error);
  }, []);

  const handleSelectPlan = (plan) => {
    if (!auth.user) {
      onAuthClick();
      toast.info("Inicia sesión para seleccionar un plan");
      return;
    }
    setSelectedPlan(plan);
    setChatOpen(true);
  };

  return (
    <>
      <HeroSection onSelectPlan={() => document.getElementById("planes")?.scrollIntoView({ behavior: "smooth" })} />
      <PlansSection plans={plans} onSelectPlan={handleSelectPlan} />
      <MekaplaceSection />
      <Footer />
      <ChatbotModal
        isOpen={chatOpen}
        onClose={() => setChatOpen(false)}
        selectedPlan={selectedPlan}
        token={auth.token}
        user={auth.user}
        onUpdateUser={auth.setUser}
      />
    </>
  );
};

function App() {
  const auth = useAuth();
  const [authModalOpen, setAuthModalOpen] = useState(false);

  if (auth.loading) {
    return (
      <div className="min-h-screen bg-[#050505] flex items-center justify-center">
        <SpinnerGap className="animate-spin text-[#00A8E8]" size={48} />
      </div>
    );
  }

  return (
    <div className="App bg-[#050505] min-h-screen">
      <BrowserRouter>
        <Header user={auth.user} onLogout={auth.logout} onAuthClick={() => setAuthModalOpen(true)} />
        <Routes>
          <Route path="/" element={<HomePage auth={auth} onAuthClick={() => setAuthModalOpen(true)} />} />
          <Route
            path="/dashboard"
            element={auth.user ? <Dashboard user={auth.user} token={auth.token} /> : <Navigate to="/" replace />}
          />
        </Routes>
        <AuthModal isOpen={authModalOpen} onClose={() => setAuthModalOpen(false)} onSuccess={auth} />
        <Toaster position="top-right" richColors />
      </BrowserRouter>
    </div>
  );
}

export default App;

