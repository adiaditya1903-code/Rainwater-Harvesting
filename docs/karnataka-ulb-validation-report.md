# Karnataka Urban Local Bodies (ULB) Database Validation Report

**Source:** Local Government Directory (LGD), Government of India (State Code: 29 — Karnataka)  
**Snapshot Date:** 2026-12-24  
**Database File:** `src/data/karnataka-ulbs.json`

## Summary

| Metric | Count | Status |
| --- | ---: | --- |
| Total Karnataka Districts | **31** | Verified (All 31 official LGD districts) |
| Total Official ULBs (Cities & Towns) | **330** | Verified (All 330 official LGD ULB records) |
| Mapped via LGD Ward Coverage File | **316** | Direct LGD district code join |
| Mapped via Official State Notification | **14** | Newly notified ULBs without ward XML yet |
| Missing / Unmapped ULB Records | **0** | None |
| Duplicate LGD Codes | **0** | None |

## Breakdown by Municipal Classification

| Classification | Count |
| --- | ---: |
| Town Panchayat | 124 |
| Town Municipal Council | 118 |
| City Municipal Council | 66 |
| City Corporation | 18 |
| Notified Area Committee | 4 |
| **Total** | **330** |

## Records per District (All 31 Districts)

| # | District | LGD Code | ULB Count | District Ref. Rainfall (mm/yr) |
| ---: | --- | --- | ---: | ---: |
| 1 | Bagalkote | 524 | 17 | 563 mm |
| 2 | Ballari | 528 | 8 | 599 mm |
| 3 | Belagavi | 527 | 41 | 1290 mm |
| 4 | Bengaluru Rural | 526 | 6 | 842 mm |
| 5 | Bengaluru South (Ramanagara) | 631 | 6 | 846 mm |
| 6 | Bengaluru Urban | 525 | 16 | 949 mm |
| 7 | Bidar | 529 | 8 | 898 mm |
| 8 | Chamarajanagar | 531 | 5 | 776 mm |
| 9 | Chikkaballapura | 630 | 8 | 767 mm |
| 10 | Chikkamagaluru | 532 | 10 | 2019 mm |
| 11 | Chitradurga | 533 | 7 | 616 mm |
| 12 | Dakshina Kannada | 534 | 14 | 3609 mm |
| 13 | Davanagere | 535 | 7 | 702 mm |
| 14 | Dharwad | 536 | 6 | 875 mm |
| 15 | Gadag | 537 | 9 | 673 mm |
| 16 | Hassan | 539 | 9 | 1079 mm |
| 17 | Haveri | 540 | 10 | 829 mm |
| 18 | Kalaburagi | 538 | 13 | 791 mm |
| 19 | Kodagu | 541 | 5 | 2719 mm |
| 20 | Kolar | 542 | 7 | 770 mm |
| 21 | Koppal | 543 | 10 | 596 mm |
| 22 | Mandya | 544 | 8 | 763 mm |
| 23 | Mysuru | 545 | 15 | 833 mm |
| 24 | Raichur | 546 | 13 | 640 mm |
| 25 | Shivamogga | 547 | 11 | 1773 mm |
| 26 | Tumakuru | 548 | 11 | 726 mm |
| 27 | Udupi | 549 | 6 | 3926 mm |
| 28 | Uttara Kannada | 550 | 12 | 3030 mm |
| 29 | Vijayanagara (HQ: Hosapete) | 738 | 8 | 637 mm |
| 30 | Vijayapura | 530 | 15 | 612 mm |
| 31 | Yadgir | 635 | 9 | 720 mm |
| | **Total** | | **330** | |

## Same-Name ULBs Across Distinct LGD Entries

- **vijayapura**: Vijayapura (Town Municipal Council, Bengaluru Rural, LGD 251842) · Vijayapura (City Corporation, Vijayapura, LGD 251993)

## Missing / Unmapped Records

**0 missing records.** All 330 official LGD Urban Local Bodies are mapped to their verified parent Karnataka district.

## Newly Notified ULBs Mapped via Official State Notification (14 Records)

| LGD Code | ULB Name | Classification | Verified District |
| --- | --- | --- | --- |
| 305546 | Benakanahalli | Town Panchayat | Belagavi |
| 305548 | Hindalaga | Town Panchayat | Belagavi |
| 305550 | Hirebagewadi | Town Panchayat | Belagavi |
| 299326 | Harohalli | Town Panchayat | Bengaluru South |
| 305557 | Rajeshwara | Town Panchayat | Bidar |
| 305603 | Allipur | Town Panchayat | Chikkaballapura |
| 305605 | Kaiwara | Town Panchayat | Chikkaballapura |
| 306031 | Banavar | Town Panchayat | Hassan |
| 301819 | Ponnampete | Town Panchayat | Kodagu |
| 299334 | Bogadi | Town Panchayat | Mysuru |
| 299335 | Hootagalli | City Municipal Council | Mysuru |
| 299323 | Kadakola | Town Panchayat | Mysuru |
| 299322 | Rammanahalli | Town Panchayat | Mysuru |
| 305558 | Talakadu | Town Panchayat | Mysuru |

## Notes on Data Accuracy
- No villages or Gram Panchayats are included; only officially recognized Urban Local Bodies listed in LGD (`ulbSpecificState`) are imported.
- No fictional city names were added.
- Note that Karnataka officially renamed **Ramanagara** district to **Bengaluru South** (LGD Code `631`); both names are searchable in the calculator.
- District-level IMD / KSNDMC climatology normals (1991–2020 approx.) serve as the reference rainfall for ULBs without individual station exports. Users can switch to Manual Annual or Manual Monthly rainfall at any time.
