import { useState } from "react";
import { Link } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft, CheckCircle2, Mail } from "lucide-react";
import { toast } from "sonner";
import AuthLayout from "@/layouts/AuthLayout";
import Input from "@/components/ui/Input";
import Button from "@/components/ui/Button";
import { authService } from "@/services/auth.service";
import { forgotPasswordSchema } from "@/utils/validators";
import { getApiErrorMessage } from "@/utils/format";

export default function ForgotPasswordPage() {
  const [submittedMessage, setSubmittedMessage] = useState("");
  const [serverError, setServerError] = useState("");

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: { email: "" },
  });

  const onSubmit = async (values) => {
    setServerError("");
    try {
      const data = await authService.forgotPassword(values.email);
      const msg =
        data?.message ||
        "If an account exists with this email, a password reset link has been sent.";
      setSubmittedMessage(msg);
      toast.success("Reset link requested");
    } catch (error) {
      const msg = getApiErrorMessage(error, "Unable to process password reset request");
      setServerError(msg);
      toast.error(msg);
    }
  };

  return (
    <AuthLayout
      title="Forgot your password?"
      subtitle="Enter the email linked to your account and we will send a reset link."
    >
      {submittedMessage ? (
        <div className="rounded-2xl border border-emerald-200 dark:border-emerald-500/30 bg-emerald-50/70 dark:bg-emerald-500/10 p-6 space-y-4 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-emerald-100 dark:bg-emerald-500/20 text-emerald-600 dark:text-emerald-400">
            <CheckCircle2 className="h-6 w-6" />
          </div>
          <h3 className="text-base font-semibold text-ink">Check your inbox</h3>
          <p className="text-sm text-ink-secondary leading-relaxed">{submittedMessage}</p>
          <p className="text-xs text-ink-muted">The reset link expires in 15 minutes.</p>
          <div className="pt-2">
            <Link to="/login">
              <Button variant="secondary" className="w-full" leftIcon={<ArrowLeft className="h-4 w-4" />}>
                Back to sign in
              </Button>
            </Link>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
          {serverError && (
            <div className="rounded-lg border border-rose-200 dark:border-rose-500/30 bg-rose-50 dark:bg-rose-500/10 px-3.5 py-2.5 text-xs font-medium text-rose-700 dark:text-rose-300">
              {serverError}
            </div>
          )}

          <Input
            label="Email address"
            type="email"
            placeholder="you@example.com"
            autoComplete="email"
            leftIcon={<Mail className="h-4 w-4" />}
            error={errors.email?.message}
            {...register("email")}
          />

          <Button type="submit" size="lg" className="w-full" loading={isSubmitting}>
            Send reset link
          </Button>

          <div className="text-center pt-2">
            <Link
              to="/login"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-ink-muted hover:text-ink transition-colors"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to sign in
            </Link>
          </div>
        </form>
      )}
    </AuthLayout>
  );
}
