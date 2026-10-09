import { type Item, ObjectKind, type SimsSearchQuery } from '@simbox/contracts';
import { centerIdsOf, networkIdsOf, projectOf, tagIdsOf } from '../fake-item-fields';
import { type FakeSimsData } from '../fake-sims-data';

type Check = (item: Item, q: SimsSearchQuery, data: FakeSimsData) => boolean;

const namesOf = (ids: string[], list: { id: string; name: string }[]) =>
  list.filter((r) => ids.includes(r.id)).map((r) => r.name);

/** What free text looks at: name, description, IP, MAC, MAC annotation, tag, network and Mandalab ID. */
const searchableText = (item: Item, data: FakeSimsData): string =>
  [
    item.name,
    item.description,
    item.mandalabId?.toString(),
    'ip' in item ? item.ip : null,
    'mac' in item ? item.mac : null,
    ...(item.kind === ObjectKind.Device ? item.ports.map((p) => p.macAnnotation) : []),
    ...namesOf(tagIdsOf(item), data.tags),
    ...namesOf(networkIdsOf(item), data.networks),
  ]
    .filter(Boolean)
    .join('\n')
    .toLowerCase();

/** One check per SimsSearchQuery field. An unset field matches everything. */
const checks: Check[] = [
  (item, q, data) => !q.q?.trim() || searchableText(item, data).includes(q.q.trim().toLowerCase()),
  (item, q) => !q.projectId || (q.projectId === 'none' ? !projectOf(item) : projectOf(item) === q.projectId),
  (item, q) => !q.projectIds || q.projectIds.includes(projectOf(item) ?? ''),
  (item, q) => !q.centerId || centerIdsOf(item).includes(q.centerId),
  (item, q) => !q.tagId || tagIdsOf(item).includes(q.tagId),
  (item, q) => !q.networkId || networkIdsOf(item).includes(q.networkId),
  (item, q) => !q.kind || item.kind === q.kind,
  (item, q) => !q.hardwareModelId || item.hardwareModelId === q.hardwareModelId,
];

export const matchesSearch = (item: Item, q: SimsSearchQuery, data: FakeSimsData): boolean =>
  checks.every((check) => check(item, q, data));
