import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft, ArrowRight, Check, Eye, EyeOff, LockKeyhole, Mail, ShieldCheck } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { Link, useNavigate } from "react-router-dom";
import { z } from "zod";
import { Logo } from "@/components/common/Logo";
import { Button } from "@/components/ui/Button";
import { mockApi } from "@/services/mockApi";
import { useAppStore } from "@/store/useAppStore";
import { travelImages } from "@/config/images";

type AuthMode = "login" | "signup" | "forgot" | "otp" | "reset";
const schema = z.object({ name: z.string().optional(), email: z.email("Enter a valid email"), password: z.string().optional(), otp: z.string().optional() });
type Values = z.infer<typeof schema>;
const content: Record<AuthMode, { eyebrow: string; title: string; copy: string; button: string }> = {
  login: { eyebrow: "Welcome back", title: "Your next story is waiting.", copy: "Log in to continue planning, saving and travelling.", button: "Log in" },
  signup: { eyebrow: "Join ExploreX", title: "See more of what matters.", copy: "Create an account and build a more personal way to travel.", button: "Create account" },
  forgot: { eyebrow: "Account recovery", title: "Reset, then get back out there.", copy: "We’ll send a secure verification code to your email.", button: "Send code" },
  otp: { eyebrow: "Check your inbox", title: "Enter your six-digit code.", copy: "We sent a mock verification code to traveller@example.com. Use 246810.", button: "Verify code" },
  reset: { eyebrow: "Choose a new password", title: "Make it secure and memorable.", copy: "Use at least eight characters for your new password.", button: "Reset password" },
};

