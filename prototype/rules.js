/* SimBox prototype — rules. Pure functions over window.SB.
   Mirrors the planned backend: creation-rules.config.ts, CreationPolicy, and one file per placement rule.
   Messages here reach users: they say what is blocked, never which role could do it. */
(function (root) {
  const SB = root.SB;
  const { Role, ObjectKind, RoomType, RackFace } = SB.enums;

  /* apps/api/src/config/creation-rules.config.ts */
  const creationRules = {
    site: { minRole: Role.SysAdmin },
    room: {
      [RoomType.Office]: { minRole: Role.Developer },
      [RoomType.Dc]: { minRole: Role.SysAdmin },
      [RoomType.Storage]: { minRole: Role.SysAdmin },
    },
    rack: { minRole: Role.SysAdmin, roomTypes: [RoomType.Dc, RoomType.Storage] },
    officeSwitch: { minRole: Role.Developer, roomTypes: [RoomType.Office, RoomType.Storage] },
    dcSwitch: { minRole: Role.SysAdmin },
    serialSwitch: { minRole: Role.SysAdmin },
    pdu: { minRole: Role.SysAdmin },
    device: { minRole: Role.Developer, perProject: true },
    hardwareModel: { minRole: Role.Developer },
    rackSpace: { minRole: Role.SysAdmin },
    unownedRackSpace: { minRole: Role.SysAdmin },
    projectAccess: { minRole: Role.Admin, perProject: true }, // Permissions page; your API makes the real check
  };

  /* Edits of items with no project follow the creation rule of their kind. */
  const editMinRole = {
    [ObjectKind.OfficeSwitch]: creationRules.officeSwitch.minRole,
    [ObjectKind.DcSwitch]: creationRules.dcSwitch.minRole,
    [ObjectKind.SerialSwitch]: creationRules.serialSwitch.minRole,
    [ObjectKind.Pdu]: creationRules.pdu.minRole,
    [ObjectKind.Device]: creationRules.device.minRole,
  };

  const byId = (list, id) => list.find((x) => x.id === id);
  const obj = (id) => SB.objects.find((o) => o.id === id);

  /* ---- roles ---- */
  function highestRole(u) {
    if (u.isSysAdmin) return Role.SysAdmin;
    const v = Object.values(u.roles);
    return v.length ? Math.max(...v) : -1;
  }
  function roleOn(u, projectId) {
    if (u.isSysAdmin) return Role.SysAdmin;
    const r = u.roles[projectId];
    return r === undefined ? -1 : r;
  }
  const isMember = (u, projectId) => u.roles[projectId] !== undefined;
  const myProjectIds = (u) => (u.isSysAdmin ? SB.projects.map((p) => p.id) : Object.keys(u.roles));

  /* ---- visibility: decided by your API; the prototype fakes it the same way ---- */
  function isVisible(u, o) {
    if (o.kind !== ObjectKind.Device || !o.projectId) return true;
    return u.isSysAdmin || isMember(u, o.projectId);
  }

  /* ---- creation (drives which create buttons render) ---- */
  function canCreate(u, what, opt) {
    if (what === 'room') return highestRole(u) >= creationRules.room[opt].minRole;
    if (what === 'device') {
      if (opt) return roleOn(u, opt) >= creationRules.device.minRole;
      return highestRole(u) >= creationRules.device.minRole;
    }
    const rule = creationRules[what];
    return !!rule && highestRole(u) >= rule.minRole;
  }
  const allowedRoomTypes = (u) => Object.values(RoomType).filter((t) => canCreate(u, 'room', t));
  const projectsForNewDevice = (u) => SB.projects.filter((p) => roleOn(u, p.id) >= creationRules.device.minRole);
  const accessProjects = (u) => SB.projects.filter((p) => roleOn(u, p.id) >= creationRules.projectAccess.minRole);

  function canEdit(u, o) {
    if (o.kind === ObjectKind.Device && o.projectId) return roleOn(u, o.projectId) >= creationRules.device.minRole;
    return highestRole(u) >= editMinRole[o.kind];
  }

  /* ---- object helpers ---- */
  const modelOf = (o) => (o.modelId ? byId(SB.hardwareModels, o.modelId) : null);
  const heightOf = (o) => { const m = modelOf(o); return m ? m.uHeight : o.uHeight || 1; };
  const isFullDepth = (o) => { const m = modelOf(o); return m ? m.isFullDepth : true; };
  const elevationOf = (id) => SB.elevations.find((e) => e.objectId === id) || null;
  const devices = () => SB.objects.filter((o) => o.kind === ObjectKind.Device);

  function connectionCount(o) {
    if (o.kind === ObjectKind.Device) {
      return o.ports.filter((p) => p.conn).length + o.outlets.length + (o.serial ? 1 : 0);
    }
    if (o.kind === ObjectKind.Pdu) return devices().reduce((n, d) => n + d.outlets.filter((x) => x.pduId === o.id).length, 0);
    if (o.kind === ObjectKind.SerialSwitch) return devices().filter((d) => d.serial && d.serial.switchId === o.id).length;
    return devices().reduce((n, d) => n + d.ports.filter((p) => p.conn && p.conn.switchId === o.id).length, 0);
  }

  function switchPorts(sw) {
    const out = [];
    for (let n = 1; n <= sw.portCount; n++) {
      let type = 'rj45';
      if (sw.kind === ObjectKind.SerialSwitch) type = 'serial';
      if (sw.kind === ObjectKind.OfficeSwitch && n > 24) type = 'sfp';
      let link = null;
      for (const d of devices()) {
        if (sw.kind === ObjectKind.SerialSwitch) {
          if (d.serial && d.serial.switchId === sw.id && d.serial.port === n) link = { device: d, port: null, speed: d.serial.speed };
        } else {
          const p = d.ports.find((x) => x.conn && x.conn.switchId === sw.id && x.conn.port === n);
          if (p) link = { device: d, port: p };
        }
      }
      out.push({ n, type, link });
    }
    return out;
  }

  function pduOutlets(pdu) {
    const out = [];
    for (let n = 1; n <= pdu.outletsAmount; n++) {
      const d = devices().find((x) => x.outlets.some((o) => o.pduId === pdu.id && o.outlet === n));
      out.push({ n, device: d || null });
    }
    return out;
  }

  function placementOf(o) {
    if (elevationOf(o.id)) return 'racked';
    if (o.kind === ObjectKind.OfficeSwitch) return 'room';
    if (o.kind !== ObjectKind.Device) return 'unplaced';
    const office = o.ports.find((p) => p.conn && obj(p.conn.switchId).kind === ObjectKind.OfficeSwitch);
    return office ? 'office' : 'floating';
  }

  /* Room an item lives in: rack's room, office switch's room, or none (floating). */
  function roomOf(o) {
    const e = elevationOf(o.id);
    if (e) return byId(SB.rooms, byId(SB.racks, e.rackId).roomId);
    if (o.kind === ObjectKind.OfficeSwitch) return byId(SB.rooms, o.roomId);
    if (o.kind === ObjectKind.Device) {
      const p = o.ports.find((x) => x.conn && obj(x.conn.switchId).kind === ObjectKind.OfficeSwitch);
      if (p) return byId(SB.rooms, obj(p.conn.switchId).roomId);
    }
    return null;
  }

  /* ---- rack space (RackSlotOwnership) ---- */
  const spaceAt = (rackId, u) => SB.rackSpace.find((s) => s.rackId === rackId && u >= s.startU && u < s.startU + s.height) || null;
  const spaceLabel = (u, s) => (isMember(u, s.projectId) ? "Your project's space" : 'Reserved');
  const canUseSpace = (u, s) => roleOn(u, s.projectId) >= Role.Developer;

  function rangeSpaceProblem(u, rackId, lowU, h, leaving) {
    for (let x = lowU; x < lowU + h; x++) {
      const s = spaceAt(rackId, x);
      if (s && !canUseSpace(u, s)) return leaving ? 'It sits in space that belongs to another project.' : 'That space belongs to another project.';
      if (!s && highestRole(u) < creationRules.unownedRackSpace.minRole) {
        return leaving ? "It sits in space that isn't assigned to your project." : "That space isn't assigned to your project.";
      }
    }
    return null;
  }

  const overlaps = (aLow, aH, bLow, bH) => aLow < bLow + bH && bLow < aLow + aH;

  /* ---- placement rules: apps/api/src/rack-elevations/rules/*.rule.ts ---- */
  const placementRules = [
    { id: 'visible', file: 'item-visible.rule.ts',
      check: (c) => (isVisible(c.user, c.item) ? null : "You can't move an item you can't see.") },
    { id: 'editRights', file: 'edit-rights.rule.ts',
      check: (c) => {
        if (canEdit(c.user, c.item)) return null;
        return c.item.kind === ObjectKind.Device ? 'You can view this device but not change it.' : "You can't move this item.";
      } },
    { id: 'connected', file: 'connected-stays.rule.ts',
      check: (c) => {
        const n = connectionCount(c.item);
        const leaving = !c.from || !c.to || c.from.rackId !== c.to.rackId;
        return n > 0 && leaving ? `Unplug its ${n} connection${n > 1 ? 's' : ''} first. Connected items can't leave their rack.` : null;
      } },
    { id: 'bounds', file: 'fits-rack.rule.ts',
      check: (c) => {
        if (!c.to || c.to.face === RackFace.Side) return null; // 0U side mounts have no U range
        const rack = byId(SB.racks, c.to.rackId);
        return c.to.u < 1 || c.to.u + c.h - 1 > rack.uHeight ? `Doesn't fit. It needs ${c.h}U and ${rack.name} has U1–U${rack.uHeight}.` : null;
      } },
    { id: 'collision', file: 'slot-free.rule.ts',
      check: (c) => {
        if (!c.to || c.to.face === RackFace.Side) return null;
        const hit = SB.elevations.find((e) => e.rackId === c.to.rackId && e.face !== RackFace.Side && e.objectId !== c.item.id
          && overlaps(e.u, e.h, c.to.u, c.h)
          && (isFullDepth(obj(e.objectId)) || isFullDepth(c.item) || e.face === c.to.face));
        if (!hit) return null;
        const o = obj(hit.objectId);
        return `U${Math.max(hit.u, c.to.u)} is taken by ${isVisible(c.user, o) ? o.name : 'a restricted item'}.`;
      } },
    { id: 'rackSpace', file: 'rack-space.rule.ts',
      check: (c) => {
        if (c.from && c.from.face !== RackFace.Side) {
          const leavingProblem = rangeSpaceProblem(c.user, c.from.rackId, c.from.u, c.from.h, true);
          if (leavingProblem) return leavingProblem;
        }
        return c.to ? rangeSpaceProblem(c.user, c.to.rackId, c.to.u, c.h, false) : null;
      } },
  ];

  /* ctx: { user, item, from: elevation|null, to: {rackId,u,face}|null, h } */
  function checkPlacement(ctx) {
    for (const r of placementRules) {
      const reason = r.check(ctx);
      if (reason) return { ok: false, reason, rule: r.file };
    }
    return { ok: true };
  }

  const roomIsEmpty = (roomId) => !SB.racks.some((k) => k.roomId === roomId) && !SB.objects.some((o) => o.roomId === roomId);
  const rackIsEmpty = (rackId) => !SB.elevations.some((e) => e.rackId === rackId);

  root.SBRules = {
    creationRules, placementRules, highestRole, roleOn, isMember, myProjectIds, isVisible, canCreate,
    allowedRoomTypes, projectsForNewDevice, accessProjects, canEdit, modelOf, heightOf, isFullDepth, elevationOf,
    connectionCount, switchPorts, pduOutlets, placementOf, roomOf, spaceAt, spaceLabel, canUseSpace,
    checkPlacement, roomIsEmpty, rackIsEmpty, obj, byId, overlaps,
  };
})(typeof window !== 'undefined' ? window : globalThis);
