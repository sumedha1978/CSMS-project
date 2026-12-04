--
-- PostgreSQL database dump
--

\restrict WDU6MGZcXnWfz8UsfhQYrDVRPJwqpr4YMTG2zzCXwZPaaM3TpKy9gCOvtAbo32T

-- Dumped from database version 17.9
-- Dumped by pg_dump version 17.9

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET transaction_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

--
-- Data for Name: sites; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.sites (id, address_line, city, country, latitude, longitude, postal_code, state, alternative_contact, company_id, created_at, currency, deleted_at, description, email_address, is_deleted, operator_type, phone_number, primary_contact_name, site_code, site_name, site_type, timezone, updated_at, status, max_site_power_kw) FROM stdin;
1	Baner Road	Pune	India	18.559	73.786	411045	Maharashtra	9876543211	1	2026-05-22 12:14:16.074524+05:30	INR	\N	Primary charging station for Pune city	admin@cms.com	f	OWNER	9988776655	Abhishek	PUNE_001	Pune EV Hub Updated	PUBLIC	Asia/Kolkata	2026-05-22 17:09:26.569884+05:30	ACTIVE	\N
2	Andheri East	Mumbai	India	19.119	72.846	400069	Maharashtra	9123456781	2	2026-05-25 11:02:09.190704+05:30	INR	\N	Central charging station for Mumbai city	support@cms.com	f	OWNER	9123456780	Sneha Patil	MUM_002	Mumbai EV Plaza	PUBLIC	Asia/Kolkata	2026-05-25 11:02:09.190704+05:30	ACTIVE	\N
3	Connaught Place	New Delhi	India	28.631	77.216	110001	Delhi	9812345679	1	2026-05-25 13:37:38.285599+05:30	INR	\N	Major charging hub for Delhi NCR	delhi.support@cms.com	f	OWNER	9812345678	Rajesh Sharma	DEL_003	Delhi EV Center	PUBLIC	Asia/Kolkata	2026-05-25 13:37:38.285599+05:30	ACTIVE	\N
\.


--
-- Data for Name: charger; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.charger (id, address, auth_token, boot_accepted, capacity_kw, charger_point_serial_number, company_id, connection_status, enabled, firmware_version, iccid, last_heartbeat, latitude, longitude, model, registered, state, vendor, site_id) FROM stdin;
CHARGER_008	Mumbai Bandra Kurla Complex, India	25f4b62e-2d12-4579-b6fa-feeede9506c3	f	60	ALF-NEW-1001	2	OFFLINE	t	v2.1.0	8901234567890123456F	2026-05-25 16:41:22.559998	19.0596	72.8656	Eve Single Pro-line	t	OFFLINE	Alfen BV	2
CHARGER_009	Delhi Connaught Place, India	e0020f3b-bdcc-457a-b3f8-cea25d6af338	f	150	\N	2	OFFLINE	t	\N	\N	\N	28.6315	77.2167	Delta Ultra Fast Charger	t	OFFLINE	Delta Electronics	2
CH-SITE-A-001	Pune Site A	5644d3e4-3f74-4907-964e-557b6c8f954f	f	50	\N	2	OFFLINE	t	\N	\N	\N	18.56	73.78	DC Fast	t	OFFLINE	Delta	2
CH-SITE-B-001	Pune Site B	23b0f91b-ce61-4f57-b5b9-88f443b7c8d1	f	50	\N	1	OFFLINE	t	\N	\N	\N	18.56	73.78	DC Fast	t	OFFLINE	Delta	1
CHARGER_003	Bangalore Tech Park, India	2365f48c-cfa2-493f-a4ad-4f104267a922	t	60	MULTI-b0a1e37c	1	OFFLINE	t	v2.0.0	\N	2026-06-18 13:17:54.58159	12.9716	77.5946	Eve Multi	t	OFFLINE	Alfen BV	3
CHARGER_004	Jaipur City Center, India	6052f820-a5e0-492a-8b40-9443873df35b	t	60	MULTI-0566c5bb	1	OFFLINE	t	v2.0.0	\N	2026-06-18 13:17:57.28713	26.9124	75.7873	Eve Multi	t	OFFLINE	Alfen BV	1
CHARGER_005	Ahmedabad Junction, India	5b670446-6afb-44ce-9337-df8acbdf6e43	t	60	MULTI-14e2054e	1	OFFLINE	t	v2.0.0	\N	2026-06-18 13:18:00.283114	23.0225	72.5714	Eve Multi	t	OFFLINE	Alfen BV	3
CHARGER_006	Kochi Marine Drive, India	347a776e-7198-4dd6-a699-91bc32fc24ea	t	60	MULTI-d8eeaaa9	1	OFFLINE	t	v2.0.0	\N	2026-06-18 13:18:03.289585	9.9312	76.2673	Eve Multi	t	OFFLINE	Alfen BV	1
CHARGER_007	Lucknow Hazratganj, India	5723e064-efa4-45e9-8209-45deee08f4c7	t	60	MULTI-7e3d5878	1	OFFLINE	t	v2.0.0	\N	2026-06-18 13:18:06.279749	26.8467	80.9462	Eve Multi	t	OFFLINE	Alfen BV	3
CP_001	Hyderabad Downtown, India	efa8022f-fb42-4892-9db8-55ec18ef644f	t	60	MULTI-672f1368	1	OFFLINE	t	v2.0.0	\N	2026-06-18 13:18:09.295536	17.385	78.4867	Eve Multi	t	OFFLINE	Alfen BV	3
C0012	Mumbai Central, India	1b8df5a5-37fc-4254-a80f-95a3d83dc77e	t	60	MULTI-4aae435b	1	OFFLINE	t	v2.0.0	\N	2026-06-18 13:18:12.285742	19.076	72.8777	Eve Multi	t	OFFLINE	Alfen BV	3
CHARGER_01	Chennai Port, India	7bebdbcb-55ea-4968-83ff-14cbd667fa2c	t	60	MULTI-28b19a25	1	OFFLINE	t	v2.0.0	\N	2026-06-18 13:18:15.283216	13.0827	80.2707	Eve Multi	t	OFFLINE	Alfen BV	1
CP_TEST_LOCATION	Pune Central, India	46491306-7204-4d53-b4dc-ce63f6e59340	t	60	MULTI-adc4350c	1	OFFLINE	t	v2.0.0	\N	2026-06-18 13:18:18.292435	18.5204	73.8567	Eve Multi	t	OFFLINE	Alfen BV	1
adasd	Delhi NCR, India	0ebdf0b5-33ec-4b03-851d-e663db0b3ac1	t	60	MULTI-7e516565	1	OFFLINE	t	v2.0.0	\N	2026-06-18 13:18:21.286525	28.6139	77.209	Eve Multi	t	OFFLINE	Alfen BV	1
\.


