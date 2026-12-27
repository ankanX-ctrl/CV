import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { CheckCircle2, Lock } from "lucide-react";
import { toast } from "sonner";
import AuthLayout from "@/layouts/AuthLayout";
import Input from "@/components/ui/Input";
import Button from "@/components/ui/Button";
import { authService } from "@/services/auth.service";
import { resetPasswordSchema } from "@/utils/validators";
import { getApiErrorMessage } from "@/utils/format";

export default function ResetPasswordPage() {
  const { token } = useParams();
  const navigate = useNavigate();
  const [serverError, setServerError] = useState("");
  const [done, setDone] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: { password: "", confirmPassword: "" },
  });

  const onSubmit = async (values) => {
    setServerError("");
    try {
      const data = await authService.resetPassword(token, values.password);
      setDone(true);
      toast.success(data?.message || "Password reset successfully!");
    } catch (error) {
      const msg = getApiErrorMessage(error, "Invalid or expired reset link");
      setServerError(msg);
      toast.error(msg);
    }
  };

  return (
    <AuthLayout
      title="Set a new password"
      subtitle="Choose a strong password with at least 8 characters."
    >
      {done ? (
        <div className="rounded-2xl border border-emerald-200 dark:border-emerald-500/30 bg-emerald-50/70 dark:bg-emerald-500/10 p-6 space-y-4 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-emerald-100 dark:bg-emerald-500/20 text-emerald-600 dark:text-emerald-400">
            <CheckCircle2 className="h-6 w-6" />
          </div>
          <h3 className="text-base font-semibold text-ink">Password updated</h3>
          <p className="text-sm text-ink-secondary">
            Your password has been changed. Sign in with your new credentials.
          </p>
          <Button className="w-full" onClick={() => navigate("/login")}>
            Proceed to sign in
          </Button>
        </div>
      ) : (
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
          {serverError && (
            <div className="rounded-lg border border-rose-200 dark:border-rose-500/30 bg-rose-50 dark:bg-rose-500/10 px-3.5 py-2.5 text-xs font-medium text-rose-700 dark:text-rose-300">
              {serverError}
            </div>
          )}

          <Input
            label="New password"
            type="password"
            placeholder="At least 8 characters"
            autoComplete="new-password"
            leftIcon={<Lock className="h-4 w-4" />}
            error={errors.password?.message}
            {...register("password")}
          />

          <Input
            label="Confirm new password"
            type="password"
            placeholder="Repeat your new password"
            autoComplete="new-password"
            leftIcon={<Lock className="h-4 w-4" />}
            error={errors.confirmPassword?.message}
            {...register("confirmPassword")}
          />

          <Button type="submit" size="lg" className="w-full" loading={isSubmitting}>
            Reset password
          </Button>

          <p className="text-center text-xs text-ink-muted pt-2">
            Need a new link?{" "}
            <Link
              to="/forgot-password"
              className="font-medium text-brand-600 dark:text-brand-400 hover:underline"
            >
              Request another reset email
            </Link>
          </p>
        </form>
      )}
    </AuthLayout>
  );
}
