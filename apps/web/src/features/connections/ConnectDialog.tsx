import { type ConnectOptionsDto, type DeviceItem, type DevicePort } from '@simbox/contracts';
import { type ChangeEvent } from 'react';
import { z } from 'zod';
import { useConnect } from '../../api/connections.queries';
import { useConnectOptions } from '../../api/devices.queries';
import { useLab } from '../../capabilities/LabContext';
import { kindLabel } from '../../object-kinds/kinds';
import { DialogForm } from '../../ui/DialogForm';
import { DialogQuery } from '../../ui/DialogQuery';
import { SelectField, FieldRow } from '../../ui/fields';
import { useToast } from '../../ui/toasts/ToastProvider';
import { FormProblem, useSubmit } from '../../ui/useSubmit';
import { text, useZodForm } from '../../ui/useZodForm';
import { Callout } from '../../ui/layout';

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
  const firstPortOf = (id: string) => String(options.switches.find((s) => s.id === id)?.freePorts[0]?.portNumber ?? '');
  const first = options.switches[0];
  const form = useZodForm(schema, {
    switchId: first?.id ?? '',
    port: firstPortOf(first?.id ?? ''),
    networkId: port.networkId ?? '',
  });
  const switchId = form.watch('switchId');
  const sw = options.switches.find((s) => s.id === switchId);
  const switchField = form.register('switchId');
  // The port list belongs to the switch: choosing another switch picks that switch's first free port right here,
  // not in an effect after the fact.
  const pickSwitch = (e: ChangeEvent<HTMLSelectElement>) => {
    void switchField.onChange(e);
    form.setValue('port', firstPortOf(e.target.value));
  };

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
      <Callout>{options.note}</Callout>
      {options.switches.length === 0 ? (
        <p className="hint">There is no switch in this room to connect to.</p>
      ) : (
        <>
          <SelectField label="Switch" {...switchField} onChange={pickSwitch}>
            {options.switches.map((s) => (
              <option key={s.id} value={s.id}>
                {`${s.name} · ${kindLabel(s.kind)} · ${s.roomName ?? '—'}`}
              </option>
            ))}
          </SelectField>
          <FieldRow>
            <SelectField key={switchId} label="Switch port" {...form.register('port')}>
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
          </FieldRow>
        </>
      )}
    </DialogForm>
  );
}