--
-- Data for Name: company; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.company (id, uuid, name, slug, display_name, status, plan_tier, parent_id, settings_json, email, phone, website, country, timezone, logo_url, suspension_reason, deleted, created_at, updated_at, created_by, address, description) FROM stdin;
2	d0b14722-236a-4b89-9a25-9912d9e7d84b	Tesla India	tesla-india	\N	ACTIVE	\N	\N	\N	contact@tesla.com	+91-9876543210	https://tesla.com	India	Asia/Kolkata	https://tesla.com/logo.png	\N	f	2026-05-15 15:32:11.600108+05:30	2026-05-15 15:32:11.600108+05:30	\N	Bangalore, India	Electric vehicle company
1	f75e982e-27ee-495f-b58f-f244a73e9ce4	System Company	system	\N	ACTIVE	\N	\N	\N	cantact@test.com	+91-9999999999	https://support.com	India	Asia/Kolkata	https://support.com/new-logo.png	\N	f	2026-05-14 12:03:52.699236+05:30	2026-05-15 17:04:27.72528+05:30	\N	Pune, India	Updated description
\.


--
-- Data for Name: customers; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.customers (id, address, city, company_id, country, email, first_name, last_name, password, phone_number, postal_code, registration_date, state, status) FROM stdin;
1	\N	\N	1	\N	john.doe@test.com	John	Doe	\N	\N	\N	2026-01-23 17:52:56.369264	\N	ACTIVE
2	\N	\N	1	\N	ajay.shekhawat@test.com	Ajay	Shekhawat	\N	\N	\N	2026-02-06 10:01:46.035328	\N	ACTIVE
3	Gandhi nagar	Ramtek	1	India	diksha.kimmatkar@test.com	Diksha	Kimmatkar	NF56GPsITbScjguEpf1j/8CqoJwLKAazwr/d01No2os=	0987654321	441106	2026-03-10 10:17:37.560668	Maharashtra	ACTIVE
4	shivsevak residency	Pune	1	India	abhishek.khobe@test.com	Abhishek	Khobe	+EY8akswWrXSMDqmjrrvophK16Fyz8a0qD8h9eVvN7I=	0987654321	441116	2026-03-10 17:19:15.779462	Maharashtra	ACTIVE
5	Andheri West	Mumbai	1	India	rohit.sharma@test.com	Rohit	Sharma	xrn1OqRSEUaObD0e33nitDla1blCkZYOKaPqj5Z9tDjAnSoW	9876543210	400053	2026-03-20 15:05:01.721813	Maharashtra	ACTIVE
6	Connaught Place	Delhi	1	India	priya.verma@test.com	Priya	Verma	XC2UyE+P9qKfWf8erJwYNn/cDfcv253IzNNqxuXIaLKJ81UJ	9123456789	110001	2026-03-20 15:05:17.251471	Delhi	ACTIVE
7	Banjara Hills	Hyderabad	1	India	arjun.reddy@test.com	Arjun	Reddy	/YKvO3ARm3ZaU+lG7JvYVl6xTVG/74CQK2TC365voBtj5E6A	9988776655	500034	2026-03-20 15:05:30.925967	Telangana	ACTIVE
8	Shivajinagar	Pune	1	India	sneha.patil@test.com	Sneha	Patil	0LCAENxF3gBqeW5dnH5jWBDdjZO/WpPaGpvCur85CB7Ymi7SFA==	9876123450	411005	2026-03-20 15:06:48.804712	Maharashtra	ACTIVE
9	Hazratganj	Lucknow	1	India	vikram.singh@test.com	Vikram	Singh	AFM0XgD8TRX2+pHU1pxsxVFfB17qWmPDq7utUugfKA4k2NWDIDU=	9765432109	226001	2026-03-20 15:06:58.739142	Uttar Pradesh	ACTIVE
10	Marine Drive	Kochi	1	India	meera.nair@test.com	Meera	Nair	fjMjMRkLu2NLgHGd45ZN9r8yRnt9JWHHUrKP3fJI2sswSb9K3A==	9654321098	682001	2026-03-20 15:07:14.120327	Kerala	ACTIVE
11	Indiranagar	Bangalore	1	India	ananya.iyer@test.com	Ananya	Iyer	0ITQL0JyZPOXo8LWlF+rltd9YC1YmJNKdd1RZVX3Lpal6Y3n	9812345670	560038	2026-03-20 15:20:11.638952	Karnataka	ACTIVE
12	Civil Lines	Jaipur	1	India	suresh.gupta@test.com	Suresh	Gupta	2SeNsrOWAyE9Vw2p6tCWifPNghY5O3j2lKVgAQpf/WRHPUTx	9823456781	302006	2026-03-20 15:20:23.366341	Rajasthan	ACTIVE
13	MG Road	Kochi	1	India	kavita.menon@test.com	Kavita	Menon	AxTcYRxwYe046eaw1b5/f6O3fsJAFxMZjPeLdtrhcz6HEsmD	9834567892	682016	2026-03-20 15:20:47.667341	Kerala	ACTIVE
14	Charminar	Hyderabad	1	India	ramesh.yadav@test.com	Ramesh	Yadav	3npxCHSBS6yJPzjoAT0g0GBRXwYv9JzxuHTcIyDx2F/64GU5	9845678903	500002	2026-03-20 15:20:57.155133	Telangana	ACTIVE
15	Sector 17	Chandigarh	1	India	neha.kapoor@test.com	Neha	Kapoor	DSgYIF+XYvzMazkOptQIIx+eDPGCrTip5AFmFt1pMkaC1a+c	9856789014	160017	2026-03-20 15:21:06.404696	Chandigarh	ACTIVE
16	Camp	Pune	1	India	amit.joshi@test.com	Amit	Joshi	ciciooEy1K38ClhP8rZwgCpOxdtWVies6g8Zo2j9mZFCJ4az	9867890125	411001	2026-03-20 15:21:20.704013	Maharashtra	ACTIVE
17	Sector 62	Noida	1	India	pooja.rana@test.com	Pooja	Rana	yHyHVoyDajeLuIuXewquHrW6+vXvln9csyJkOKdsHTDqwgZo	9878901236	201301	2026-03-20 15:21:36.450981	Uttar Pradesh	ACTIVE
18	Ashok Nagar	Bhopal	1	India	deepak.mishra@test.com	Deepak	Mishra	nI/nnIyZU6ZUQ397LFwssHSh7YpTUElHlxQF6qCPN1kY4d8G	9889012347	462001	2026-03-20 15:21:45.050972	Madhya Pradesh	ACTIVE
19	Salt Lake	Kolkata	1	India	shalini.das@test.com	Shalini	Das	lqtGq2gD+U9oIvGhoJ91CK2GSh2QtMcsPFXhXOMVV4UhixCr	9890123458	700091	2026-03-20 15:21:56.405066	West Bengal	ACTIVE
20	Navrangpura	Ahmedabad	1	India	rajesh.patel@test.com	Rajesh	Patel	9HDfl4acmTJ/o6fcDPl6Najcdo8HgySNzqr5eClYZm4dNLZ3	9901234569	380009	2026-03-20 15:22:06.789586	Gujarat	ACTIVE
21	pancard club, Baner, pune	Pune	2	India	padurang@email.com	Diksha Updtaed	Kimmatkar Updated	ATCp1XNy50e7iOtm3ObE5CM2hzriGn1xUx3pJgwMn2Y6i0Hk	0987654321	441106	2026-05-18 14:15:15.895036	Maharashtra	ACTIVE
22	Shivaji Nagar	Pune	2	India	suresh.patil@gmail.com	Suresh	Patil	7HZAKM674Ecma3Eby6KFppZoRDA9RTxo1/ZkCsi2y8PIJf9U	X/XWwvUshdMPLP8aukjnY+raq7Zxs9GbrcnTZru8a5ZsrOd9m8Q=	411005	2026-05-19 10:27:57.9336	Maharashtra	ACTIVE
\.


