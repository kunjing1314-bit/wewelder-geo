---
id: mig-contact-tips
type: product
title: MIG Contact Tips: Threads, Bore and Material
description: How MIG contact tips are specified: M6, M8 and M9 threads, 0.6-1.6 mm bores, CuCrZr versus E-Cu, seat depth, and the wear signs that call for replacement.
h1: MIG contact tips: threads, bore sizes and material choice
lead: The contact tip carries current and guides the wire. Specify the interface first, then the bore, then the material.
keywords: MIG contact tip, contact tip thread M6 M8, CuCrZr contact tip, 0.8 mm contact tip, contact tip replacement
related: mig-consumables.html, knowledge-mig-gas-nozzles.html, knowledge-contact-tip-wear.html, knowledge-identify-mig-torch.html, knowledge-oem-part-number-formats.html
updated: 2026-12-07
---
A MIG contact tip has two jobs: it transfers welding current into the wire, and it guides the wire to the arc. Both depend on the tip matching the torch and the wire exactly. A tip that is dimensionally wrong will still screw on, which is why interface checks matter more than appearance.

## The three specifications that matter

| Specification | What to check | Typical range |
|---|---|---|
| Thread | M6, M8 or M9, coarse or fine pitch as used by the torch family | M6, M8 and M9 are the common interfaces |
| Length and seat depth | Tip length must match the diffuser seat so the tip sits correctly inside the nozzle | Varies by torch family |
| Bore | Equal to the nominal wire diameter | 0.6 mm to 1.6 mm in regular production |

The thread alone does not define a tip. Two tips can share an M8 thread and differ in length, taper and seat, and one will sit too deep or too shallow. When cross-referencing, always pair the original number with the torch model.

## Bore sizing

Match the bore to the wire diameter: 0.8 mm wire with a 0.8 mm bore, 1.0 mm wire with a 1.0 mm bore, and so on. An oversized bore feels smooth for a short time and then lets the wire wander, which shows up as arc instability and spatter. An undersized bore grips the wire and causes feed hesitation, burn-back and stubbing.

Wire diameter tolerance and surface condition matter as well. Confirm the wire specification rather than relying only on the spool label, especially when switching supplier or wire type.

## Interfaces you meet in the field

Tip dimensions cluster around a small number of interfaces. They are useful as a sanity check when a part number is missing, not as a substitute for the torch model.

| Thread | Length and outside diameter | Platform family where it is common |
|---|---|---|
| M6 | 45 mm, Ø8 mm | Panasonic-style P200 and P350 class torches |
| M6 | 45 mm, Ø9 mm | The same platforms, alternate body diameter for the same wire size |
| M6 | 32 mm, Ø8 mm and Ø9 mm | Lincoln LINC PRO Curve class torches |
| M8 | 32 mm and 43.5 mm | The same family, longer and shorter seat positions |
| M8 | 30 mm and 35 mm holders | Contact tip holders that carry the tip in the diffuser |
| M8 / M10 | Adapter seat | Kemppi MMT and PMT class guns, including brass and copper adapter variants |

Two lessons come out of that table. The same wire size can be sold in more than one outside diameter on one platform, and the same thread can hide a 10 mm difference in length. Ordering by thread alone produces a tip that screws in and then sits wrong.

## Material: E-Cu or CuCrZr

| Material | Conductivity | Hot hardness and wear | Best fit |
|---|---|---|---|
| E-Cu (electrolytic copper) | Highest | Moderate; softens sooner at high temperature | Light or intermittent work, repair shops, cost-sensitive consumables |
| CuCrZr (chromium-zirconium copper) | High | Higher; retains hardness at elevated temperature | Production welding, high duty cycle, robotic cells |

For a production line or a robot cell, CuCrZr is normally the lower-cost choice over a year because it lasts longer between changes. In a repair shop that welds a few metres a day, E-Cu is often sufficient. The mistake is buying E-Cu for continuous work and replacing tips every shift.

## Taper and tip style

Contact tips are made in straight and tapered forms, and some torch families use a tip with a locating shoulder or a specific internal bore profile. The tip must match the diffuser and the nozzle it works with. Replacing a tip with a different nose profile can change gas flow and arc position even when the thread fits.

## When to replace

Replace on condition, not on a calendar:

- the bore is visibly oval or enlarged;
- wire stubbing or burn-back starts;
- the arc wanders or spatter rises without a parameter change;
- the tip body is blue or discoloured from overheating;
- the thread is damaged or the tip no longer seats.

In production, inspect each shift and keep spares at the machine. In light repair work, a tip may last weeks. Current, wire quality, duty cycle and setup all change the interval, so a fixed schedule is only a prompt to inspect.

## Ordering and cross-reference

Send the torch model, the original part number, the wire diameter and, where possible, a photo of the tip and the diffuser seat. The equivalent is confirmed by thread, length, bore and nose profile before quotation. Original part numbers belong to the torch maker and are used only for identification; WEWELDER tips are compatible replacements, not original-brand parts.

Browse the [MIG consumables category](mig-consumables.html) or [send a part list](contact.html).
