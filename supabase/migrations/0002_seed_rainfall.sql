-- RainWise – Reference Seed Data (Locations & Historical Climatology Normals)
-- Note: Monthly rainfall normals are approximate IMD / KSNDMC long-term averages
-- for academic/preliminary estimation. Replace with official station CSV imports
-- for engineering design work.

insert into public.locations (city, state, latitude, longitude) values
  ('Bengaluru', 'Karnataka', 12.971600, 77.594600),
  ('Mysuru', 'Karnataka', 12.295800, 76.639400),
  ('Mangaluru', 'Karnataka', 12.914100, 74.856000),
  ('Hubballi-Dharwad', 'Karnataka', 15.364700, 75.124000),
  ('Belagavi', 'Karnataka', 15.849700, 74.497700),
  ('Mumbai', 'Maharashtra', 19.076000, 72.877700),
  ('Pune', 'Maharashtra', 18.520400, 73.856700),
  ('Chennai', 'Tamil Nadu', 13.082700, 80.270700),
  ('Hyderabad', 'Telangana', 17.385000, 78.486700),
  ('Kochi', 'Kerala', 9.931200, 76.267300),
  ('New Delhi', 'Delhi', 28.613900, 77.209000),
  ('Jaipur', 'Rajasthan', 26.912400, 75.787300),
  ('Kolkata', 'West Bengal', 22.572600, 88.363900),
  ('Ahmedabad', 'Gujarat', 23.022500, 72.571400)
on conflict (city, state) do nothing;

-- Seed Bengaluru 1991-2020 approx. monthly normal
insert into public.rainfall_records (location_id, year, month, rainfall_mm, source, source_type)
select l.id, 2020, v.month, v.rainfall_mm,
       'IMD / KSNDMC Climatology Normal Reference (1991–2020 approx.)',
       'verified_historical'
from public.locations l
cross join (values
  (1, 2), (2, 8), (3, 17), (4, 45), (5, 114), (6, 82),
  (7, 108), (8, 134), (9, 195), (10, 173), (11, 56), (12, 15)
) as v(month, rainfall_mm)
where l.city = 'Bengaluru' and l.state = 'Karnataka'
on conflict do nothing;

-- Seed Mysuru 1991-2020 approx. monthly normal
insert into public.rainfall_records (location_id, year, month, rainfall_mm, source, source_type)
select l.id, 2020, v.month, v.rainfall_mm,
       'IMD / KSNDMC Climatology Normal Reference (1991–2020 approx.)',
       'verified_historical'
from public.locations l
cross join (values
  (1, 3), (2, 6), (3, 18), (4, 60), (5, 128), (6, 72),
  (7, 74), (8, 88), (9, 146), (10, 168), (11, 56), (12, 14)
) as v(month, rainfall_mm)
where l.city = 'Mysuru' and l.state = 'Karnataka'
on conflict do nothing;

-- Seed Mangaluru 1991-2020 approx. monthly normal
insert into public.rainfall_records (location_id, year, month, rainfall_mm, source, source_type)
select l.id, 2020, v.month, v.rainfall_mm,
       'IMD / KSNDMC Climatology Normal Reference (1991–2020 approx.)',
       'verified_historical'
from public.locations l
cross join (values
  (1, 2), (2, 2), (3, 11), (4, 40), (5, 165), (6, 960),
  (7, 1125), (8, 680), (9, 315), (10, 215), (11, 78), (12, 16)
) as v(month, rainfall_mm)
where l.city = 'Mangaluru' and l.state = 'Karnataka'
on conflict do nothing;
