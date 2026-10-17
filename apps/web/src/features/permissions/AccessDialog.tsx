import { AccessObjectType, type Project, Role } from '@simbox/contracts';
import { z } from 'zod';
import { useAddPermission } from '../../api/permissions.queries';
import { DialogForm } from '../../ui/DialogForm';
import { SelectField, TextField, FieldRow } from '../../ui/fields';
import { useToast } from '../../ui/toasts/ToastProvider';
import { useSubmit } from '../../ui/useSubmit';
import { text, useZodForm } from '../../ui/useZodForm';
import { ACCESS_KIND_LABEL, GRANTABLE_ROLES, roleLabel } from './accessLabels';
import { Callout } from '../../ui/layout';

const schema = z.object({
  objectName: text.required('Enter a user name or LDAP group.'),
  objectType: z.string(),
  role: z.string(),
});

/** Give a user or LDAP group access to one project. SIMS saves it and checks you may. */
export function AccessDialog({ project, onClose }: { project: Project; onClose: () => void }) {
  const add = useAddPermission(project.id);
  const toast = useToast();
  const submit = useSubmit("Couldn't give access");
  const form = useZodForm(schema, {
    objectName: '',
    objectType: String(AccessObjectType.User),
    role: String(Role.Developer),
  });

  const onValid = (v: z.output<typeof schema>) =>
    submit.run(async () => {
      const entry = await add.mutateAsync({
        objectName: v.objectName,
        objectType: Number(v.objectType) as AccessObjectType,
        role: Number(v.role) as Role,
      });
      toast.show(`${entry.objectName} can now use ${project.name} as ${roleLabel(entry.role)}.`);
      onClose();
    });

  return (
    <DialogForm
      title={`Give access to ${project.name}`}
      onClose={onClose}
      onSubmit={form.handleSubmit(onValid)}
      submitLabel="Add"
      state={submit}
      fieldErrors={form.formState.errors}
    >
      <TextField
        label="User name or LDAP group"
        maxLength={100}
        placeholder="dana.r or lab-atlas-devs"
        {...form.register('objectName')}
      />
      <FieldRow>
        <SelectField label="Kind" {...form.register('objectType')}>
          {Object.entries(ACCESS_KIND_LABEL).map(([v, l]) => (
            <option key={v} value={v}>
              {l}
            </option>
          ))}
        </SelectField>
        <SelectField label="Role" {...form.register('role')}>
          {GRANTABLE_ROLES.map((r) => (
            <option key={r} value={String(r)}>
              {roleLabel(r)}
            </option>
          ))}
        </SelectField>
      </FieldRow>
      <Callout>
        Viewer sees the project&apos;s devices. Developer can also create, edit and move them. Admin can also manage
        this list.
      </Callout>
    </DialogForm>
  );
}
