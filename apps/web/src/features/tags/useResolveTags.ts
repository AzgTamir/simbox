import { useCallback } from 'react';
import { useCreateTag } from '../../api/reference.queries';
import { useLab } from '../../capabilities/LabContext';
import { StepFailed } from '../../ui/useSubmit';
import { resolveTags } from './tagValues';

/** Turns the picker's values into tag ids, creating new tags first. A failed create names the tag. */
export function useResolveTags() {
  const { ref } = useLab();
  const { mutateAsync } = useCreateTag();
  return useCallback(
    (values: string[]) =>
      resolveTags(values, ref.tags, async (name) => {
        try {
          return await mutateAsync(name);
        } catch (e) {
          throw new StepFailed(`Couldn't create the tag ${name}`, e);
        }
      }),
    [ref.tags, mutateAsync],
  );
}
