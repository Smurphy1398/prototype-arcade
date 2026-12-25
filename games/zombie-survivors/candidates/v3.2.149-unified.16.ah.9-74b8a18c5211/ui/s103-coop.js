/* s103-coop-1 debug-harness client. Loaded only when the match gate asks.
   Default is off: match.html does not request this file, and this file returns
   immediately if the gate is off. The optional paired door check-in uses
   local interaction rules. Teammates have independent rigs, gear and bones. */
(function () {
  'use strict'
  const PROTO = 's103-coop-1'
  const VERSION = 2
  const qOn = new URLSearchParams(location.search).get('coop') === '1'
  let stored = false
  try { stored = sessionStorage.getItem('s103.coop') === '1' } catch (e) { stored = false }
  if (!qOn && !stored && window.__s103Coop?.on !== true) {
    window.__s103Coop = window.__s103Coop || {on: false, proto: PROTO, v: VERSION}
    return
  }

  const query = new URLSearchParams(location.search)
  const map = query.get('map') || 'district'
  // The lobby's Host / Join links name the role and, when not the default, the relay port.
  try {
    const r = query.get('role'), port = query.get('relay')
    if (r === 'host' || r === 'guest') sessionStorage.setItem('s103.coop.role', r)
    if (port && /^\d{4,5}$/.test(port)) sessionStorage.setItem('s103.coop.url', 'ws://127.0.0.1:' + port + '/coop')
  } catch (e) { /* private mode */ }
  let explicitGuest = query.get('role') === 'guest'
  let failures = 0
  let saved = null
  try { saved = JSON.parse(sessionStorage.getItem('s103.coop.session') || 'null') } catch (e) { saved = null }
  let want = 'host'
  try {
    const role = sessionStorage.getItem('s103.coop.role')
    if (role === 'guest' || role === 'host') want = role
  } catch (e) { /* keep host */ }
  let url = 'ws://' + (location.host || '127.0.0.1:19945') + '/coop'
  try {
    if (typeof window.__s103Coop?.url === 'string') url = window.__s103Coop.url
    else if (sessionStorage.getItem('s103.coop.url')) url = sessionStorage.getItem('s103.coop.url')
  } catch (e) { /* default loopback relay */ }

  const localRelay = /^ws:\/\/(?:127\.0\.0\.1|localhost):\d+\/coop$/.test(url)
  let idle = false
  const tracks = new Map()
  const meshes = new Map()
  const names = new Map()
  const seenErr = new Set()
  let ws = null
  let gen = 0
  let seq = 0
  let lastMatchSend = 0
  let lastEntsSend = 0
  let lastPoseAt = 0
  let nextPaint = 0
  let metaCache = null
  let metaAt = -1e9
  let inUseTries = 0
  let stopped = false

  const state = window.__s103Coop = {
    on: true,
    proto: PROTO,
    v: VERSION,
    url,
    phase: 'connecting',
    seat: null,
    role: null,
    want,
    fellBack: false,
    match: null,
    token: saved && saved.map === map ? saved.token : null,
    hostSeat: null,
    reason: null,
    suspend: false,
    seen: 0,
    local: null,
    peers: {},
    absent: [],
    matchState: null, rally: null, rallies: 0,
    log: [],
    debug: {}
  }

  let recent = null, request = null
  const doorLabel = key => key==='prison.staff.door' ? 'Staff room' :
    key==='prison.boiler.door' ? 'Boiler room' : ''
  const doorStatus = {
    opened:'Opened together',already:'Partner door already open',locked:'Door locked',
    busy:'Other action in progress',blocked:'Door blocked',face:'Face the door',
    reach:'Outside door reach',moved:'Host left the door',pending:'Checking door…',
    late:'Check expired',local:'Door unavailable'
  }

  // Keep identifiers only. A new scene, a departed player or a reconnect
  // invalidates an unfinished request and any recent use by the host.
  function resetDoors() {
    recent = request = null
  }
  state.doorUsed = (id,open) => {
    shareDoor(id, open)
    if (map!=='prison' || state.role!=='host' || state.phase!=='live' || !doorLabel(id)) return
    recent = open && tracks.size ? {id,until:performance.now()+30000} : null
  }
  // Every successful local door Use is replayed for the partner. Received toggles are applied with
  // setDoorOpen and never re-published, so a toggle cannot echo.
  let doorSends = 0, doorWindow = 0
  function shareDoor(id, open) {
    window.__iCoopWorld?.noteMyDoor?.(id)
    if (ws?.readyState !== 1 || state.phase !== 'live' || !(state.partners > 0) || typeof id !== 'string') return
    const now = performance.now()
    if (now - doorWindow > 1000) { doorWindow = now; doorSends = 0 }
    if (++doorSends > 8) return
    const at = window.__iCoopWorld?.doorPos(id)
    if (at) ws.send(JSON.stringify({op: 'door', id, open: !!open, x: at[0], z: at[1]}))
  }
  state.shareDoor = (id, open) => shareDoor(id, open)
  state.sendX = (k, a) => { if (ws?.readyState !== 1 || state.seat == null) return false; ws.send(JSON.stringify({op: 'x', k, a})); return true }
  const seated = new Map(), announced = new Set()
  const tell = (op, seat) => window.__sweE1?.link(op, seat, seated.get(seat))
  function offerDoor() {
    if (!recent || !tracks.size || recent.until<performance.now()) return null
    const status = window.AstraR1.host.coopDoor?.(recent.id,'mark')
    if (status==='ready') return {door:recent.id,hint:'Link ' + doorLabel(recent.id)}
    if (status==='busy') return {hint:'Wait for the door to open'}
    if (status==='reach') return {hint:'Stand just outside the doorway at arm’s length'}
    return null
  }
  function finishDoor(point) {
    if (!request || !point?.confirmed || request.id!==point.id) return
    const ask = request
    request = null
    if (ask.match!==state.match || ask.door!==point.door || point.confirmed!==state.seat ||
        state.role!=='guest' || point.seat!==state.hostSeat || point.result!=='pending' ||
        state.phase!=='live' || ws?.readyState!==1) return
    const ready = ask.until>=performance.now() && point.expires>Date.now() && !titleUp() &&
      document.pointerLockElement && !idle
    const result = !ready ? 'late' : ask.reason==='ready'
      ? window.AstraR1.host.coopDoor?.(point.door,'open') || 'local' : ask.reason
    ws.send(JSON.stringify({op:'door-result',id:point.id,result}))
  }

  function note(ev) {
    state.log.push({t: Date.now(), ...ev})
    if (state.log.length > 200) state.log.shift()
  }
  function guard(fn) {
    try { return fn() } catch (err) {
      const message = String(err && (err.stack || err.message) || err).slice(0, 300)
      note({op: 'error', message})
      if (!seenErr.has(message)) { seenErr.add(message); console.error('s103-coop ' + message) }
    }
  }
  function myName() {
    try {
      const look = JSON.parse(localStorage.getItem('zss.s83.playerLook') || 'null')
      if (look && typeof look.id === 'string') return look.id.slice(0, 24)
    } catch (e) { /* unnamed */ }
    return 'survivor'
  }
  // s70l08_titleActive is a var inside the engine IIFE, so this script cannot see it.
  // Play adds class hide on #start. Pause → Title removes it.
  function titleUp() {
    const start = document.getElementById('start')
    return !!(start && start.classList && !start.classList.contains('hide'))
  }
  function samplePose() {
    const host = window.AstraR1 && AstraR1.host
    const p = host && host.position
    if (!p || p.length < 3) return null
    const x = +p[0], y = +p[1], z = +p[2]
    if (![x, y, z].every(Number.isFinite)) return null
    let yaw = 0
    try { yaw = +host.camera.rotation.y } catch (e) { yaw = 0 }
    if (!Number.isFinite(yaw)) yaw = 0
    return {
      x, y, z, yaw,
      pitch: host.camera?.rotation?.x || 0,
      crouch: host.camera?.position?.y - y < 1.3,
      status: typeof host.status === 'string' ? host.status : '',
      air: window.__iCoopWorld?.player?.().grounded === false,
      map: host.id || map
    }
  }
  function sampleMeta() {
    const now = performance.now()
    if (metaCache && now - metaAt < 100) return metaCache
    if (titleUp()) return metaCache
    const host = window.AstraR1 && AstraR1.host
    if (!host || typeof host.read !== 'function') return metaCache
    metaAt = now
    try { metaCache = host.read() } catch (e) { metaCache = null }
    return metaCache
  }
  function rememberRole() {
    try { sessionStorage.setItem('s103.coop.role', state.want) } catch (e) { /* private mode */ }
  }
  function lerpAngle(a, b, u) {
    let d = b - a
    while (d > Math.PI) d -= Math.PI * 2
    while (d < -Math.PI) d += Math.PI * 2
    return a + d * u
  }
  function pushSample(seat, p) {
    let arr = tracks.get(seat)
    if (!arr) tracks.set(seat, arr = [])
    if (arr.length && Math.hypot(arr.at(-1).x-p.x, arr.at(-1).z-p.z)>5) arr.length = 0
    // A late 20 Hz snapshot can lose the short fire flag. Recover one
    // advancing shot on a continuous, active gun track. Repeated relay
    // snapshots must not refresh the source time or prolong a flash.
    const now = performance.now(), previous = arr.at(-1)?.info
    const a = previous?.pose, b = p.pose
    p.sampleAt = previous && p.seq===previous.seq ? previous.sampleAt : now
    // lastShot spans weapons. A fresh track or grip must establish its own
    // pulse before the first cue, even if an old fire flag is still set.
    p.shotUntil = 0
    if (a && b && b.wi>=0 && a.wi===b.wi && previous.weapon===p.weapon &&
        Math.abs(previous.y-p.y)<=5 && previous.status==='playing' && p.status==='playing' && !a.load && !b.load &&
        now-previous.sampleAt<=250 && p.seq>=previous.seq && p.seq-previous.seq<=4) {
      if (b.pulse===a.pulse) p.shotUntil = previous.shotUntil
      else if (p.seq>previous.seq && b.pulse>a.pulse &&
               (b.fire || (b.pulse===a.pulse+1 && parseInt(p.ammo,10)<parseInt(previous.ammo,10)))) {
        p.shotUntil = now+200
      }
    }
    if (b) b.fire = p.shotUntil>now
    // Traversal can turn the body toward a ladder independently of the camera.
    const yaw = Number.isInteger(p.pose?.ry) ? p.pose.ry*.0001 : p.yaw
    arr.push({info:p, t: now, x: p.x, y: p.y, z: p.z, yaw})
    const cut = now - 1000
    while (arr.length > 2 && arr[0].t < cut) arr.shift()
  }
  function poseAt(arr, now) {
    if (!arr.length) return null
    const t = now - 100
    let prev = arr[0]
    let next = arr[arr.length - 1]
    for (let i = 0; i < arr.length; i++) {
      if (arr[i].t <= t) prev = arr[i]
      if (arr[i].t >= t) { next = arr[i]; break }
    }
    if (next.t <= prev.t) return next
    const u = Math.min(1, Math.max(0, (t - prev.t) / (next.t - prev.t)))
    return {
      info:next.info, before:prev.info, u,
      x: prev.x + (next.x - prev.x) * u,
      y: prev.y + (next.y - prev.y) * u,
      z: prev.z + (next.z - prev.z) * u,
      yaw: lerpAngle(prev.yaw, next.yaw, u)
    }
  }
  // Never clone the local character recursively. Its child tree can include
  // action props, local-only clothing and a first-person subset mesh.
  // FieldAppearance changes hand colors and geometry indices, so clone both.
  function rigFor(scene, seat, info) {
    const T = window.THREE
    const source = scene.getObjectByName('s64Survivor')?.getObjectByName('s64SurvivorBody')
    const host = window.AstraR1.host
    if (!source?.skeleton || !host.coopWearer || !source.geometry?.attributes?.skinIndex) return null
    const root = new T.Group()
    const bones = Object.create(null)
    for (const original of source.skeleton.bones) {
      const bone = bones[original.name] = new T.Bone()
      bone.name = original.name
      bone.position.copy(original.userData.restP || original.position)
      if (original.userData.restQ) bone.quaternion.copy(original.userData.restQ)
    }
    const ordered = source.skeleton.bones.map(original => {
      const bone = bones[original.name]
      const parent = bones[original.parent?.name] || root
      parent.add(bone)
      return bone
    })
    const body = new T.SkinnedMesh(source.geometry.clone(), source.material.clone())
    body.material.opacity = 1
    body.material.transparent = false
    body.material.depthWrite = true
    body.material.clippingPlanes = null
    body.frustumCulled = false
    if (body.morphTargetInfluences?.length >= 2) body.morphTargetInfluences[0] = body.morphTargetInfluences[1] = .58
    const skeleton = new T.Skeleton(ordered, source.skeleton.boneInverses.map(m => m.clone()))
    body.bind(skeleton, source.bindMatrix)
    root.add(body)
    const rig = {root, bones, mesh:body, skeleton, eyeLocal:new T.Vector3(0,.06,-.10),stride:0,gait:0,duck:0,last:0}
    root.name = 's103-coop-remote'
    rig.wearer = host.coopWearer(rig)
    // Reflective squad band distinguishes the survivor from infected.
    const band = new T.Mesh(new T.CylinderGeometry(.098,.099,.067,12),
      new T.MeshBasicMaterial({color:seat % 2 ? 0xffba59 : 0x59edbd}))
    band.position.y = -.135
    bones.uArmL.add(band)
    rig.band = band
    try { updateLook(rig, info) } catch (err) { disposeMesh(rig); throw err }
    root.userData.seat = seat
    scene.add(root)
    return rig
  }
  function updateLook(rig, info) {
    const key = info.name + JSON.stringify(info.gear)
    if (rig.key !== key) {
      rig.wearer.apply(info.name, info.gear)
      rig.root.traverse(obj => { obj.userData.noHit = obj.userData.sprayPaint = true })
      rig.key = key
    }
  }
  function disposeMesh(rig) {
    rig.root.parent?.remove(rig.root)
    rig.kit?.dispose()
    rig.skeleton.dispose?.()
    rig.band.geometry.dispose()
    rig.band.material.dispose()
    rig.wearer.dispose()
    rig.mesh.geometry.dispose()
    rig.mesh.material.dispose()
  }
  // Apply a sample to the partner's own skeleton and independently posed
  // kit. Use the same 100 ms interpolation window as position and heading.
  function animateKit(rig, sample, now) {
    const frame = sample.info?.pose
    const wi = frame?.wi ?? -1
    if (rig.wi !== wi) {
      rig.kit?.dispose()
      if (rig.grip) {
        rig.bones.handR.remove(rig.grip)
        rig.grip.clear()
      }
      rig.flashUntil = 0
      rig.pulse = null
      rig.wi = wi
      rig.kit = wi < 0 ? null : window.AstraR1.host.coopKit?.(wi)
      if (rig.kit) {
        rig.grip ||= new window.THREE.Object3D()
        rig.grip.userData.noHit = rig.grip.userData.sprayPaint = true
        rig.bones.handR.add(rig.grip)
        rig.grip.add(rig.kit.root)
      }
    }
    if (!frame) return
    const from = sample.before?.pose
    const u = sample.u ?? 1
    const q = rig.tmpQ ||= new window.THREE.Quaternion()
    function pose(o, a, b, draw) {
      if (!o || !b) return
      if (draw) o.visible = !!b[7]
      a ||= b
      o.position.set((a[0]+(b[0]-a[0])*u)*.001,(a[1]+(b[1]-a[1])*u)*.001,(a[2]+(b[2]-a[2])*u)*.001)
      o.quaternion.set(a[3],a[4],a[5],a[6]).normalize()
      if (a !== b) o.quaternion.slerp(q.set(b[3],b[4],b[5],b[6]).normalize(),u)
    }
    const bones = rig.skeleton.bones
    for (let i=0; i<bones.length; i++) pose(bones[i],from?.body[i],frame.body[i],false)
    const hands = rig.mesh.morphTargetInfluences
    if (hands) for (let i=0; i<6; i++) hands[i] = frame.hands[i]*.001
    if (!rig.kit) return
    const prior = from?.wi===wi ? from.parts : null
    pose(rig.grip,prior?.[0],frame.parts[0],true)
    const parts = rig.kit.parts
    for (let i=0; i<parts.length; i++) pose(parts[i],prior?.[i+1],frame.parts[i+1],true)
    const slide = parts[1]
    if (slide?.unifiedHammer) slide.unifiedHammer.rotation.x=.96*Math.min(1,Math.max(0,slide.position.z/.048)*1.85)
    rig.kit.equip(frame.fit)
    rig.kit.rev(now*.001,frame.rev)
    const flash = parts[11]
    if (flash) {
      if (frame.fire && now<(sample.info.shotUntil??Infinity) && rig.pulse!==frame.pulse) {
        rig.pulse=frame.pulse
        rig.flashUntil=now+50
        rig.shots=(rig.shots||0)+1
      }
      flash.visible=now<rig.flashUntil
    }
  }

  function poseRig(rig, pose, info, now) {
    const {root, bones:b} = rig
    const dt = rig.last ? Math.max(.001, Math.min(.15,(now - rig.last) / 1000)) : 0
    const dx = pose.x - root.position.x, dz = pose.z - root.position.z
    const distance = dt && dx*dx+dz*dz < 2.25 ? Math.hypot(dx,dz) : 0
    const backward = dx * Math.sin(pose.yaw) + dz * Math.cos(pose.yaw) > 0
    rig.last = now
    rig.stride += distance * (backward ? -2.55 : 2.55)
    rig.gait += (Math.min(1, distance / Math.max(.02,dt*2)) - rig.gait) * (1 - Math.exp(-dt * 12))
    rig.duck += ((info.crouch ? 1 : 0) - rig.duck) * (1 - Math.exp(-dt * 14))
    const duck = rig.duck, step = Math.sin(rig.stride) * rig.gait, swing = step * (.47-duck*.21)
    b.pelvis.position.y = .95 - duck*.32 - Math.abs(step)*.034
    b.pelvis.rotation.y = swing*.22
    b.thighL.rotation.x = swing + duck*.94
    b.thighR.rotation.x = -swing + duck*.94
    b.shinL.rotation.x = -Math.max(0,-swing)*.92 - duck*1.78
    b.shinR.rotation.x = -Math.max(0,swing)*.92 - duck*1.78
    for (const side of ['L','R']) b['foot'+side].rotation.x = -b['thigh'+side].rotation.x-b['shin'+side].rotation.x
    b.spine.rotation.x = -.07 - .24*duck -.08*rig.gait
    b.chest.rotation.y = -swing*.42
    b.head.rotation.x = .06 + .16*duck + (info.pitch || 0)*.65
    b.uArmL.rotation.x = .24 - swing*.42
    b.uArmR.rotation.x = .24 + swing*.42
    b.fArmL.rotation.x = b.fArmR.rotation.x = .35 + (info.loading ? .8 : 0)
    rig.astra17Motion?.(dt,{epoch:1,phase:rig.stride/(2*Math.PI),gait:rig.gait,run:0})
    const flat = !!window.__sweE1?.downSeat(root.userData.seat)
    root.position.set(pose.x, pose.y + (flat ? .24 : 0), pose.z)
    root.rotation.order = 'YXZ'
    root.rotation.x = flat ? -1.42 : 0
    root.rotation.y = pose.yaw
    animateKit(rig,pose,now)
    // Spawn points can be identical in the two independent simulations.
    const eye = window.AstraR1?.host?.camera?.position
    root.visible = !eye || Math.hypot(eye.x-pose.x,eye.z-pose.z) > .82 || Math.abs(eye.y-pose.y)>2.3
  }
  function clearPeers() {
    resetDoors()
    tracks.clear()
    names.clear()
    for (const rig of meshes.values()) disposeMesh(rig)
    meshes.clear()
    state.peers = {}
  }
  function clearSessionView() {
    clearPeers()
    state.matchState = null
    state.absent = []
    state.local = null
    metaCache = null
    lastMatchSend = 0
    lastPoseAt = 0
    state.rally = null
    state.rallies = 0
    state.hostSeat = null
    window.__iCoopWorld?.clear()
  }
  function render() {
    if (stopped) return
    const now = performance.now()
    const title = titleUp()
    const scene = window.AstraR1 && AstraR1.host && AstraR1.host.scene
    const seen = new Set()
    const local = window.AstraR1?.host
    const active = local && ['playing','paused','prog','loot','map','levelup','endgameChoice'].includes(local.status) && local.id === map
    if (title || !active) {
      if (tracks.size || meshes.size) clearPeers()
      const el = document.getElementById('s103-coop-debug')
      if (el) el.hidden = true
    }
    if (!title && active && scene && window.THREE) {
      for (const [seat, arr] of tracks) {
        const pose = poseAt(arr, now)
        if (!pose) continue
        seen.add(seat)
        const info = arr.at(-1).info
        let rig = meshes.get(seat)
        if (rig && rig.root.parent !== scene) {
          resetDoors()
          disposeMesh(rig)
          meshes.delete(seat)
          rig = null
        }
        if (!rig && now >= nextPaint) {
          rig = rigFor(scene, seat, info)
          if (rig) meshes.set(seat, rig)
        }
        if (rig && now >= nextPaint) updateLook(rig,info)
        if (rig) poseRig(rig, pose, info, now)
        state.peers[seat] = {
          name: names.get(seat) || '',
          x:pose.x, y:pose.y, z:pose.z, yaw:pose.yaw,
          weapon:info.weapon, hp:info.hp, ammo:info.ammo, kills:info.kills,
          status:info.status, crouch:info.crouch, gear:info.gear,
          mesh: rig ? {x:rig.root.position.x, y:rig.root.position.y, z:rig.root.position.z,
            visible:rig.root.visible, bones:rig.skeleton.bones.length,
            held:rig.kit?rig.wi:-1,aim:!!pose.info?.pose?.aim,load:!!pose.info?.pose?.load,
            shots:rig.shots||0} : null
        }
      }
      for (const key of Object.keys(state.peers)) if (!seen.has(+key)) delete state.peers[key]
      for (const [seat, mesh] of [...meshes]) {
        if (seen.has(seat)) continue
        disposeMesh(mesh)
        meshes.delete(seat)
      }
    }
    if (now < nextPaint) return
    nextPaint = now + 100
    if (!title) {
      const pose = samplePose()
      if (pose) state.local = {...state.local, ...pose}
    }
    paint()
  }
  function paint() {
    let el = document.getElementById('s103-coop-debug')
    if (!el) {
      el = document.createElement('div')
      el.id = 's103-coop-debug'
      el.dataset.harness = 'debug-harness'
      el.setAttribute('aria-hidden', 'true')
      el.style.cssText = 'position:fixed;left:1.5vw;top:31%;z-index:12;pointer-events:none;font:600 clamp(11px,1vw,14px)/1.55 system-ui,sans-serif;color:#e4efe8;background:linear-gradient(100deg,#121d19e8,#121d19a0);border-left:3px solid #78dfc3;border-radius:3px;padding:6px 10px;white-space:pre-wrap;max-width:25vw;text-shadow:0 1px 2px #000'
      document.body.appendChild(el)
    }
    if (titleUp() || (window.AstraR1?.host && window.AstraR1.host.status !== 'playing')) {
      el.hidden = true
      return
    }
    el.hidden = false
    const loc = state.local
    const lines = ['CO-OP (EXPERIMENTAL)   /   ' + (state.role || state.want).toUpperCase() +
      (state.rallies ? '   ·   Rallies ' + state.rallies : ''), state.role === 'guest' && window.__iCoopWorld?.guestLive() ? 'Shared infected · host world' : state.role === 'host' && tracks.size ? 'Shared infected · you are hosting' : 'Co-op link']
    if (state.phase !== 'live') {
      lines.push(state.phase === 'hostless' ? 'Host left · you continue alone' :
        state.phase === 'nohost' ? 'No host running · playing alone · waiting' :
        state.phase === 'offline' ? 'Co-op link offline · playing alone · retrying' :
        state.phase === 'rejected' ? 'Unable to join · ' + ({full:'game is full',map:'host is on another map',build:'different game build',version:'different co-op version'}[state.reason] || state.reason) : 'Connecting to co-op link…')
    }
    const partner = Object.values(state.peers)[0]
    if (!partner && state.phase === 'live') {
      lines.push(state.absent.length ? 'Partner disconnected · seat reserved' : 'Awaiting partner on ' + map)
    }
    if (partner && loc) {
      const distance = Math.round(Math.hypot(partner.x-loc.x, partner.z-loc.z))
      const vertical = Math.abs(partner.y-loc.y)>2 ? (partner.y>loc.y ? ' ↑' : ' ↓') : ''
      lines.push(partner.name + '   ·   ' + distance + ' m' + vertical + (partner.hp ? '   ·   ' + partner.hp + ' HP' : ''))
      lines.push([partner.weapon, partner.ammo, partner.status==='paused'?'Paused':''].filter(Boolean).join('   '))
    }
    const point = state.rally
    const offer = partner && state.phase==='live' && offerDoor()
    if (point && loc) {
      const dx = point.x-loc.x, dz = point.z-loc.z
      const right = dx*Math.cos(loc.yaw)-dz*Math.sin(loc.yaw)
      const ahead = -dx*Math.sin(loc.yaw)-dz*Math.cos(loc.yaw)
      const d = Math.round(Math.hypot(dx,dz))
      const bearing = ['ahead','ahead right','right','back right','behind','back left','left','ahead left']
      const level = Math.abs(point.y-loc.y)>1.8 ? (point.y>loc.y ? ' · above' : ' · below') : ''
      const sec = Math.max(0, Math.ceil((point.expires - Date.now()) / 1000))
      const within = Math.hypot(dx,dz)<=2.25 && Math.abs(point.y-loc.y)<=1.2
      const where = within ? 'here' : d + ' m ' + bearing[(Math.round(Math.atan2(right,ahead)*4/Math.PI)+8)%8] + level
      if (point.confirmed) {
        lines.push('Rally complete   ·   Both checked in')
        if (point.door) {
          const caption = doorStatus[point.result] || 'No confirmation'
          lines.push(point.name + '   ·   ' + caption)
          if (!['opened','already','pending'].includes(point.result)) lines.push('Door unchanged')
        }
      }
      else {
        lines.push('Rally   ·   ' + where + '   ·   ' + sec + ' s')
        if (point.door) lines.push(point.seat===state.seat ? 'Stay by ' + point.name : 'Face ' + point.name + ' at arm’s length')
        else if (point.search) lines.push('By ' + point.search)
        const mine = !point.door && offer && within ? (offer.door ? '/   ·   ' : '') + offer.hint : 'Awaiting partner'
        lines.push(point.seat === state.seat ? mine :
          within ? (point.door ? '/   ·   Check in and try door' : '/   ·   Check in') : 'Reach the mark, then press /')
      }
    } else if (partner && state.phase === 'live') {
      const hint = loc?.search ? 'Mark ' + loc.search : 'Mark rally point'
      lines.push(offer ? (offer.door ? '/   ·   ' : '') + offer.hint : '/   ·   ' + hint)
    }
    const st = state.matchState
    if (state.phase === 'live' && state.role === 'guest' && st?.wave) lines.push('Host wave ' + st.wave + (st.extracted ? ' · extracted' : ''))
    el.textContent = lines.join('\n')
  }
  function sendHello(socket) {
    const build = document.querySelector('meta[name=build]')?.content || ''
    socket.send(JSON.stringify({
      op: 'hello', v: VERSION, proto: PROTO, role: state.want, map, name: myName(),
      token: state.token || '', build, query: location.search.slice(0, 400)
    }))
  }
  function later(ms, fn) {
    const ticket = gen
    setTimeout(() => {
      if (stopped || state.suspend || ticket !== gen) return
      fn()
    }, ms)
  }
  function connect() {
    if (stopped || state.suspend) return
    if (!localRelay) { state.phase='rejected'; state.reason='url'; return }
    if (ws && ws.readyState < 2) {
      const old = ws
      gen += 1
      ws = null
      try { old.close() } catch (e) { /* replaced */ }
      later(150, connect)
      return
    }
    clearSessionView()
    state.reason = null
    state.seat = null
    const my = ++gen
    let socket
    try { socket = new WebSocket(url) } catch (err) {
      note({op: 'error', message: String(err)})
      state.phase = 'rejected'
      state.reason = 'url'
      return
    }
    ws = socket
    state.phase = state.phase === 'hostless' ? 'hostless' : 'connecting'
    socket.addEventListener('open', () => { if (my === gen) guard(() => sendHello(socket)) })
    socket.addEventListener('message', ev => {
      if (my !== gen) return
      guard(() => {
        const msg = JSON.parse(ev.data)
        handle(msg)
      })
    })
    socket.addEventListener('close', () => {
      if (my !== gen) return
      ws = null
      clearSessionView()
      if (state.phase === 'left' || state.suspend) {
        if (state.suspend && state.phase !== 'left') state.phase = 'suspended'
        return
      }
      if (state.reason === 'no-host' || state.reason === 'host-taken' || state.reason === 'hostless' || state.reason === 'in-use') return
      if (state.phase !== 'rejected') {
        failures += 1
        state.phase = state.phase === 'nohost' ? 'nohost' : failures > 3 ? 'offline' : 'connecting'
        later(failures > 3 ? 2000 : 400, () => { if (my === gen) connect() })
      }
    })
    socket.addEventListener('error', () => note({op: 'socket-error'}))
  }
  function handle(msg) {
    note({op: msg.op, reason: msg.reason, phase: msg.phase, seat: msg.seat})
    if (msg.op === 'welcome') {
      idle = false
      state.seat = msg.seat
      state.role = msg.role
      state.match = msg.match
      state.token = msg.token
      state.hostSeat = msg.hostSeat
      state.phase = msg.phase || 'live'
      state.reason = null
      inUseTries = 0
      failures = 0
      try { sessionStorage.setItem('s103.coop.session', JSON.stringify({token: msg.token, match: msg.match, map})) } catch (e) { /* private mode */ }
      // A guest seat is assigned (fallback or token restore). Never store it.
      // A reload has already lost fellBack, and storing that seat pins the tab.
      // A stored role is a choice made before boot, or a host seat just granted.
      if (msg.role === 'guest') {
        state.want = 'guest'
        if (state.fellBack) {
          try { sessionStorage.removeItem('s103.coop.role') } catch (e) { /* private mode */ }
        }
      } else if (msg.role === 'host') {
        state.want = 'host'
        rememberRole()
      }
      return
    }
    if (msg.op === 'reject') {
      state.reason = msg.reason
      if (msg.reason === 'no-host' && explicitGuest) {
        state.phase = 'nohost'
        later(3000, connect)
        return
      }
      if (msg.reason === 'no-host') {
        // The relay has no match. Any tab may host, including a restored guest.
        state.fellBack = false
        state.want = 'host'
        try { sessionStorage.removeItem('s103.coop.role') } catch (e) { /* private mode */ }
        later(400, connect)
        return
      }
      if (msg.reason === 'host-taken' && state.want === 'host' && !state.fellBack) {
        state.fellBack = true
        state.want = 'guest'
        later(200, connect)
        return
      }
      // Host authority is gone. A free seat can still be taken as a guest.
      if (msg.reason === 'hostless' && state.want === 'host' && !state.fellBack) {
        state.fellBack = true
        state.want = 'guest'
        state.phase = 'hostless'
        later(200, connect)
        return
      }
      if (msg.reason === 'hostless') {
        state.phase = 'hostless'
        return
      }
      // hello can beat the close of the socket we just replaced.
      if (msg.reason === 'in-use') {
        inUseTries += 1
        if (inUseTries <= 6) {
          state.phase = 'connecting'
          later(Math.min(1600, 200 * inUseTries), connect)
          return
        }
      }
      state.phase = 'rejected'
      return
    }
    if (msg.op === 'world') {
      if (msg.map!==map || msg.match!==state.match) return
      state.seen++
      state.phase = msg.phase || state.phase
      state.hostSeat = msg.hostSeat
      state.matchState = msg.hostSeat == null ? null : msg.state || null
      state.absent = msg.absent || []
      state.rally = msg.rally || null
      state.rallies = msg.rallies || 0
      finishDoor(state.rally)
      if (!msg.rally || msg.rally.confirmed) request = null
      state.partners = (msg.players || []).filter(p => p.seat !== state.seat).length
      const live = new Set()
      for (const p of msg.players || []) {
        if (p.seat !== state.seat && !announced.has(p.seat) && window.__sweE1) { announced.add(p.seat); seated.set(p.seat, p.name || ''); tell('join', p.seat) }
        if (p.seat === state.seat || typeof p.x !== 'number') continue
        live.add(p.seat)
        names.set(p.seat, p.name || '')
        pushSample(p.seat, p)
      }
      for (const seat of names.keys()) if (!live.has(seat)) names.delete(seat)
      for (const seat of tracks.keys()) if (!live.has(seat)) tracks.delete(seat)
      return
    }
    if (msg.op === 'x') {
      if (msg.seat != null && msg.seat !== state.seat) { seated.set(msg.seat, msg.name); window.__sweE1?.on(msg.k, msg.a, msg.seat, msg.name) }
      return
    }
    if (msg.op === 'back') { tell('back', msg.seat); return }
    if (msg.op === 'ents') {
      if (msg.match !== state.match || state.role !== 'guest') return
      state.ents = (state.ents || 0) + 1
      window.__iCoopWorld?.apply(msg)
      return
    }
    if (msg.op === 'door') {
      if (msg.match !== state.match) return
      state.lastDoor = {id: msg.id, open: msg.open, result: window.__iCoopWorld?.doorSet(msg.id, msg.open, msg.x, msg.z)}
      return
    }
    if (msg.op === 'hitz') {
      if (state.role !== 'host' || msg.match !== state.match) return
      if (window.__iCoopWorld?.applyHit(msg.k, msg.d, msg.b)) state.hitsIn = (state.hitsIn || 0) + 1
      return
    }
    if (msg.op === 'host-left') {
      resetDoors()
      state.phase = 'hostless'
      state.hostSeat = null
      tell('host-left', msg.seat); seated.delete(msg.seat); announced.delete(msg.seat)
      if (msg.seat != null) tracks.delete(msg.seat)
      if (state.fellBack) {
        try { sessionStorage.removeItem('s103.coop.role') } catch (e) { /* private mode */ }
      }
      return
    }
    if (msg.op === 'gone' || msg.op === 'left' || msg.op === 'drop') {
      tell(msg.op, msg.seat); if (msg.op !== 'gone') { seated.delete(msg.seat); announced.delete(msg.seat) }
      resetDoors()
      if (msg.seat != null) tracks.delete(msg.seat)
    }
  }
  function tickSend() {
    if (!ws || ws.readyState !== 1 || state.seat == null) return
    const pose = samplePose()
    if (!pose || titleUp() || pose.map !== map || !['playing','paused','prog','loot','map','levelup','endgameChoice'].includes(pose.status)) {
      if (!idle) {
        resetDoors()
        ws.send(JSON.stringify({op:'idle'}))
        idle = true
        metaCache = null
        state.local = null
        lastMatchSend = 0
        lastPoseAt = 0
      }
      return
    }
    idle = false
    const field = selector => document.querySelector(selector)?.textContent?.trim() || ''
    const ammo = field('#wpnHud .wa').replace(/\s*·\s*R$/, '')
    const gear = window.__s83PlayerLook?.appearance?.()?.gear
    const now = performance.now()
    const elapsed = lastPoseAt ? (now-lastPoseAt)*.001 : .05
    lastPoseAt = now
    // Avoid posing a hidden first-person body for distant players.
    // Keep 6 m of hysteresis to avoid churning the kit on the threshold.
    const range = state.local?.pose ? 66 : 60
    const near = [...tracks.values()].some(history=>{
      const q=history.at(-1)
      return q && Math.hypot(q.x-pose.x,q.y-pose.y,q.z-pose.z)<range
    })
    const sample = window.AstraR1?.host?.coopSample?.(near,elapsed)
    state.local = {...pose, gear, door:offerDoor()?.door || null, survivor:sample?.survivor, search:sample?.search, pose:sample?.pose, weapon:field('#wpnHud .wn'), ammo, hp:field('#hpT'),
      kills:field('#pK').split(' ')[0], loading:/reload|refuel/i.test(ammo)}
    ws.send(JSON.stringify({op:'snap', ...state.local, seq:++seq}))
    // Stream the host world whenever a partner seat is connected, not only while its pose is fresh.
    if (state.role === 'host' && state.phase === 'live' && state.partners > 0 && performance.now() - lastEntsSend >= 100) {
      const world = window.__iCoopWorld?.snapshot()
      if (world) { lastEntsSend = performance.now(); ws.send(JSON.stringify({op: 'ents', ...world})) }
    }
    if (state.role === 'host' && state.phase === 'live' && performance.now() - lastMatchSend > 200) {
      lastMatchSend = performance.now()
      const meta = sampleMeta()
      const clock = meta && meta.director ? meta.director.clock : null
      ws.send(JSON.stringify({
        op: 'match',
        wave: Number.isInteger(meta && meta.wave) ? meta.wave : null,
        clock: typeof clock === 'number' && Number.isFinite(clock) ? clock : null,
        phase: meta && typeof meta.phase === 'string' ? meta.phase : '',
        extracted: !!(meta && meta.extracted === true),
        status: pose.status,
        hold: meta && typeof meta.holdLeft === 'number' && Number.isFinite(meta.holdLeft) ? meta.holdLeft : null
      }))
    }
  }
  // Latest raw partner sample for the host's infected to chase. Stale or non-playing partners are ignored.
  state.partnerAt = () => {
    for (const arr of tracks.values()) {
      const q = arr.at(-1)
      if (q && q.info.status === 'playing' && performance.now() - q.t < 1000) return {x: q.x, y: q.y, z: q.z, crouch: !!q.info.crouch, air: !!q.info.air}
    }
    return null
  }
  state.sendHit = (k, d, b) => {
    if (ws?.readyState === 1 && state.role === 'guest' && state.phase === 'live') ws.send(JSON.stringify({op: 'hitz', k, d, b}))
  }
  state.debug.disconnect = () => {
    state.suspend = true
    clearSessionView()
    const mine = ws
    gen += 1
    ws = null
    try { if (mine) mine.close() } catch (e) { /* already shut */ }
    state.phase = 'suspended'
    note({op: 'debug-disconnect'})
  }
  state.debug.reconnect = () => {
    state.suspend = false
    state.reason = null
    state.phase = 'connecting'
    note({op: 'debug-reconnect'})
    connect()
  }
  state.debug.leave = () => {
    state.phase = 'left'
    state.suspend = true
    stopped = true
    clearInterval(sendInterval)
    document.removeEventListener?.('keydown', markRally)
    clearSessionView()
    const panel = document.getElementById('s103-coop-debug')
    if (panel) panel.hidden = true
    state.token = null
    try { sessionStorage.removeItem('s103.coop.session') } catch (e) { /* ignore */ }
    const mine = ws
    gen += 1
    ws = null
    if (mine && mine.readyState === 1) {
      try { mine.send(JSON.stringify({op: 'leave'})) } catch (e) { /* ignore */ }
    }
    try { if (mine) mine.close() } catch (e) { /* ignore */ }
    note({op: 'debug-leave'})
  }
  state.debug.snapshot = () => {
    guard(render)
    return JSON.parse(JSON.stringify({
      on: state.on, proto: state.proto, v: state.v, url: state.url,
      phase: state.phase, seat: state.seat, role: state.role, want: state.want,
      match: state.match, hostSeat: state.hostSeat, reason: state.reason,
      seen: state.seen, suspend: state.suspend,
      local: state.local, peers: state.peers, absent: state.absent,
      matchState: state.matchState, rally: state.rally, rallies: state.rallies, meshes: [...meshes.keys()],
      log: state.log.slice(-40)
    }))
  }
  function markRally(e) {
    if (e.code !== 'Slash' || e.repeat || e.altKey || e.shiftKey || e.ctrlKey || e.metaKey || e.defaultPrevented) return
    if (ws?.readyState !== 1 || titleUp() || !document.pointerLockElement || state.phase !== 'live' ||
        window.AstraR1?.host?.status !== 'playing' || !Object.keys(state.peers).length) return
    const mark = state.rally
    const active = mark && mark.expires > Date.now()
    if (!active || (mark.seat===state.seat && !mark.confirmed && !mark.door)) {
      const offer = offerDoor()
      if (offer) {
        // Never consume a 20-second ordinary rally for an early press.
        if (offer.door && offer.door===state.local?.door) ws.send(JSON.stringify({op:'link-door',door:offer.door}))
        return
      }
    }
    if (active) {
      if (mark.seat === state.seat || mark.confirmed || (request?.id===mark.id && request.until>=performance.now())) return
      if (mark.door && map==='prison' && state.role==='guest' && mark.seat===state.hostSeat) {
        request = {id:mark.id,door:mark.door,match:state.match,until:performance.now()+900,
          reason:window.AstraR1.host.coopDoor?.(mark.door,'test') || 'local'}
      }
      ws.send(JSON.stringify({op:'check-in',id:mark.id}))
    } else ws.send(JSON.stringify({op:'rally'}))
  }
  document.addEventListener?.('keydown', markRally)
  note({op: 'boot', url, map, want})
  connect()
  const sendInterval = setInterval(() => guard(tickSend), 50)
  const loop = () => { guard(render); if (!stopped) requestAnimationFrame(loop) }
  requestAnimationFrame(loop)
})()
