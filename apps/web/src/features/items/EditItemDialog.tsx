import { type ItemDetailDto, ObjectKind } from '@simbox/contracts';
import { Controller } from 'react-hook-form';
import { z } from 'zod';
import { useUpdateItem } from '../../api/items.queries';
import { useLab } from '../../capabilities/LabContext';
import { CheckList } from '../../ui/CheckList';
import { DialogForm } from '../../ui/DialogForm';
import { SelectField, TextAreaField, TextField } from '../../ui/fields';
import { useToast } from '../../ui/toasts/ToastProvider';
import { useSubmit } from '../../ui/useSubmit';
import { text, useZodForm } from '../../ui/useZodForm';
import { TagPicker } from '../tags/TagPicker';
import { useResolveTags } from '../tags/useResolveTags';
import { editPatch, editValuesOf } from './editPatch';
import { projectChoices } from './projectChoices';

const schema = z.object({
  name: text.required('Enter a name.'),
  description: text.optional(),
  projectId: z.string(),
  centerIds: z.array(z.string()),
  tagIds: z.array(z.string()),
});

/** Edit a device, switch or PDU. The drawer stays open and shows the saved answer. */
export function EditItemDialog({ detail, onClose }: { detail: ItemDetailDto; onClose: () => void }) {
  const { caps, ref } = useLab();
  const { item } = detail;
  const update = useUpdateItem();
  const resolveTags = useResolveTags();
  const toast = useToast();
  const submit = useSubmit();
  const form = useZodForm(schema, editValuesOf(item));
  const isDevice = item.kind === ObjectKind.Device;
  const projects = isDevice ? projectChoices(caps, ref, item.projectId) : [];

  const onValid = (v: z.output<typeof schema>) =>
    submit.run(async () => {
      const tagIds = await resolveTags(v.tagIds);
      const patch = editPatch(item, { ...v, tagIds });
      if (Object.keys(patch).length) await update.mutateAsync({ kind: item.kind, id: item.id, patch });
      toast.show(`${v.name} saved.`);
      onClose();
    });

  return (
    <DialogForm
      title={`Edit ${item.name}`}
      onClose={onClose}
      onSubmit={form.handleSubmit(onValid)}
      submitLabel="Save"
      state={submit}
      fieldErrors={form.formState.errors}
    >
      <TextField label="Name" maxLength={100} {...form.register('name')} />
      {isDevice && (
        <>
          <TextAreaField label="Description" maxLength={500} {...form.register('description')} />
          <SelectField label="Project" {...form.register('projectId')}>
            {projects.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
            <option value="">No project</option>
          </SelectField>
        </>
      )}
      {'tagIds' in item && (
        <Controller
          control={form.control}
          name="tagIds"
          render={({ field }) => <TagPicker value={field.value} onChange={field.onChange} />}
        />
      )}
      {'centerIds' in item && (
        <Controller
          control={form.control}
          name="centerIds"
          render={({ field }) => (
            <CheckList legend="Centers" list={ref.centers} value={field.value} onChange={field.onChange} />
          )}
        />
      )}
    </DialogForm>
  );
}
