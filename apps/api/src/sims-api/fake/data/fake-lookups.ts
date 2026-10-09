import { type Center, type Network, type Project, type Site, type Tag } from '@simbox/contracts';
import { ids } from '../../../demo/demo-ids';

export const fakeSites: Site[] = [
  { id: ids.site.haifaLab, name: 'Haifa Lab' },
  { id: ids.site.telAvivHq, name: 'Tel Aviv HQ' },
];

export const fakeProjects: Project[] = [
  { id: ids.project.atlas, name: 'Atlas' },
  { id: ids.project.borealis, name: 'Borealis' },
  { id: ids.project.cobalt, name: 'Cobalt' },
];

export const fakeCenters: Center[] = [
  { id: ids.center.rdInfra, name: 'R&D Infra' },
  { id: ids.center.simTeam, name: 'Sim Team' },
  { id: ids.center.qaCenter, name: 'QA Center' },
  { id: ids.center.networks, name: 'Networks' },
];

export const fakeNetworks: Network[] = [
  { id: ids.network.labMgmt, name: 'LAB-MGMT' },
  { id: ids.network.simData, name: 'SIM-DATA' },
  { id: ids.network.officeLan, name: 'OFFICE-LAN' },
  { id: ids.network.qaIsolated, name: 'QA-ISOLATED' },
];

export const fakeTags: Tag[] = [
  { id: ids.tag.gpu, name: 'gpu' },
  { id: ids.tag.loaner, name: 'loaner' },
  { id: ids.tag.critical, name: 'critical' },
  { id: ids.tag.burnIn, name: 'burn-in' },
];