--
-- Data for Name: rfid_tag; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.rfid_tag (id_tag, company_id, expiry_date, status, valid_from, customer_id) FROM stdin;
\.


--
-- Data for Name: users; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.users (user_id, company_id, email, name, password, phone_number, role, user_status, provider, provider_id, profile_picture) FROM stdin;
83	1	diksha@cstech.ai	diksha	kV5KXZW3InZF27tX5/ECW4lUVy13YwEmbAlK6DSgLH9Wkz2b	45uFkH4pNoYmTFvJUQXxe4bEc7QVn89OJWdhMO70ra1+sc+dzA==	COMPANY_ADMIN	ACTIVE	LOCAL	\N	\N
84	1	admin@cstech.ai	admin	nH/nfI0WZMwfl/xfZv9N+i6duHUYp9+YepASePmMrXyCKmYH	UJ8S2riC9PHEx1Q2fz0GmEfL1KwcHQlE735Ge5KdKnUkpG6Gxg==	COMPANY_ADMIN	ACTIVE	LOCAL	\N	\N
85	1	test@cstech.ai	tester	5iHVLOzgNUWgkBYfuKVkRkpltJDbNPyuw0ICcL+dkgdD7Rjcg6E=	JKQAHMREC/Vgag5eaitvI815iggrwLyz50eH8aVEJYRVmOvGeg==	ENGINEER	ACTIVE	LOCAL	\N	\N
86	1	avinash@gmail.com	Avinash	4bYnuMXnNhb86I9SN6Z3so7VXT245RkGieY+w9qiS+q6/ffZBFeiSg==	Xecoho0QGduRTMe3uZFqEHy/bXKcGWJnfcUBguPHhAg4RS6u+2Ek4Q==	COMPANY_ADMIN	ACTIVE	LOCAL	\N	\N
87	2	billa@gmail.com	Billas Gunda	DHH6fbUVKbhSKZeOIRSMmrZz7kKvbtjMIi3lDot0GCtmDQ7D	xiQGT8wPXXyvzs0Ird/Q0HoZsdcYDacVYDMJbyOm5aEPheeR4xc=	COMPANY_ADMIN	ACTIVE	LOCAL	\N	\N
2	2	company.admin@gmail.com	Company Admin	A2EIRjLIcD8u1M+o+lrHYVOG6B7jyhpihhv6abxqiMxuNmHo	4VGcfH0dSIugLKVMBuMPmH+/qGQw+6iZYP1l72/+R1NGTQv0KKM=	COMPANY_ADMIN	ACTIVE	LOCAL	\N	\N
1	1	super.admin@cstech.ai	Super Admin	Co+4ynsbaDRaBeMXgyhaZmyvPfBHNzZRNh6JjA9nCBBbOORH	/85ROmoFcVYEFNIRXgz6WxzQnMeU3jnbpij3hS5/fON0FLYfQa4=	SUPER_ADMIN	ACTIVE	LOCAL	\N	\N
89	1	avinash.jadhav@cstech.ai	Avinash	TfAi0BDvXssI2H3nk4X/eBKDzddeAxtUpPEhVJ7u2XI8mXw7	/85ROmoFcVYEFNIRXgz6WxzQnMeU3jnbpij3hS5/fON0FLYfQa4=	SUPER_ADMIN	ACTIVE	LOCAL	\N	\N
\.


--
-- Name: company_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.company_id_seq', 9, true);


--
-- Name: customers_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.customers_id_seq', 22, true);


--
-- Name: sites_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.sites_id_seq', 3, true);


--
-- Name: users_user_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.users_user_id_seq', 88, false);


--
-- PostgreSQL database dump complete
--

\unrestrict WDU6MGZcXnWfz8UsfhQYrDVRPJwqpr4YMTG2zzCXwZPaaM3TpKy9gCOvtAbo32T

