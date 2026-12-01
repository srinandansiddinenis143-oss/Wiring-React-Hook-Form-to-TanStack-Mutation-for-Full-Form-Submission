import { useForm } from "react-hook-form";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { createThread } from "../services/threadApi";

export default function ThreadForm() {
  const queryClient = useQueryClient();

  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors },
  } = useForm({ defaultValues: { title: "", body: "" } });

  const mutation = useMutation({
    mutationFn: (data) => createThread(data),
    onSuccess: () => {
      // Refetch the list so the new thread shows up, then clear the form.
      queryClient.invalidateQueries({ queryKey: ["threads"] });
      reset();
    },
    onError: (error) => {
      // Show server validation errors inline under the matching field.
      const fieldErrors = error.response?.data?.errors;
      if (fieldErrors && typeof fieldErrors === "object" && Object.keys(fieldErrors).length > 0) {
        Object.entries(fieldErrors).forEach(([field, message]) => {
          setError(field, { type: "server", message });
        });
        return;
      }
      // No field detail (network error, 500, ...): show a form-wide message.
      setError("root.server", { message: "Could not save. Please try again." });
    },
  });

  // handleSubmit runs client validation first, then calls this with valid data.
  const onSubmit = (data) => {
    mutation.mutate(data);
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <div className="field">
        <label htmlFor="title">Title</label>
        <input
          id="title"
          {...register("title", { required: "Title is required" })}
        />
        {errors.title && <p role="alert">{errors.title.message}</p>}
      </div>

      <div className="field">
        <label htmlFor="body">Body</label>
        <textarea
          id="body"
          {...register("body", { required: "Body is required" })}
        />
        {errors.body && <p role="alert">{errors.body.message}</p>}
      </div>

      {/* Form-wide server error (not tied to a single field) */}
      {errors.root?.server && <p role="alert">{errors.root.server.message}</p>}

      <button type="submit" disabled={mutation.isPending}>
        {mutation.isPending ? "Creating…" : "Create thread"}
      </button>
    </form>
  );
}
