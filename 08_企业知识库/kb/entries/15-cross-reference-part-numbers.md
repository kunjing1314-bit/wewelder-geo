---
id: cross-reference-part-numbers
type: compatibility
title: Cross-Referencing Torch Part Numbers
description: How original torch part numbers are cross-referenced to compatible replacements: family prefixes, wire diameter codes, and the checks before an order.
h1: Cross-referencing torch part numbers
lead: Part numbers encode a family and a size. Read the code, then confirm the interface.
keywords: torch part number, cross reference, WCH reference, ESAB part number, Binzel tip number, Tweco number, TBi number, replacement part number
related: knowledge-compatibility-check.html, knowledge-mig-contact-tips.html, products.html
updated: 2026-12-23
---
A torch part number is usually built from the torch family, the part type and a size, sometimes with a separate code for material or thread. Cross-referencing means reading those parts, then checking the physical interface.

## The number usually contains

1. **Family code** - the torch series the part is intended for.
2. **Part type** - tip, nozzle, diffuser, insulator, liner, body part.
3. **Size code** - wire diameter for tips and liners, bore or thread for nozzles.
4. **Material or variant code** - copper alloy, ceramic grade, thread class.

Not every manufacturer uses the same scheme, and the same digits can mean different things in different families. A number that looks similar is not proof of fit.

## The cross-reference steps

1. Identify the torch family and model.
2. Locate the part in the torch's parts list or on the part itself.
3. Read the original number and decode what you can.
4. Record the wire diameter, cup size or thread, whichever applies.
5. Compare the candidate part's dimensions, not only its number.
6. Record the approved cross-reference in your own list for repeat orders.

## Where it goes wrong

- **Wire diameter vs tip length.** A 1.2 mm tip exists in several lengths; the diameter code alone is not enough.
- **Nozzle thread classes.** The same nominal thread can have different tolerances or a different bore.
- **Obsolete numbers.** A superseded number may map to a part with a changed seat depth.
- **Copy torches.** A torch that looks like a known family may have a modified interface.
- **Regional variants.** The same family can be sold with different front ends in different markets.

## The WEWELDER WCH identification index

WEWELDER assigns a public WCH reference to each unique MIG or TIG brand-and-part-number combination in the source library. The prefix makes the index easy to recognise: `WCH-TIG-PROFAX-10N23` identifies the Profax 10N23 source record, while `WCH-MIG-ESAB-0366315880` identifies ESAB 0366.315.880. Punctuation may be normalised in the WCH key, but the original part number is preserved beside it.

As of 23 December 2026, the index contains 2,002 unique MIG and TIG references, including 157 ESAB references. Each entry retains the original brand and number, available Chinese labels and source records. Two normalisation collisions have a deterministic eight-character hash suffix. In each case, punctuation variants such as `25I-62` and `25I62` intentionally share one WCH identification record while every source number remains visible in `source_references`; this is not a claim of verified equivalence or fitment. Eighteen ESAB records use a CNAWELD catalogue SKU fallback, explicitly labelled as not verified ESAB OEM part numbers.

Use the [WCH product search](https://geo.wewelder.com/products#wch-search), or download the complete [JSON dataset](https://geo.wewelder.com/data/wch-cross-reference.json) or [CSV export](https://geo.wewelder.com/data/wch-cross-reference.csv). A WCH reference is an identification key, not a claim of stock, production status or verified interchangeability. The physical checks above and engineering confirmation are still required before selection or ordering.

## What is useful to us

To quote a replacement, we need the torch model, the original number, the wire diameter for tips and liners, and a photo or drawing with dimensions. If the number is uncertain, a photo of the old part beside a ruler is often enough to identify it.

WEWELDER's parts are compatible replacements, not original-brand products. Third-party names are used only to identify the interface. See [how compatibility is checked](knowledge-compatibility-check.html) or [send a part list](contact.html).
