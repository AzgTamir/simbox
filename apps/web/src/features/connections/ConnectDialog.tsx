import { type ConnectOptionsDto, type DeviceItem, type DevicePort } from '@simbox/contracts';
import { useEffect } from 'react';
import { z } from 'zod';
import { useConnect } from '../../api/connections.api';
import { useConnectOptions } from '../../api/devices.api';
import { useLab } from '../../capabilities/LabContext';
import { kindLabel } from '../../object-kinds/kinds';
import { DialogForm } from '../../ui/DialogForm';
import { DialogQuery } from '../../ui/DialogQuery';
import { SelectField } from '../../ui/fields';
import { useToast } from '../../ui/toasts/ToastProvider';
import { FormProblem, useSubmit } from '../../ui/useSubmit';
import { text, useZodForm } from '../../ui/useZodForm';

const schema = z.object({
  switchId: text.required('Pick a switch.'),
  port: text.required('Pick a free switch port.'),
  networkId: z.string(),
});

/** Plug one device port into a free switch port. SimBox lists only switches the rules allow. */
export function ConnectDialog({
  device,
  port,
  onClose,
}: {
  device: DeviceItem;
  port: DevicePort;
  onClose: () => void;
}) {
  const title = `Connect ${device.name} ${port.name}`;
  const q = useConnectOptions(device.id, port.portNumber);
  return (
    <DialogQuery title={title} onClose={onClose} queries={[q]} what="the switches">
      {() => <ConnectForm title={title} device={device} port={port} options={q.data!} onClose={onClose} />}
    </DialogQuery>
  );
}

function ConnectForm({
  title,
  device,
  port,
  options,
  onClose,
}: {
  title: string;
  device: DeviceItem;
  port: DevicePort;
  options: ConnectOptionsDto;
  onClose: () => void;
}) {
  const { ref } = useLab();
  const connect = useConnect();
  const toast = useToast();
  const submit = useSubmit("Couldn't connect");
  const first = options.switches[0];
  const form = useZodForm(schema, {
    switchId: first?.id ?? '',
    port: String(first?.freePorts[0]?.portNumber ?? ''),
    networkId: port.networkId ?? '',
  });
  const switchId = form.watch('switchId');
  const sw = options.switches.find((s) => s.id === switchId);
  const { setValue } = form;
  useEffect(() => {
    setValue('port', String(sw?.freePorts[0]?.portNumber ?? ''));
  }, [sw, setValue]);

  const onValid = (v: z.output<typeof schema>) =>
    submit.run(async () => {
      if (!sw) throw new FormProblem('Pick a switch.');
      const switchPortNumber = Number(v.port);
      await connect.mutateAsync({
        deviceId: device.id,
        devicePortNumber: port.portNumber,
        switchKind: sw.kind,
        switchId: sw.id,
        switchPortNumber,
        networkId: v.networkId || null,
      });
      toast.show(`${device.name} ${port.name} connected to ${sw.name} port ${switchPortNumber}.`);
      onClose();
    });

  return (
    <DialogForm
      title={title}
      onClose={onClose}
      onSubmit={form.handleSubmit(onValid)}
      submitLabel={options.switches.length ? 'Connect' : undefined}
      state={submit}
      fieldErrors={form.formState.errors}
    >
      <p className="callout">{options.note}</p>
      {options.switches.length === 0 ? (
        <p className="hint">There is no switch in this room to connect to.</p>
      ) : (
        <>
          <SelectField label="Switch" {...form.register('switchId')}>
            {options.switches.map((s) => (
              <option key={s.id} value={s.id}>
                {`${s.name} · ${kindLabel(s.kind)} · ${s.roomName ?? '—'}`}
              </option>
            ))}
          </SelectField>
          <div className="row2">
            <SelectField label="Switch port" {...form.register('port')}>
              {(sw?.freePorts ?? []).map((p) => (
                <option key={p.portNumber} value={String(p.portNumber)}>
                  {`${p.portNumber} · ${p.type.toUpperCase()}`}
                </option>
              ))}
            </SelectField>
            <SelectField label="Network" {...form.register('networkId')}>
              <option value="">None</option>
              {ref.networks.map((n) => (
                <option key={n.id} value={n.id}>
                  {n.name}
                </option>
              ))}
            </SelectField>
          </div>
        </>
      )}
    </DialogForm>
  );
}
