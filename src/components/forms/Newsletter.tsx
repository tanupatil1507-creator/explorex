import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowRight, Mail } from "lucide-react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { useAppStore } from "@/store/useAppStore";

const schema = z.object({ email: z.email("Enter a valid email address") });
type FormValues = z.infer<typeof schema>;

export function Newsletter() {
  const showToast = useAppStore((state) => state.showToast);
  const { register, handleSubmit, reset, formState: { errors } } = useForm<FormValues>({ resolver: zodResolver(schema) });
  return <section className="section-space"><div className="site-container"><div className="relative overflow-hidden rounded-[34px] bg-orange-500 px-6 py-14 text-white sm:px-12 lg:px-20"><div className="absolute -right-20 -top-24 h-80 w-80 rounded-full border-[55px] border-white/10" /><div className="relative grid items-center gap-9 lg:grid-cols-[1fr_.85fr]"><div><span className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-[.17em]"><Mail size={16} /> The Sunday departure</span><h2 className="font-display mt-5 max-w-2xl text-4xl font-extrabold leading-tight tracking-[-.045em] sm:text-5xl">One beautiful travel idea, once a week.</h2><p className="mt-4 max-w-xl text-white/80">Fresh places, thoughtful guides and no inbox clutter. Just enough inspiration to start dreaming.</p></div><form onSubmit={handleSubmit(() => { showToast("You’re on the list", "Sunday inspiration is heading your way."); reset(); })}><div className="flex rounded-2xl bg-white p-2 shadow-xl"><input {...register("email")} type="email" aria-label="Email address" placeholder="you@example.com" className="min-w-0 flex-1 bg-transparent px-3 text-[#111] outline-none" /><button type="submit" className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-[#111] text-white" aria-label="Subscribe"><ArrowRight /></button></div>{errors.email && <p className="mt-2 text-sm text-white">{errors.email.message}</p>}<p className="mt-3 text-xs text-white/65">By subscribing, you agree to our privacy policy.</p></form></div></div></div></section>;
}
