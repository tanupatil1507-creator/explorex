import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowRight, Mail } from "lucide-react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { usePublicContent } from "@/contexts/PublicContentContext";
import { publicContentApi } from "@/services/publicContentApi";
import { useAppStore } from "@/store/useAppStore";

const schema = z.object({ email: z.email("Enter a valid email address") });
type FormValues = z.infer<typeof schema>;

export function Newsletter() {
  const content = usePublicContent().content?.newsletter;
  const showToast = useAppStore((state) => state.showToast);
  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm<FormValues>({ resolver: zodResolver(schema) });
  if (!content) return null;
  const submit = async ({ email }: FormValues) => {
    try {
      await publicContentApi.subscribe(email);
      showToast("Subscription confirmed", "Your email is now on the ExploreX update list.");
      reset();
    } catch {
      showToast("Could not subscribe", "Please try again in a moment.");
    }
  };
  return <section className="section-space"><div className="site-container"><div className="relative overflow-hidden rounded-[34px] bg-orange-500 px-6 py-14 text-white sm:px-12 lg:px-20"><div className="absolute -right-20 -top-24 h-80 w-80 rounded-full border-[55px] border-white/10" /><div className="relative grid items-center gap-9 lg:grid-cols-[1fr_.85fr]"><div><span className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-[.17em]"><Mail size={16} />{content.eyebrow}</span><h2 className="font-display mt-5 max-w-2xl text-4xl font-extrabold leading-tight tracking-[-.045em] sm:text-5xl">{content.title}</h2><p className="mt-4 max-w-xl text-white/80">{content.description}</p></div><form onSubmit={handleSubmit(submit)}><div className="flex rounded-2xl bg-white p-2 shadow-xl"><input {...register("email")} type="email" aria-label="Email address" placeholder="you@example.com" className="min-w-0 flex-1 bg-transparent px-3 text-[#111] outline-none" /><button disabled={isSubmitting} type="submit" className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-[#111] text-white disabled:opacity-60" aria-label="Subscribe"><ArrowRight /></button></div>{errors.email && <p className="mt-2 text-sm text-white">{errors.email.message}</p>}<p className="mt-3 text-xs text-white/65">{content.privacyNotice}</p></form></div></div></div></section>;
}
