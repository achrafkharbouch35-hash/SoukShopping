import SellerDashboard from "./pages/SellerDashboard";
import { useState } from "react";
import { supabase } from "./supabase";
import {
  ShoppingBag,
  Store,
  UserRound,
  Mail,
  Lock,
  User,
  ArrowRight,
  Eye,
  EyeOff,
} from "lucide-react";

export default function App() {
  const currentPath = window.location.pathname;

if (currentPath === "/seller") {
  return <SellerDashboard />;
}
  const [mode, setMode] = useState("login");
  const [role, setRole] = useState("customer");
  const [language, setLanguage] = useState("fr");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [user, setUser] = useState(null);

  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    
 
  });

  const ar = language === "ar";

  const words = {
    fr: {
      login: "Connexion",
      signup: "Créer un compte",
      welcome: "Bienvenue chez SoukShopping",
      subtitle: "La mode marocaine, réunie au même endroit.",
      name: "Nom complet",
      email: "Adresse e-mail",
      password: "Mot de passe",
      customer: "Acheteur",
      seller: "Vendeur",
      loginButton: "Se connecter",
      signupButton: "Créer mon compte",
      noAccount: "Pas encore de compte ?",
      haveAccount: "Déjà un compte ?",
      create: "S'inscrire",
      connect: "Se connecter",
      choose: "Je souhaite rejoindre SoukShopping comme",
      logout: "Déconnexion",
      account: "Mon espace",
    },
    ar: {
      login: "تسجيل الدخول",
      signup: "إنشاء حساب",
      welcome: "مرحباً بك في سوق شوبينغ",
      subtitle: "الأزياء المغربية، كلها في مكان واحد.",
      name: "الاسم الكامل",
      email: "البريد الإلكتروني",
      password: "كلمة المرور",
      customer: "مشتري",
      seller: "بائع",
      loginButton: "تسجيل الدخول",
      signupButton: "إنشاء حسابي",
      noAccount: "ليس لديك حساب؟",
      haveAccount: "لديك حساب بالفعل؟",
      create: "سجل الآن",
      connect: "الدخول",
      choose: "أريد الانضمام إلى سوق شوبينغ بصفتي",
      logout: "تسجيل الخروج",
      account: "حسابي",
    },
  }[language];

  async function handleSubmit(e) {
    e.preventDefault();
    setMessage("");
    setLoading(true);

    try {
      if (mode === "signup") {
        const { data, error } = await supabase.auth.signUp({
          email: form.email,
          password: form.password,
          options: {
            data: {
              full_name: form.name,
              requested_role: role,
            },
          },
        });

        if (error) throw error;

        setMessage(
          data.session
            ? "Compte créé avec succès !"
            : "Compte créé. Vérifie ton e-mail pour confirmer ton inscription."
        );
      } else {
        const { error } = await supabase.auth.signInWithPassword({
          email: form.email,
          password: form.password,
        });

        if (error) throw error;
      }
    } catch (error) {
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleLogout() {
    await supabase.auth.signOut();
    setUser(null);
  }

  if (user) {
    return (
      <main className="account-page" dir={ar ? "rtl" : "ltr"}>
        <h1>SoukShopping</h1>
        <p>{words.account}</p>
        <p>{user.email}</p>
        <button className="main-button" onClick={handleLogout}>
          {words.logout}
        </button>
      </main>
    );
  }

  return (
    <main className="auth-page" dir={ar ? "rtl" : "ltr"}>
      <div className="auth-image">
        <div className="image-overlay">
          <span>SOOKSHOPPING</span>
          <h1>Discover your style.</h1>
          <p>Fashion • Morocco • Community</p>
        </div>
      </div>

      <section className="auth-panel">
        <header className="auth-header">
          <a className="brand" href="#">
            Souk<span>Shopping.</span>
          </a>

          <button
            className="language-switch"
            onClick={() => setLanguage(ar ? "fr" : "ar")}
          >
            {ar ? "FR" : "العربية"}
          </button>
        </header>

        <div className="auth-content">
          <div className="auth-icon">
            <ShoppingBag size={25} />
          </div>

          <span className="auth-label">SOUKSHOPPING</span>
          <h2>{words.welcome}</h2>
          <p className="auth-subtitle">{words.subtitle}</p>

          <div className="mode-tabs">
            <button
              className={mode === "login" ? "selected" : ""}
              onClick={() => {
                setMode("login");
                setMessage("");
              }}
            >
              {words.login}
            </button>

            <button
              className={mode === "signup" ? "selected" : ""}
              onClick={() => {
                setMode("signup");
                setMessage("");
              }}
            >
              {words.signup}
            </button>
          </div>

          <form onSubmit={handleSubmit}>
            {mode === "signup" && (
              <>
                <label>{words.name}</label>
                <div className="input-box">
                  <User size={18} />
                  <input
                    required
                    placeholder={words.name}
                    value={form.name}
                    onChange={(e) =>
                      setForm({ ...form, name: e.target.value })
                    }
                  />
                </div>

                <label>{words.choose}</label>
                <div className="role-options">
                  <button
                    type="button"
                    className={role === "customer" ? "role-active" : ""}
                    onClick={() => setRole("customer")}
                  >
                    <UserRound size={19} />
                    {words.customer}
                  </button>

                  <button
                    type="button"
                    className={role === "seller" ? "role-active" : ""}
                    onClick={() => setRole("seller")}
                  >
                    <Store size={19} />
                    {words.seller}
                  </button>
                </div>
              </>
            )}

            <label>{words.email}</label>
            <div className="input-box">
              <Mail size={18} />
              <input
                required
                type="email"
                placeholder="exemple@email.com"
                value={form.email}
                onChange={(e) =>
                  setForm({ ...form, email: e.target.value })
                }
              />
            </div>

            <label>{words.password}</label>
            <div className="input-box">
              <Lock size={18} />
              <input
                required
                minLength={6}
                type={showPassword ? "text" : "password"}
                placeholder="••••••••"
                value={form.password}
                onChange={(e) =>
                  setForm({ ...form, password: e.target.value })
                }
              />

              <button
                type="button"
                className="eye-button"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>

            {message && (
              <div className="message-box">{message}</div>
            )}

            <button className="main-button" disabled={loading}>
              {loading
                ? "..."
                : mode === "login"
                  ? words.loginButton
                  : words.signupButton}
              <ArrowRight size={18} />
            </button>
          </form>

          <p className="switch-text">
            {mode === "login" ? words.noAccount : words.haveAccount}
            <button
              onClick={() => {
                setMode(mode === "login" ? "signup" : "login");
                setMessage("");
              }}
            >
              {mode === "login" ? words.create : words.connect}
            </button>
          </p>
        </div>

        <footer className="auth-footer">
          © 2026 SoukShopping — Morocco
        </footer>
      </section>
    </main>
  );
}

