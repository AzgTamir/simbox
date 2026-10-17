import { useNavigate } from 'react-router';
import { z } from 'zod';
import { useCreateSite } from '../../api/rooms.queries';
import { DialogForm } from '../../ui/DialogForm';
import { TextField } from '../../ui/fields';
import { useToast } from '../../ui/toasts/ToastProvider';
import { useSubmit } from '../../ui/useSubmit';
import { text, useZodForm } from '../../ui/useZodForm';

const schema = z.object({ name: text.required('Enter a name.') });

export function SiteDialog({ onClose }: { onClose: () => void }) {
  const create = useCreateSite();
  const toast = useToast();
  const navigate = useNavigate();
  const submit = useSubmit();
  const form = useZodForm(schema, { name: '' });

  const onValid = (v: z.output<typeof schema>) =>
    submit.run(async () => {
      const site = await create.mutateAsync(v.name);
      toast.show(`Site ${site.name} created.`);
      onClose();
      navigate(`/sites?site=${encodeURIComponent(site.id)}`);
    });

  return (
    <DialogForm
      title="New site"
      onClose={onClose}
      onSubmit={form.handleSubmit(onValid)}
      submitLabel="Create site"
      state={submit}
      fieldErrors={form.formState.errors}
    >
      <TextField label="Name" maxLength={100} placeholder="Jerusalem Lab" autoFocus {...form.register('name')} />
    </DialogForm>
  );
}
