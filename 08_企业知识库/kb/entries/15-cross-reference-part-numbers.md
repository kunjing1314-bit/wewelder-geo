---
id: cross-reference-part-numbers
type: compatibility
title: Cross-Referencing Torch Part Numbers
description: How original torch part numbers are cross-referenced to compatible replacements: family prefixes, wire diameter codes, and the checks before an order.
h1: Cross-referencing torch part numbers
lead: Part numbers encode a family and a size. Read the code, then confirm the interface.
keywords: torch part number, cross reference, WCH reference, ESAB part number, Binzel tip number, Tweco number, TBi number, replacement part number
related: knowledge-compatibility-check.html, knowledge-mig-contact-tips.html, products.html
updated: 2026-12-24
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

WEWELDER assigns a public WCH identification label (GIN) to each unique MIG or TIG brand-and-original-part-number combination in the source library. The GIN format is `WCH` followed by one space and the exact original part number, keeping dots, dashes and spaces unchanged: `WCH 10N23` identifies the Profax `10N23` source record, and `WCH 0366.315.880` identifies ESAB `0366.315.880`. The original reference is preserved verbatim in the GIN and in `original_part_numbers`.

As of 24 December 2026, there are 1,986 MIG and TIG mapping records, including 139 ESAB references (MIG 1,130 and TIG 856). Because the GIN is `WCH {original part number}` without a brand slug, identical original references published by different brands share the same GIN string by design. Sixty-three GIN strings are shared by two or more brands, so the 1,986 mappings correspond to 1,914 distinct GIN strings across 1,986 rows of the 2,214-row public index. A shared GIN string is never a statement of fitment or interchangeability between brands; always compare the Brand and original Reference columns. Punctuation variants such as `25I-62` and `25I62` are not merged: they receive separate GINs (`WCH 25I-62` and `WCH 25I62`). Eighteen ESAB rows whose source value is marked `part_number_basis=fallback_*` (CNAWELD catalogue SKU fallbacks such as `CNW-MIG-ESAB-MXL201` or non-OEM fallback codes such as `0366.395.001-XL`) do not receive a GIN until a verified ESAB original part number is supplied, and Plasma and PPE rows are outside the current MIG/TIG GIN scope, so 228 of the 2,214 public rows have a blank GIN cell.

Use the [WCH product search](https://geo.wewelder.com/products#wch-search), or download the complete [JSON dataset](https://geo.wewelder.com/data/wch-cross-reference.json) or [CSV export](https://geo.wewelder.com/data/wch-cross-reference.csv). A WCH reference is an identification key, not a claim of stock, production status or verified interchangeability. The physical checks above and engineering confirmation are still required before selection or ordering.

## What is useful to us

To quote a replacement, we need the torch model, the original number, the wire diameter for tips and liners, and a photo or drawing with dimensions. If the number is uncertain, a photo of the old part beside a ruler is often enough to identify it.

WEWELDER's parts are compatible replacements, not original-brand products. Third-party names are used only to identify the interface. See [how compatibility is checked](knowledge-compatibility-check.html) or [send a part list](contact.html).
