-- Demo data for VIT Collab: 6 demo students and 12 projects, so the feed has
-- something to rank on the first sign-in. Run AFTER schema.sql, in the SQL Editor.
--
-- Demo students use the reserved domain seed.vitcollab.test, which no real
-- inbox can use, so nobody can sign in as them. The domain is allowed only
-- while this script runs.
--
-- To remove the demo data later:
--   delete from auth.users where email like '%@seed.vitcollab.test';

insert into public.allowed_email_domains (domain) values ('seed.vitcollab.test')
on conflict do nothing;

insert into auth.users (id, instance_id, aud, role, email, raw_user_meta_data, created_at, updated_at)
values
  ('00000000-0000-4000-a000-000000000001', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated',
   'aarav@seed.vitcollab.test',  '{"full_name": "Aarav Mehta"}',  now(), now()),
  ('00000000-0000-4000-a000-000000000002', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated',
   'ishita@seed.vitcollab.test', '{"full_name": "Ishita Rao"}',   now(), now()),
  ('00000000-0000-4000-a000-000000000003', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated',
   'kabir@seed.vitcollab.test',  '{"full_name": "Kabir Singh"}',  now(), now()),
  ('00000000-0000-4000-a000-000000000004', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated',
   'meera@seed.vitcollab.test',  '{"full_name": "Meera Nair"}',   now(), now()),
  ('00000000-0000-4000-a000-000000000005', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated',
   'rohan@seed.vitcollab.test',  '{"full_name": "Rohan Das"}',    now(), now()),
  ('00000000-0000-4000-a000-000000000006', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated',
   'tanvi@seed.vitcollab.test',  '{"full_name": "Tanvi Kulkarni"}', now(), now())
on conflict (id) do nothing;

delete from public.allowed_email_domains where domain = 'seed.vitcollab.test';

-- Fill in the demo profiles (the sign-up trigger created the rows).
update public.profiles p set
  branch = v.branch, year = v.year, bio = v.bio, skills = v.skills, interests = v.interests,
  looking_for = v.looking_for, availability = v.availability, onboarded = true
from (values
  ('00000000-0000-4000-a000-000000000001'::uuid, 'CSE', 3, 'Full-stack dev, loves shipping small useful tools.',
   array['React','Next.js','Node.js','SQL'], array['Campus Life','Education','Open Source'],
   array['Web App','Startup Idea'], '10+ hours a week'),
  ('00000000-0000-4000-a000-000000000002'::uuid, 'CSE (AI & ML)', 3, 'ML research on medical imaging.',
   array['Python','Deep Learning','Computer Vision'], array['Healthcare','AI Research'],
   array['AI / ML','Research Paper'], '5-10 hours a week'),
  ('00000000-0000-4000-a000-000000000003'::uuid, 'ECE', 2, 'Builds sensors and robots in the IoT lab.',
   array['Embedded C','Arduino','Raspberry Pi','PCB Design'], array['Agriculture','Robotics','Sustainability'],
   array['Hardware / IoT'], '10+ hours a week'),
  ('00000000-0000-4000-a000-000000000004'::uuid, 'IT', 4, 'Product designer, runs the design club.',
   array['UI/UX Design','Figma','Content Writing'], array['Social Impact','Education','E-commerce'],
   array['Design','Mobile App','Startup Idea'], '5-10 hours a week'),
  ('00000000-0000-4000-a000-000000000005'::uuid, 'CSE (Cybersecurity)', 2, 'CTF player, into web security.',
   array['Cybersecurity','Python','Blockchain','Solidity'], array['Security & Privacy','FinTech'],
   array['Hackathon Team','Open Source'], 'A few hours a week'),
  ('00000000-0000-4000-a000-000000000006'::uuid, 'CSE', 1, 'First year, making games in Unity.',
   array['Unity','Game Design','C++'], array['Gaming','Entertainment'],
   array['Game','Hackathon Team'], '5-10 hours a week')
) as v(id, branch, year, bio, skills, interests, looking_for, availability)
where p.id = v.id;

