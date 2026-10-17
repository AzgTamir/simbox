import { type DeviceItem, type DevicePort } from '@simbox/contracts';
import { useCallback } from 'react';
import { toApiError } from '../../api/api-error';
import { useDisconnect } from '../../api/connections.queries';
import { useToast } from '../../ui/toasts/ToastProvider';

/** Unplug one device port. The answer comes as a toast. */
export function useUnplug() {
  const { mutateAsync } = useDisconnect();
  const toast = useToast();
  return useCallback(
    async (device: DeviceItem, port: DevicePort) => {
      const link = port.switchPort;
      if (!link) return;
      try {
        await mutateAsync({
          deviceId: device.id,
          devicePortNumber: port.portNumber,
          switchKind: link.switchKind,
          switchId: link.switchId,
          switchPortNumber: link.portNumber,
        });
        toast.show(`${device.name} ${port.name} unplugged.`);
      } catch (e) {
        toast.showError(`Couldn't unplug ${port.name}`, toApiError(e));
      }
    },
    [mutateAsync, toast],
  );
}
