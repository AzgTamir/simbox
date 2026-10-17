import { type HardwareModelDto, ObjectKind } from '@simbox/contracts';
import { useId } from 'react';
import { z } from 'zod';
import { useBulkEdit } from '../../api/devices.queries';
import { useLab } from '../../capabilities/LabContext';
import { DialogForm } from '../../ui/DialogForm';
import { SelectField, TextField, FieldRow } from '../../ui/fields';
import { modelLabel, plural } from '../../ui/format';
import { useToast } from '../../ui/toasts/ToastProvider';
import { FormProblem, useSubmit } from '../../ui/useSubmit';
import { useZodForm } from '../../ui/useZodForm';
import { projectChoices } from '../items/projectChoices';
import { valueForName } from '../tags/tagValues';
import { useResolveTags } from '../tags/useResolveTags';
import { bulkPatch } from './bulkPatch';

const schema = z.object({
  addTag: z.string().trim().max(40, 'Tags are at most 40 characters.'),
  centerId: z.string(),
  modelId: z.string(),
  projectId: z.string(),
  description: z.string(),
});

const KEEP = <option value="">Keep as is</option>;

/** Change many devices at once. Every field left as "Keep as is" stays as it is on each device. */
export function BulkEditDialog({
  ids,
  models,
  onClose,
  onDone,
}: {
  ids: string[];
  models: HardwareModelDto[];
  onClose: () => void;
  onDone: () => void;
}) {
  const { caps, ref } = useLab();
  const bulk = useBulkEdit();
  const resolveTags = useResolveTags();
  const toast = useToast();
  const submit = useSubmit("Couldn't change them");
  const listId = useId();
  const form = useZodForm(schema, { addTag: '', centerId: '', modelId: '', projectId: '', description: '' });

  const onValid = (v: z.output<typeof schema>) =>
    submit.run(async () => {
      const tagId = v.addTag ? (await resolveTags([valueForName(ref.tags, v.addTag)]))[0] : null;
      const patch = bulkPatch(v, tagId);
      if (!Object.keys(patch).length) throw new FormProblem('Change at least one field.');
      const res = await bulk.mutateAsync({ ids, patch });
      onClose();
      onDone();
      if (res.updated.length) toast.show(`${plural(res.updated.length, 'device')} updated.`);
      if (res.failed.length) {
        toast.show(`${plural(res.failed.length, 'device')} not changed: ${res.failed[0].message}`, { bad: true });
      }
    });

  return (
    <DialogForm
      title={`Bulk edit ${plural(ids.length, 'device')}`}
      onClose={onClose}
      onSubmit={form.handleSubmit(onValid)}
      submitLabel="Apply"
      state={submit}
      fieldErrors={form.formState.errors}
    >
      <FieldRow>
        <TextField
          label="Add tag"
          list={listId}
          maxLength={40}
          placeholder="Pick one or type a new one"
          {...form.register('addTag')}
        />
        <SelectField label="Center" {...form.register('centerId')}>
          {KEEP}
          {ref.centers.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </SelectField>
      </FieldRow>
      <datalist id={listId}>
        {ref.tags.map((t) => (
          <option key={t.id} value={t.name} />
        ))}
      </datalist>
      <FieldRow>
        <SelectField label="Hardware model" {...form.register('modelId')}>
          {KEEP}
          {models
            .filter((m) => m.kind === ObjectKind.Device)
            .map((m) => (
              <option key={m.id} value={m.id}>
                {modelLabel(m)}
              </option>
            ))}
        </SelectField>
        <SelectField label="Project" {...form.register('projectId')}>
          {KEEP}
          {projectChoices(caps, ref).map((p) => (
            <option key={p.id} value={p.id}>
              {p.name}
            </option>
          ))}
          <option value="none">No project</option>
        </SelectField>
      </FieldRow>
      <TextField label="Description" maxLength={500} placeholder="Keep as is" {...form.register('description')} />
      <p className="hint">Tags are added to each device. A center replaces the device&apos;s centers.</p>
    </DialogForm>
  );
}
