import { type FormEvent } from 'react';
import { useDisconnectAll } from '../../api/switches.queries';
import { DialogForm } from '../../ui/DialogForm';
import { plural } from '../../ui/format';
import { useToast } from '../../ui/toasts/ToastProvider';
import { useSubmit } from '../../ui/useSubmit';
import { type OfficeSwitchRef } from './OfficeActions';

export function DisconnectAllDialog({
  sw,
  connected: n,
  onClose,
}: {
  sw: OfficeSwitchRef;
  connected: number;
  onClose: () => void;
}) {
  const disconnect = useDisconnectAll();
  const toast = useToast();
  const submit = useSubmit("Couldn't disconnect them");
  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    void submit.run(async () => {
      await disconnect.mutateAsync(sw.id);
      toast.show(`${plural(n, 'device')} unplugged from ${sw.name}.`);
      onClose();
    });
  };
  return (
    <DialogForm
      title={`Disconnect all from ${sw.name}`}
      onClose={onClose}
      onSubmit={onSubmit}
      submitLabel="Disconnect all"
      danger
      state={submit}
    >
      <p>
        {plural(n, 'device')} will lose {n === 1 ? 'its' : 'their'} link to this switch. A device with no other link
        becomes floating.
      </p>
    </DialogForm>
  );
}
