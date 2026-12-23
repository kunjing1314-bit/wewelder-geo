---
id: oem-part-number-formats
type: compatibility
title: How OEM Torch and Consumable Part Numbers Work
description: How OEM torch and consumable part numbers are built, which families encode size in the number, which are sequential codes, and how to confirm a match.
h1: How OEM torch and consumable part numbers are built
lead: Some part numbers encode the size and some are only catalogue positions. Knowing which is which saves a wrong order.
keywords: OEM part number, welding consumable part number, contact tip part number, cross reference, torch spare parts numbering
related: knowledge-compatibility-check.html, knowledge-identify-mig-torch.html, knowledge-mig-contact-tips.html, knowledge-mig-gas-nozzles.html
updated: 2026-12-07
---

When a buyer sends a part number, the first question is not "do you have it" but "what does this number actually define". Torch makers number their consumables in two very different ways, and only one of them lets you confirm a match without the catalogue.

## Two kinds of part number

The first kind is **structured**: the digits carry the specification, so a number for a 1.2 mm tip cannot be confused with a number for a 0.8 mm tip, and reading the code tells you the thread or the nozzle diameter. The second kind is **sequential**: the number is simply a position in a catalogue, and nothing about the size can be read from it.

Buyers run into trouble when they assume every number behaves the same way. A structured number can be checked arithmetically; a sequential number must be looked up against the torch model, every time.

## Families where the number carries the size

| Platform | Observed pattern | What the code carries |
|---|---|---|
| Tweco-style contact tips | `VTS` plus a three-digit wire code | Wire size: `030` = 0.030 in / 0.8 mm, `035` = 0.9 mm, `040` = 1.0 mm, `045` = 1.2 mm, `052` = 1.3 mm, `564` = 5/64 in / 2.0 mm, `116` = 1/16 in / 1.6 mm |
| Tweco-style nozzles | `VNM` medium duty, `VNH` heavy duty, plus a size element and a suffix for slip, threaded-flush or threaded-recess | Nozzle bore in inches and the fixing style |
| Panasonic contact tips | `TET` plus a size block and an outside-diameter suffix `-8` or `-9` | M6×45 thread, wire size and 8 mm or 9 mm outside diameter |
| Panasonic nozzles and accessories | `TGN` nozzle, `TGR` diffuser, `TFZ` insulator, `TDT` liner, `TSM` tip holder, `TCU` neck | Component type; nozzle numbers also quote diameter and length |
| Kemppi nozzles | `CN-GX` plus the gun series, then diameter × length and outside diameter | Gun series, bore, length and OD |
| ESAB adapters and tips | Dotted format such as `XL0366.395.001` | Family, variant and revision position |
| Bernard contact tips | `T0xx`, `TT0xx`, `T-A0xxCH` style codes | Tip style family and imperial wire size |
| OTC parts | `U` prefix with a letter and digits | Torch series and position in that series |

Two practical rules follow. First, the same platform often carries two outside diameters for the same wire size, so an OD suffix is not cosmetic. Second, imperial wire codes appear alongside metric bore descriptions in the same catalogue, so always state which system you are ordering in.

## Families where the number is only a catalogue position

Lincoln consumables are the clearest example: liners in 0.8 mm, 1.0-1.2 mm, 1.4-1.6 mm and 1.6 mm, in 3 m, 4 m and 5 m lengths, all sit in one block of consecutive numbers. Nothing in the number says which length or bore it is. The number is valid only in combination with the torch family (for example the LINC PRO Curve series) and the catalogue page.

Sequential numbering is not a defect. It is normal for any maker with a large catalogue and frequent revisions. The consequence for a buyer is simple: a sequential number without the torch model is not enough to quote from.

## What the number never tells you

Even a structured number leaves gaps:

- **Revision changes** that keep the number but change a material or a coating;
- **Regional variants** of the same torch, where the liner length differs by market;
- **Tip material**, E-Cu or CuCrZr, which is frequently not in the code at all;
- **Seat depth and nose profile**, which decide whether a tip sits correctly in the diffuser.

These are the reasons a part number is a starting point for identification, not a specification.

## Confirming a match without relying on the number

Three measurements settle most cases: the contact tip thread and length, the tip outside diameter, and the nozzle bore with its fixing style. Add the liner length and colour band, and the connector type at the machine end, and the assembly can be identified even when the label is gone.

Our [torch identification guide](knowledge-identify-mig-torch.html) sets out where to measure and which numbers to send. For an existing part list, the [compatibility check](knowledge-compatibility-check.html) explains what a supplier needs to confirm an equivalent.

## Using part numbers correctly

Original part numbers belong to the torch maker. We use them to identify what a customer is running and to confirm an equivalent; we do not sell original-brand parts, and an order is placed against our own item description, not against someone else's catalogue number. When you send a list, include the torch model with each number, because that pairing is what makes a sequential code meaningful.

Send the model, the number and the wire diameter together and we will come back with the equivalent and the dimensions we matched on. [Send a part list](contact.html) or browse [MIG consumables](mig-consumables.html).
