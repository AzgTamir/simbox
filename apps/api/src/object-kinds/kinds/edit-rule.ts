import { type SimsUser } from '@simbox/contracts';
import { highestRole } from '../../access/role.util';
import { creationRules } from '../../config/creation-rules.config';

/** Items with no project are changed by whoever may create that kind. */
export const meetsCreationRule = (
  user: SimsUser,
  key: 'officeSwitch' | 'dcSwitch' | 'serialSwitch' | 'pdu' | 'device',
) => highestRole(user) >= creationRules[key].minRole;

export const uniqueRefs = <T extends { kind: string; id: string }>(refs: T[]): T[] => {
  const seen = new Set<string>();
  return refs.filter((r) => {
    const key = `${r.kind}:${r.id}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
};
