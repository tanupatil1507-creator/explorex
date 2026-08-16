import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft, ArrowRight, Eye, EyeOff, LockKeyhole, Mail, ShieldCheck } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { Link, useNavigate } from "react-router-dom";
import { z } from "zod";
import { Logo } from "@/components/common/Logo";
import { Button } from "@/components/ui/Button";
import { images } from "@/config/images";
import { ApiError } from "@/services/http";
import { userApi } from "@/services/userApi";
import { useAppStore } from "@/store/useAppStore";

type AuthMode = "login" | "signup";
const schema = z.object({
  name: z.string().optional(),
  email: z.email("Enter a valid email"),
  password: z.string().optional(),
});
type Values = z.infer<typeof schema>;

const content = {
  login: { eyebrow: "Welcome back", title: "Your next story is waiting.", copy: "Log in to continue with your saved places and trips.", button: "Log in" },
  signup: { eyebrow: "Join ExploreX", title: "Start with a blank map.", copy: "Your new account begins empty. Everything in it will be something you explored or saved.", button: "Create account" },
} as const;

export function AuthPage({ mode }: { mode: AuthMode }) {
  const navigate = useNavigate();
  const hydrateAccount = useAppStore((state) => state.hydrateAccount);
  const showToast = useAppStore((state) => state.showToast);
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const { register, handleSubmit, setError, formState: { errors } } = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: { name: "", email: "", password: "" },
  });

  const details = content[mode];
  const submit = async (values: Values) => {
    if (!values.password || values.password.length < 10) {
      setError("password", { message: "Use at least 10 characters" });
      return;
    }
    if (mode === "signup" && (!values.name || values.name.trim().length < 2)) {
      setError("name", { message: "Enter your name" });
      return;
    }
    setSubmitting(true);
    try {
      const result = mode === "signup"
        ? await userApi.register({ name: values.name!.trim(), email: values.email, password: values.password })
        : await userApi.login({ email: values.email, password: values.password });
      const [favorites, trips, searches] = mode === "signup"
        ? [{ items: [] }, { items: [] }, { items: [] }]
        : await Promise.all([userApi.favorites(), userApi.trips(), userApi.searches()]);
      hydrateAccount(result.user, favorites.items, trips.items, searches.items);
      showToast(
        mode === "login" ? "Welcome back" : "Account created",
        mode === "signup" ? "Your account is empty and ready to make your own." : "Your saved places are ready.",
      );
      navigate("/profile");
    } catch (error) {
      setError("email", { message: error instanceof ApiError ? error.message : "Could not access your account" });
      setSubmitting(false);
    }
  };

  return <main className="grid min-h-screen lg:grid-cols-[.9fr_1.1fr]">
    <section className="relative hidden overflow-hidden bg-[#111] lg:block">
      <img src={images.hero} className="absolute inset-0 h-full w-full object-cover opacity-70" alt="A serene travel landscape" />
      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-black/20" />
      <div className="absolute left-10 top-8"><Logo light /></div>
      <blockquote className="absolute bottom-12 left-12 right-12 text-white"><p className="font-display max-w-xl text-3xl font-bold leading-[1.35]">The best journeys change the way you see.</p><p className="mt-5 text-sm text-white/60">ExploreX field notes</p></blockquote>
    </section>
    <section className="flex min-h-screen items-center justify-center px-5 py-12">
      <div className="w-full max-w-md">
        <div className="lg:hidden"><Logo /></div>
        <Link to="/" className="mt-10 inline-flex items-center gap-2 text-sm font-bold text-[#666] lg:mt-0"><ArrowLeft size={16} />Back to ExploreX</Link>
        <p className="eyebrow mt-12">{details.eyebrow}</p>
        <h1 className="font-display mt-3 text-4xl font-extrabold tracking-[-.05em]">{details.title}</h1>
        <p className="section-copy mt-3">{details.copy}</p>
        <form onSubmit={handleSubmit(submit)} className="mt-8 space-y-5">
          {mode === "signup" && <label><span className="field-label">Full name</span><input {...register("name")} className={`field ${errors.name ? "field-error" : ""}`} autoComplete="name" />{errors.name && <p className="field-message">{errors.name.message}</p>}</label>}
          <label><span className="field-label">Email address</span><span className={`field flex items-center gap-3 ${errors.email ? "field-error" : ""}`}><Mail size={17} className="text-[#999]" /><input {...register("email")} type="email" autoComplete="email" className="min-w-0 flex-1 outline-none" placeholder="you@example.com" /></span>{errors.email && <p className="field-message">{errors.email.message}</p>}</label>
          <label><span className="field-label">Password</span><span className={`field flex items-center gap-3 ${errors.password ? "field-error" : ""}`}><LockKeyhole size={17} className="text-[#999]" /><input {...register("password")} type={showPassword ? "text" : "password"} autoComplete={mode === "signup" ? "new-password" : "current-password"} className="min-w-0 flex-1 outline-none" placeholder="At least 10 characters" /><button type="button" onClick={() => setShowPassword((value) => !value)} aria-label={showPassword ? "Hide password" : "Show password"}>{showPassword ? <EyeOff size={17} /> : <Eye size={17} />}</button></span>{errors.password && <p className="field-message">{errors.password.message}</p>}</label>
          <Button type="submit" className="w-full" disabled={submitting}>{submitting ? "One moment…" : details.button}<ArrowRight size={17} /></Button>
        </form>
        <p className="mt-7 text-center text-sm text-[#666]">{mode === "login" ? "New to ExploreX?" : "Already a member?"} <Link className="font-bold text-orange-600" to={mode === "login" ? "/signup" : "/login"}>{mode === "login" ? "Create an account" : "Log in"}</Link></p>
        <p className="mt-7 flex items-center justify-center gap-2 text-xs text-[#999]"><ShieldCheck size={14} /> Encrypted password · Revocable secure session</p>
      </div>
    </section>
  </main>;
}