export function AuthPage({ mode }: { mode: AuthMode }) {
  const navigate = useNavigate(); const login = useAppStore((state) => state.login); const showToast = useAppStore((state) => state.showToast); const [showPassword, setShowPassword] = useState(false); const [submitting, setSubmitting] = useState(false); const [complete, setComplete] = useState(false);
  const { register, handleSubmit, setError, formState: { errors } } = useForm<Values>({ resolver: zodResolver(schema), defaultValues: { email: mode === "otp" || mode === "reset" ? "traveller@example.com" : "", password: "", otp: "" } });
  const submit = async (values: Values) => {
    if ((mode === "login" || mode === "signup" || mode === "reset") && (!values.password || values.password.length < 8)) { setError("password", { message: "Use at least 8 characters" }); return; }
    if (mode === "signup" && (!values.name || values.name.length < 2)) { setError("name", { message: "Enter your name" }); return; }
    if (mode === "otp" && values.otp !== "246810") { setError("otp", { message: "Use the demo code 246810" }); return; }
    setSubmitting(true); await new Promise((resolve) => window.setTimeout(resolve, 650));
    if (mode === "login" || mode === "signup") { const user = await mockApi.login(values.email); login({ ...user, name: values.name || user.name }); showToast(mode === "login" ? "Welcome back" : "Account created", "Your ExploreX journey is ready."); navigate("/profile"); return; }
    if (mode === "forgot") { navigate("/verify-otp"); return; }
    if (mode === "otp") { navigate("/reset-password"); return; }
    setSubmitting(false); setComplete(true); showToast("Password updated", "You can now log in with your new password.");
  };
  const socialLogin = async (provider: "Google" | "Apple") => {
    setSubmitting(true);
    const user = await mockApi.login(`traveller.${provider.toLowerCase()}@example.com`);
    login({ ...user, name: "ExploreX Traveller" });
    showToast(`${provider} sign-in complete`, "Your secure local demo account is ready.");
    navigate("/profile");
  };
  const details = content[mode];
  return <main className="grid min-h-screen lg:grid-cols-[.9fr_1.1fr]"><section className="relative hidden overflow-hidden bg-[#111] lg:block"><img src={travelImages[3]} className="absolute inset-0 h-full w-full object-cover opacity-70" alt="A serene travel landscape" /><div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-black/20" /><div className="absolute left-10 top-8"><Logo light /></div><blockquote className="absolute bottom-12 left-12 right-12 text-white"><p className="font-display max-w-xl text-3xl font-bold leading-[1.35]">“The best journeys don’t just change the view. They change the way you see.”</p><p className="mt-5 text-sm text-white/60">ExploreX field notes · Kyoto</p></blockquote></section><section className="flex min-h-screen items-center justify-center px-5 py-12"><div className="w-full max-w-md"><div className="lg:hidden"><Logo /></div><Link to="/" className="mt-10 inline-flex items-center gap-2 text-sm font-bold text-[#666] lg:mt-0"><ArrowLeft size={16} />Back to ExploreX</Link>{complete ? <div className="py-16 text-center"><span className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-green-100 text-green-600"><Check size={30} /></span><h1 className="font-display mt-5 text-3xl font-extrabold">Password reset</h1><p className="section-copy mt-3">Your password was updated successfully.</p><Button className="mt-7" onClick={() => navigate("/login")}>Continue to login</Button></div> : <><p className="eyebrow mt-12">{details.eyebrow}</p><h1 className="font-display mt-3 text-4xl font-extrabold tracking-[-.05em]">{details.title}</h1><p className="section-copy mt-3">{details.copy}</p><form onSubmit={handleSubmit(submit)} className="mt-8 space-y-5">{mode === "signup" && <label><span className="field-label">Full name</span><input {...register("name")} className={`field ${errors.name ? "field-error" : ""}`} placeholder="Maya Chen" />{errors.name && <p className="field-message">{errors.name.message}</p>}</label>}{mode !== "otp" && mode !== "reset" && <label><span className="field-label">Email address</span><span className={`field flex items-center gap-3 ${errors.email ? "field-error" : ""}`}><Mail size={17} className="text-[#999]" /><input {...register("email")} type="email" className="min-w-0 flex-1 outline-none" placeholder="you@example.com" /></span>{errors.email && <p className="field-message">{errors.email.message}</p>}</label>}{mode === "otp" && <label><span className="field-label">Verification code</span><input {...register("otp")} inputMode="numeric" maxLength={6} className={`field text-center text-2xl font-bold tracking-[.45em] ${errors.otp ? "field-error" : ""}`} placeholder="000000" />{errors.otp && <p className="field-message">{errors.otp.message}</p>}</label>}{(mode === "login" || mode === "signup" || mode === "reset") && <label><span className="field-label">{mode === "reset" ? "New password" : "Password"}</span><span className={`field flex items-center gap-3 ${errors.password ? "field-error" : ""}`}><LockKeyhole size={17} className="text-[#999]" /><input {...register("password")} type={showPassword ? "text" : "password"} className="min-w-0 flex-1 outline-none" placeholder="At least 8 characters" /><button type="button" onClick={() => setShowPassword((value) => !value)} aria-label={showPassword ? "Hide password" : "Show password"}>{showPassword ? <EyeOff size={17} /> : <Eye size={17} />}</button></span>{errors.password && <p className="field-message">{errors.password.message}</p>}</label>}{mode === "login" && <div className="text-right"><Link className="text-sm font-bold text-orange-600" to="/forgot-password">Forgot password?</Link></div>}<Button type="submit" className="w-full" disabled={submitting}>{submitting ? "One moment…" : details.button}<ArrowRight size={17} /></Button></form>{(mode === "login" || mode === "signup") && <><div className="my-7 flex items-center gap-3 text-xs text-[#999]"><span className="h-px flex-1 bg-[#eee]" />OR CONTINUE WITH<span className="h-px flex-1 bg-[#eee]" /></div><div className="grid grid-cols-2 gap-3"><Button variant="secondary" disabled={submitting} onClick={() => socialLogin("Google")}>Google</Button><Button variant="secondary" disabled={submitting} onClick={() => socialLogin("Apple")}>Apple</Button></div><p className="mt-7 text-center text-sm text-[#666]">{mode === "login" ? "New to ExploreX?" : "Already a member?"} <Link className="font-bold text-orange-600" to={mode === "login" ? "/signup" : "/login"}>{mode === "login" ? "Create an account" : "Log in"}</Link></p></>}<p className="mt-7 flex items-center justify-center gap-2 text-xs text-[#999]"><ShieldCheck size={14} /> Secure local demo · No real account is created</p></>}</div></section></main>;
}
