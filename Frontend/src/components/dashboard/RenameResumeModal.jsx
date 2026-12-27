import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import Modal from "@/components/ui/Modal";
import Input from "@/components/ui/Input";
import Button from "@/components/ui/Button";
import { renameResumeSchema } from "@/utils/validators";

export default function RenameResumeModal({ resume, onClose, onRename, loading = false }) {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(renameResumeSchema),
    defaultValues: { title: "" },
  });

  useEffect(() => {
    if (resume) {
      reset({ title: resume.title || "" });
    }
  }, [resume, reset]);

  const submit = handleSubmit((values) => onRename(resume._id, values.title));

  return (
    <Modal
      open={Boolean(resume)}
      onClose={loading ? undefined : onClose}
      title="Rename resume"
      description="Update the display name used on your dashboard and exported filenames."
      size="sm"
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={loading}>
            Cancel
          </Button>
          <Button variant="primary" onClick={submit} loading={loading}>
            Save title
          </Button>
        </>
      }
    >
      <form onSubmit={submit}>
        <Input
          label="New title"
          autoFocus
          placeholder="Untitled Resume"
          error={errors.title?.message}
          {...register("title")}
        />
      </form>
    </Modal>
  );
}
