# Karnataka Village GIS Database Report

- **Official Village Directory Source:** Local Government Directory (LGD), Govt. of India (Snapshot: `2026-12-24`, State Code `29`)
- **District & Taluk Boundary Polygons:** `ramSeraph/indian_admin_boundaries` (LGD admin GeoJSONs)
- **Village Boundary Polygons & Centroids:** Data{Meet} Indian Village Boundaries (`ka.geojson`, 29,731 official Census polygons, ODbL)
- **Supplemental Verified Coordinates:** `mchittineni/india-village-finder` (`coords_master.json`)

## Counts Summary

| Metric | Count |
| --- | ---: |
| Total Karnataka Districts | **31** |
| Total Official Taluks (Sub-Districts) | **240** |
| Total Official LGD Villages | **30775** |
| Inhabitant Villages | **30337** |
| Uninhabited / Other Villages | **438** |
| Villages with Verified WGS84 Coordinates | **28582** |
| Villages with Official Boundary Polygons | **28334** |
| Per-Taluk Lazy GeoJSON Files Generated | **240** |

## District-Wise Coverage

| District | Taluks | Total Villages | With Verified Coordinates | Ref. Rainfall (mm/yr) |
| --- | ---: | ---: | ---: | ---: |
| Bagalkote | 10 | 627 | 589 | 563 mm |
| Ballari | 5 | 308 | 291 | 599 mm |
| Belagavi | 15 | 1342 | 1139 | 1290 mm |
| Bengaluru Rural | 4 | 1172 | 1089 | 842 mm |
| Bengaluru South | 5 | 765 | 735 | 846 mm |
| Bengaluru Urban | 5 | 960 | 629 | 949 mm |
| Bidar | 8 | 642 | 597 | 898 mm |
| Chamarajanagar | 5 | 484 | 426 | 776 mm |
| Chikkaballapura | 8 | 1558 | 1475 | 767 mm |
| Chikkamagaluru | 9 | 1149 | 1027 | 2019 mm |
| Chitradurga | 6 | 1120 | 1054 | 616 mm |
| Dakshina Kannada | 9 | 422 | 355 | 3609 mm |
| Davanagere | 6 | 877 | 792 | 702 mm |
| Dharwad | 8 | 421 | 366 | 875 mm |
| Gadag | 7 | 343 | 316 | 673 mm |
| Hassan | 8 | 2602 | 2549 | 1079 mm |
| Haveri | 8 | 707 | 670 | 829 mm |
| Kalaburagi | 11 | 938 | 887 | 791 mm |
| Kodagu | 5 | 522 | 330 | 2719 mm |
| Kolar | 6 | 1825 | 1763 | 770 mm |
| Koppal | 7 | 634 | 618 | 596 mm |
| Mandya | 7 | 1493 | 1478 | 763 mm |
| Mysuru | 9 | 1384 | 1326 | 833 mm |
| Raichur | 8 | 887 | 877 | 640 mm |
| Shivamogga | 7 | 1633 | 1533 | 1773 mm |
| Tumakuru | 10 | 2744 | 2693 | 726 mm |
| Udupi | 7 | 267 | 248 | 3926 mm |
| Uttara Kannada | 12 | 1363 | 1286 | 3030 mm |
| Vijayanagara | 6 | 362 | 318 | 637 mm |
| Vijayapura | 13 | 697 | 652 | 612 mm |
| Yadgir | 6 | 527 | 474 | 720 mm |

## Data Honesty Note
- No fictional village names or synthetic/randomized coordinates were created.
- Villages without an exact match in the Census 2001/2011 polygon archive (e.g., newly bifurcated revenue villages) are still fully searchable by District, Taluk, and Name, and display their parent district climatology rainfall normal while explicitly noting `No individual polygon coordinate available` instead of plotting a fake pin.
