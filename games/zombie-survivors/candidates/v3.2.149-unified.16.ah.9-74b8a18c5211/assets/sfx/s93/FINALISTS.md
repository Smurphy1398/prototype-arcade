# S93 weapon audio finalists

**FIXTURE / UNLISTENED.** RIFF/WAVE PCM16 peak across channels. Onset is the first sample at or above 0.02 full scale. Values are onset in ms, peak in dBFS, and duration in ms. Gain, attenuation, and filtering in the game come after these source measurements. Paths are relative to `assets/sfx`.

| Weapon or cue | S92 or reference | Onset / peak / duration | S93 | Onset / peak / duration |
| --- | --- | ---: | --- | ---: |
| M4A1 | `gun/s92/s92_m4a1_ar15_bushmaster_sb1631.wav` | 2.18 / -5.71 / 1285.01 | `s93/m4a1.wav` | 2.18 / -4.73 / 285.01 |
| M4A1 legacy identity | `gun/fire_rifle_m4a1_crack.wav` | 548.82 / -1.93 / 950 | `s93/m4a1.wav` | 2.18 / -4.73 / 285.01 |
| Glock 17 | `gun/s92/s92_glock17_soundbible1382.wav` | 0 / -2.28 / 584.94 | `s93/glock.wav` | 0.61 / -6.38 / 275.01 |
| Beretta M9 | `gun/s92/s92_beretta_m9_soundbible1906.wav` | 1.07 / 0 / 1334.22 | `s93/m9.wav` | 1.07 / -4.29 / 230 |
| M1911 | `gun/fire_pistol_02.wav` | 5.15 / -0.97 / 1000 | `s93/m1911.wav` | 1.16 / -2.97 / 195.01 |
| .357 revolver | `hl2/sound/weapons/357/357_fire2.wav` | 0.02 / 0 / 833.76 | `s93/revolver.wav` | 1.61 / -3.22 / 335.01 |
| Boomstick | `hl2/sound/weapons/shotgun/shotgun_dbl_fire7.wav` | 0.07 / 0 / 1019.48 | `s93/boomstick.wav` | 1.9 / -3.61 / 330 |
| Pump Shotgun | `gun/s92/s92_pump_mossberg500_sb2095.wav` | 0.11 / -2.63 / 550 | `s93/pump.wav` | 0.25 / -3.88 / 330 |
| Auto Shotgun | `gun/s92/s92_aa12_atchisson_sb2021.wav` | 1.68 / -5.19 / 868 | `s93/autoshotgun.wav` | 0.22 / -2.38 / 245 |
| Auto Shotgun historical A/B | `l4d2/sound/weapons/auto_shotgun/gunfire/auto_shotgun_fire_1.wav` | 0 / 0 / 1442.54 | `s93/autoshotgun.wav` | 0.22 / -2.38 / 245 |
| MP5 | `gun/s92/s92_mp5_sb1451.wav` | 0.57 / -2.75 / 176.01 | `s93/mp5.wav` | 0.39 / -2.73 / 192.99 |
| Kriss Vector (representative S92 bank take) | `astra-e/fire_mac_smg_1.wav` | 0.25 / -2.73 / 182.19 | `s93/vector.wav` | 2.24 / -2.73 / 155.01 |
| Tommy Gun | `l4d2/sound/weapons/mp5navy/gunfire/mp5-1.wav` | 0 / 0 / 1896.78 | `s93/tommy.wav` | 0.48 / -2.73 / 160 |
| Hunting Rifle | `gun/s92/s92_hunting_winchester1873_sb2071.wav` | 1.63 / -5.87 / 1596.1 | `s93/hunting.wav` | 1.61 / -3.88 / 435.01 |
| Barrett | `gun/s92/s92_barrett_m107_sb1652.wav` | 0.61 / -6.2 / 2660 | `s93/barrett.wav` | 0.5 / -2.97 / 685.01 |
| RPG launch | `hl2/sound/weapons/rpg/rocketfire1.wav` | 0 / 0 / 1091.43 | `astra-e/fire_rpg_1.wav` | 0.03 / -2.05 / 520 |
| RPG and M79 impact | — | — | `astra-e/explosion_detonation_1.wav` | 0.03 / -1.01 / 1650 |
| Molotov ignition | — | — | `s93/ignite.wav` | 0.28 / -3.74 / 360 |
| Molotov fire bed | — | — | `s93/burn.wav` | 0.03 / -7.74 / 3155 |
| Molotov extinguish | — | — | `s93/extinguish.wav` | 1.06 / -7.13 / 420 |

The M4A1 S92 take is one cut from the Bushmaster recording. It has later peaks at roughly 150, 325, 425, 575 and 775 ms. The older M4A1 identity recording has 549 ms of lead-in before runtime onset alignment. The historical fallback also scheduled separate attack, mechanical, tail and optional body voices. S80 suppressors added a second synth 58 ms after the first alongside the sample. The S93 M4A1 route uses one 285 ms source or one immediate cold fallback. The suppressed shot uses the same source with a 140 ms cap and a low-pass filter.

The historical auto shotgun option is included for comparison. The chosen Astra-derived body has a much shorter tail. The Boomstick uses a shorter, lower-pitched edit of the Atchisson source. The Pump has its own shortened Mossberg edit. The barrel, latch and reload identities are independent of these report choices.

The .357, Vector and Tommy finalists use local proxies. The .357 source derives from a .45 recording, the Vector source from a Carl Gustav M45, and the Tommy source from a PPSh. The Barrett source is 685 ms outdoors and capped at 310 ms in enclosed acoustic zones. M16 provides the mix reference.

Projectile impacts use the warmed Astra detonation file and an immediate synthesized fallback while cold. The previous projectile route used a low-frequency synth. Existing molotov glass remains on the impact-glass route. The three new fire cues are original procedural audio.

Source credits, transforms and hashes are recorded in PROVENANCE.json. Existing Valve placeholders appear only as historical comparisons on this page.