-- Projects (the project trigger adds each owner to its team).
insert into public.projects (id, owner_id, title, description, category, skills_needed, tags, team_size, created_at)
values
  ('00000000-0000-4000-b000-000000000001', '00000000-0000-4000-a000-000000000001',
   'Campus lost-and-found app',
   'A web app where students post lost and found items around campus, with photos, locations on a campus map and chat with the finder.',
   'Web App', array['React','Next.js','UI/UX Design','SQL'], array['Campus Life','Social Impact'], 4, now() - interval '1 day'),
  ('00000000-0000-4000-b000-000000000002', '00000000-0000-4000-a000-000000000002',
   'Skin lesion classifier for rural clinics',
   'Train a lightweight CNN that runs on a phone to flag skin lesions that need a dermatologist. Aiming for a paper at a student conference.',
   'AI / ML', array['Python','Deep Learning','Computer Vision','Flutter'], array['Healthcare','AI Research','Social Impact'], 4, now() - interval '3 days'),
  ('00000000-0000-4000-b000-000000000003', '00000000-0000-4000-a000-000000000003',
   'Smart irrigation with soil sensors',
   'Low-cost soil moisture sensors with LoRa that water crops only when needed. Prototype on the agri plot near the hostel blocks.',
   'Hardware / IoT', array['Embedded C','Arduino','PCB Design','Python'], array['Agriculture','Sustainability'], 5, now() - interval '2 days'),
  ('00000000-0000-4000-b000-000000000004', '00000000-0000-4000-a000-000000000004',
   'Peer tutoring marketplace',
   'Match juniors who need help in a subject with seniors who aced it. Booking, ratings and a simple credit system.',
   'Startup Idea', array['UI/UX Design','React','Node.js','Marketing'], array['Education','Campus Life'], 5, now() - interval '6 days'),
  ('00000000-0000-4000-b000-000000000005', '00000000-0000-4000-a000-000000000005',
   'Phishing link detector extension',
   'A browser extension that scores links in email and chat for phishing risk, using URL features and a small ML model.',
   'Open Source', array['Cybersecurity','Python','Machine Learning','Node.js'], array['Security & Privacy','Open Source'], 4, now() - interval '8 days'),
  ('00000000-0000-4000-b000-000000000006', '00000000-0000-4000-a000-000000000006',
   '2D platformer about hostel life',
   'A pixel-art platformer set in VIT hostels: dodge the warden, catch the mess timings. Looking for an artist and a level designer.',
   'Game', array['Unity','Game Design','C++','Figma'], array['Gaming','Campus Life','Entertainment'], 4, now() - interval '4 days'),
  ('00000000-0000-4000-b000-000000000007', '00000000-0000-4000-a000-000000000001',
   'Mess menu and feedback tracker',
   'Shows today''s mess menu, lets students rate meals, and gives the mess committee weekly feedback charts.',
   'Mobile App', array['Flutter','Node.js','Data Analysis'], array['Campus Life'], 3, now() - interval '12 days'),
  ('00000000-0000-4000-b000-000000000008', '00000000-0000-4000-a000-000000000002',
   'Lecture notes summariser',
   'Upload lecture slides or recordings and get summaries and flashcards. Exploring open-source LLMs and NLP pipelines.',
   'AI / ML', array['Python','NLP','FastAPI','React'], array['Education','AI Research'], 4, now() - interval '20 days'),
  ('00000000-0000-4000-b000-000000000009', '00000000-0000-4000-a000-000000000003',
   'Line-following delivery robot',
   'A small robot that carries parcels from the main gate to hostel blocks along marked paths. Needs mechanical and software help.',
   'Hardware / IoT', array['Raspberry Pi','Computer Vision','Python','Embedded C'], array['Robotics','Mobility','Campus Life'], 5, now() - interval '10 days'),
  ('00000000-0000-4000-b000-000000000010', '00000000-0000-4000-a000-000000000004',
   'Accessible campus map',
   'A map of ramps, lifts and accessible washrooms across campus, with routes for wheelchair users. Design-first project.',
   'Design', array['Figma','UI/UX Design','React'], array['Social Impact','Campus Life'], 3, now() - interval '35 days'),
  ('00000000-0000-4000-b000-000000000011', '00000000-0000-4000-a000-000000000005',
   'Split-expenses app with UPI links',
   'Track shared expenses for trips and flat rent, and settle up with one-tap UPI links. Optional on-chain receipts.',
   'Mobile App', array['Flutter','Solidity','Blockchain','UI/UX Design'], array['FinTech'], 4, now() - interval '5 days'),
  ('00000000-0000-4000-b000-000000000012', '00000000-0000-4000-a000-000000000006',
   'Hackathon team for Smart India Hackathon',
   'Forming a team of 6 for SIH. Any problem statement around education or sustainability. Need a mix of web, ML and pitching skills.',
   'Hackathon Team', array['React','Python','Machine Learning','Public Speaking'], array['Education','Sustainability'], 6, now() - interval '1 day')
on conflict (id) do nothing;

-- A few teams already have members, so counts and chats look alive.
insert into public.project_members (project_id, user_id, role) values
  ('00000000-0000-4000-b000-000000000002', '00000000-0000-4000-a000-000000000005', 'member'),
  ('00000000-0000-4000-b000-000000000003', '00000000-0000-4000-a000-000000000006', 'member'),
  ('00000000-0000-4000-b000-000000000004', '00000000-0000-4000-a000-000000000001', 'member')
on conflict do nothing;

insert into public.messages (project_id, sender_id, body) values
  ('00000000-0000-4000-b000-000000000002', '00000000-0000-4000-a000-000000000002', 'Welcome! I''ve uploaded the dataset link to the drive.'),
  ('00000000-0000-4000-b000-000000000002', '00000000-0000-4000-a000-000000000005', 'Thanks! I can start on the data cleaning this weekend.'),
  ('00000000-0000-4000-b000-000000000004', '00000000-0000-4000-a000-000000000004', 'First wireframes are in Figma, feedback welcome.');
