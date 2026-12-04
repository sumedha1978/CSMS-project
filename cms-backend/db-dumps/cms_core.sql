--
-- PostgreSQL database dump
--

\restrict 1GT4U7AnQlpIdFKPcTZSYIqpLKpdnd8NgzqYilPonuT3nyc5danAwDk1S4A0a4m

-- Dumped from database version 16.14
-- Dumped by pg_dump version 16.14

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

ALTER TABLE ONLY public.sites DROP CONSTRAINT sites_company_id_fkey;
ALTER TABLE ONLY public.reservations DROP CONSTRAINT fk_reservation_site;
ALTER TABLE ONLY public.rfid_tag DROP CONSTRAINT fk20m39dbevl4lr9qoewdvqyc81;
ALTER TABLE ONLY public.refresh_tokens DROP CONSTRAINT fk1lih5y2npsf8u5o3vhdb9y0os;
ALTER TABLE ONLY public.company DROP CONSTRAINT company_parent_id_fkey;
DROP INDEX public.uniq_mv_tx_time;
DROP INDEX public.meter_value_timestamp_idx;
DROP INDEX public.idx_vehicles_segment;
DROP INDEX public.idx_vehicles_model;
DROP INDEX public.idx_vehicles_brand;
DROP INDEX public.idx_tariff_sch_site;
DROP INDEX public.idx_tariff_sch_company;
DROP INDEX public.idx_site_type;
DROP INDEX public.idx_site_status;
DROP INDEX public.idx_site_health_timestamp;
DROP INDEX public.idx_site_health_site;
DROP INDEX public.idx_site_health_company;
DROP INDEX public.idx_site_company;
DROP INDEX public.idx_site_code_company;
DROP INDEX public.idx_reservation_status;
DROP INDEX public.idx_reservation_ocpp_id;
DROP INDEX public.idx_reservation_id_tag;
DROP INDEX public.idx_reservation_expiry;
DROP INDEX public.idx_reservation_company;
DROP INDEX public.idx_reservation_charger_connector;
DROP INDEX public.idx_refresh_tokens_user_id;
DROP INDEX public.idx_refresh_tokens_token;
DROP INDEX public.idx_refresh_tokens_expiry_date;
DROP INDEX public.idx_ocpp_command_status;
DROP INDEX public.idx_ocpp_command_site;
DROP INDEX public.idx_ocpp_command_created_at;
DROP INDEX public.idx_ocpp_command_company;
DROP INDEX public.idx_ocpp_command_charger;
DROP INDEX public.idx_mv_voltage;
DROP INDEX public.idx_mv_tx_time_desc;
DROP INDEX public.idx_mv_main;
DROP INDEX public.idx_mv_latest;
DROP INDEX public.idx_meter_value_tenant_ts;
DROP INDEX public.idx_meter_value_site;
DROP INDEX public.idx_meter_value_company_site;
DROP INDEX public.idx_energy_kpi_daily_unique;
DROP INDEX public.idx_energy_kpi_daily_site_date;
DROP INDEX public.idx_energy_kpi_daily_company_date;
DROP INDEX public.idx_company_status;
DROP INDEX public.idx_company_slug;
DROP INDEX public.idx_charger_vendor;
DROP INDEX public.idx_charger_state;
DROP INDEX public.idx_charger_heartbeat;
DROP INDEX public.idx_charger_connection;
DROP INDEX public.idx_charger_company;
DROP INDEX public.flyway_schema_history_s_idx;
DROP INDEX _timescaledb_internal.idx_energy_kpi_hourly_raw_key;
DROP INDEX _timescaledb_internal._materialized_hypertable_3_site_id_bucket_start_raw_idx;
DROP INDEX _timescaledb_internal._materialized_hypertable_3_company_id_bucket_start_raw_idx;
DROP INDEX _timescaledb_internal._materialized_hypertable_3_charger_id_bucket_start_raw_idx;
DROP INDEX _timescaledb_internal._materialized_hypertable_3_bucket_start_raw_idx;
ALTER TABLE ONLY public.vehicles DROP CONSTRAINT vehicles_pkey;
ALTER TABLE ONLY public.users DROP CONSTRAINT users_pkey;
ALTER TABLE ONLY public.company DROP CONSTRAINT uq_company_uuid;
ALTER TABLE ONLY public.company DROP CONSTRAINT uq_company_slug;
ALTER TABLE ONLY public.customers DROP CONSTRAINT ukrfbvkrffamfql7cjmen8v976v;
ALTER TABLE ONLY public.charger DROP CONSTRAINT ukoh8unmukspxbtg1u110q3b1cw;
ALTER TABLE ONLY public.sites DROP CONSTRAINT uk_site_code_company;
ALTER TABLE ONLY public.reservations DROP CONSTRAINT uk_reservation_company_id_ocpp_id;
ALTER TABLE ONLY public.users DROP CONSTRAINT uk6dotkott2kjsp8vw4d0m25fb7;
ALTER TABLE ONLY public.rfid_tag DROP CONSTRAINT uk4nnban4hy5elmwvr0h8t85ee8;
ALTER TABLE ONLY public.tariff_schedule DROP CONSTRAINT tariff_schedule_pkey;
ALTER TABLE ONLY public.sites DROP CONSTRAINT sites_pkey;
ALTER TABLE ONLY public.site_health_snapshot DROP CONSTRAINT site_health_snapshot_pkey;
ALTER TABLE ONLY public.rfid_tag DROP CONSTRAINT rfid_tag_pkey;
ALTER TABLE ONLY public.reservations DROP CONSTRAINT reservations_pkey;
ALTER TABLE ONLY public.refresh_tokens DROP CONSTRAINT refresh_tokens_token_key;
ALTER TABLE ONLY public.refresh_tokens DROP CONSTRAINT refresh_tokens_pkey;
ALTER TABLE ONLY public.ocpp_command DROP CONSTRAINT ocpp_command_uid_key;
ALTER TABLE ONLY public.ocpp_command DROP CONSTRAINT ocpp_command_pkey;
ALTER TABLE ONLY public.meter_value DROP CONSTRAINT meter_value_pkey;
ALTER TABLE ONLY public.flyway_schema_history DROP CONSTRAINT flyway_schema_history_pk;
ALTER TABLE ONLY public.energy_kpi_daily DROP CONSTRAINT energy_kpi_daily_pkey;
ALTER TABLE ONLY public.customers DROP CONSTRAINT customers_pkey;
ALTER TABLE ONLY public.connector_status DROP CONSTRAINT connector_unique;
ALTER TABLE ONLY public.connector_status DROP CONSTRAINT connector_status_pkey;
ALTER TABLE ONLY public.company DROP CONSTRAINT company_uuid_key;
ALTER TABLE ONLY public.company DROP CONSTRAINT company_slug_key;
ALTER TABLE ONLY public.company DROP CONSTRAINT company_pkey;
ALTER TABLE ONLY public.charger DROP CONSTRAINT charger_pkey;
ALTER TABLE public.vehicles ALTER COLUMN id DROP DEFAULT;
ALTER TABLE public.tariff_schedule ALTER COLUMN id DROP DEFAULT;
ALTER TABLE public.sites ALTER COLUMN id DROP DEFAULT;
ALTER TABLE public.site_health_snapshot ALTER COLUMN id DROP DEFAULT;
ALTER TABLE public.reservations ALTER COLUMN id DROP DEFAULT;
ALTER TABLE public.refresh_tokens ALTER COLUMN id DROP DEFAULT;
ALTER TABLE public.ocpp_command ALTER COLUMN id DROP DEFAULT;
ALTER TABLE public.meter_value ALTER COLUMN id DROP DEFAULT;
ALTER TABLE public.energy_kpi_daily ALTER COLUMN id DROP DEFAULT;
ALTER TABLE public.company ALTER COLUMN id DROP DEFAULT;
DROP SEQUENCE public.vehicles_id_seq;
DROP TABLE public.vehicles;
DROP TABLE public.users;
DROP SEQUENCE public.tariff_schedule_id_seq;
DROP TABLE public.tariff_schedule;
DROP SEQUENCE public.sites_id_seq;
DROP TABLE public.sites;
DROP SEQUENCE public.site_health_snapshot_id_seq;
DROP TABLE public.site_health_snapshot;
DROP TABLE public.rfid_tag;
DROP SEQUENCE public.reservations_id_seq;
DROP TABLE public.reservations;
DROP SEQUENCE public.reservation_ocpp_id_seq;
DROP SEQUENCE public.refresh_tokens_id_seq;
DROP TABLE public.refresh_tokens;
DROP SEQUENCE public.ocpp_command_id_seq;
DROP TABLE public.ocpp_command;
DROP SEQUENCE public.meter_value_id_seq;
DROP TABLE public.flyway_schema_history;
DROP VIEW public.energy_kpi_hourly;
DROP VIEW public.energy_kpi_hourly_raw;
DROP SEQUENCE public.energy_kpi_daily_id_seq;
DROP TABLE public.energy_kpi_daily;
DROP TABLE public.customers;
DROP TABLE public.connector_status;
DROP SEQUENCE public.company_id_seq;
DROP TABLE public.company;
DROP TABLE public.charger;
DROP VIEW _timescaledb_internal._partial_view_3;
DROP TABLE _timescaledb_internal._materialized_hypertable_3;
DROP VIEW _timescaledb_internal._direct_view_3;
DROP TABLE public.meter_value;
DROP TABLE _timescaledb_internal._compressed_hypertable_2;
DROP EXTENSION pgcrypto;
DROP EXTENSION timescaledb;
--
-- Name: timescaledb; Type: EXTENSION; Schema: -; Owner: -
--

CREATE EXTENSION IF NOT EXISTS timescaledb WITH SCHEMA public;


--
-- Name: EXTENSION timescaledb; Type: COMMENT; Schema: -; Owner: -
--

COMMENT ON EXTENSION timescaledb IS 'Enables scalable inserts and complex queries for time-series data (Community Edition)';


--
-- Name: pgcrypto; Type: EXTENSION; Schema: -; Owner: -
--

CREATE EXTENSION IF NOT EXISTS pgcrypto WITH SCHEMA public;


--
-- Name: EXTENSION pgcrypto; Type: COMMENT; Schema: -; Owner: -
--

COMMENT ON EXTENSION pgcrypto IS 'cryptographic functions';


SET default_tablespace = '';

SET default_table_access_method = heap;

--
-- Name: _compressed_hypertable_2; Type: TABLE; Schema: _timescaledb_internal; Owner: -
--

CREATE TABLE _timescaledb_internal._compressed_hypertable_2 (
);


--
-- Name: meter_value; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.meter_value (
    id bigint NOT NULL,
    company_id bigint NOT NULL,
    transaction_id integer,
    connector_id integer NOT NULL,
    charger_id text NOT NULL,
    "timestamp" timestamp with time zone NOT NULL,
    energy_wh numeric(19,4),
    power_w numeric(19,4),
    payload jsonb,
    site_id bigint
);


--
-- Name: _direct_view_3; Type: VIEW; Schema: _timescaledb_internal; Owner: -
--

CREATE VIEW _timescaledb_internal._direct_view_3 AS
 SELECT public.time_bucket('00:30:00'::interval, "timestamp") AS bucket_start_raw,
    company_id,
    site_id,
    charger_id,
    (((max(energy_wh) - min(energy_wh)) / 1000.0))::double precision AS energy_consumed_kwh
   FROM public.meter_value mv
  WHERE (energy_wh IS NOT NULL)
  GROUP BY (public.time_bucket('00:30:00'::interval, "timestamp")), company_id, site_id, charger_id;


--
-- Name: _materialized_hypertable_3; Type: TABLE; Schema: _timescaledb_internal; Owner: -
--

CREATE TABLE _timescaledb_internal._materialized_hypertable_3 (
    bucket_start_raw timestamp with time zone NOT NULL,
    company_id bigint,
    site_id bigint,
    charger_id text,
    energy_consumed_kwh double precision
);


--
-- Name: _partial_view_3; Type: VIEW; Schema: _timescaledb_internal; Owner: -
--

CREATE VIEW _timescaledb_internal._partial_view_3 AS
 SELECT public.time_bucket('00:30:00'::interval, "timestamp") AS bucket_start_raw,
    company_id,
    site_id,
    charger_id,
    (((max(energy_wh) - min(energy_wh)) / 1000.0))::double precision AS energy_consumed_kwh
   FROM public.meter_value mv
  WHERE (energy_wh IS NOT NULL)
  GROUP BY (public.time_bucket('00:30:00'::interval, "timestamp")), company_id, site_id, charger_id;


--
-- Name: charger; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.charger (
    id character varying(100) NOT NULL,
    auth_token character varying(255) NOT NULL,
    boot_accepted boolean NOT NULL,
    capacity_kw double precision,
    charger_point_serial_number character varying(100),
    company_id bigint NOT NULL,
    connection_status character varying(255) NOT NULL,
    enabled boolean NOT NULL,
    firmware_version character varying(50),
    iccid character varying(50),
    last_heartbeat timestamp(6) without time zone,
    model character varying(100),
    registered boolean NOT NULL,
    site_id bigint,
    state character varying(255) NOT NULL,
    vendor character varying(100),
    CONSTRAINT charger_connection_status_check CHECK (((connection_status)::text = ANY ((ARRAY['ONLINE'::character varying, 'OFFLINE'::character varying])::text[]))),
    CONSTRAINT charger_state_check CHECK (((state)::text = ANY ((ARRAY['OFFLINE'::character varying, 'AVAILABLE'::character varying, 'CHARGING'::character varying, 'PARTIALLY_FAULTED'::character varying, 'FAULTED'::character varying, 'UNAVAILABLE'::character varying])::text[])))
);


--
-- Name: company; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.company (
    id bigint NOT NULL,
    uuid character varying(100) DEFAULT (gen_random_uuid())::text NOT NULL,
    name character varying(255) NOT NULL,
    slug character varying(100) NOT NULL,
    display_name character varying(255),
    status character varying(50) NOT NULL,
    plan_tier character varying(20),
    parent_id bigint,
    settings_json jsonb,
    email character varying(255),
    phone character varying(30),
    website character varying(255),
    country character varying(100),
    timezone character varying(100),
    logo_url character varying(1000),
    suspension_reason character varying(1000),
    deleted boolean DEFAULT false NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    created_by bigint,
    address character varying(500),
    description character varying(2000)
);


--
-- Name: company_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.company_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: company_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.company_id_seq OWNED BY public.company.id;


--
-- Name: connector_status; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.connector_status (
    id bigint NOT NULL,
    charger_id character varying(255) NOT NULL,
    company_id bigint NOT NULL,
    connector_id integer NOT NULL,
    connector_type character varying(255),
    error_code character varying(255) NOT NULL,
    last_status_update timestamp(6) without time zone,
    site_id bigint,
    status character varying(255) NOT NULL,
    vendor_error_code character varying(255),
    CONSTRAINT connector_status_connector_type_check CHECK (((connector_type)::text = ANY ((ARRAY['CCS1'::character varying, 'CCS2'::character varying, 'CHADEMO'::character varying, 'TYPE1'::character varying, 'TYPE2'::character varying, 'GBT_DC'::character varying, 'UNKNOWN'::character varying])::text[]))),
    CONSTRAINT connector_status_error_code_check CHECK (((error_code)::text = ANY ((ARRAY['FormationViolation'::character varying, 'PropertyConstraintViolation'::character varying, 'OccurrenceConstraintViolation'::character varying, 'SecurityError'::character varying, 'InternalError'::character varying, 'PaymentRequired'::character varying, 'NoError'::character varying, 'ConnectorLockFailure'::character varying, 'EVCommunicationError'::character varying, 'GroundFailure'::character varying, 'HighTemperature'::character varying, 'LocalListConflict'::character varying, 'OverCurrentFailure'::character varying, 'OverVoltage'::character varying, 'PowerMeterFailure'::character varying, 'PowerSwitchFailure'::character varying, 'ReaderFailure'::character varying, 'ResetFailure'::character varying, 'UnderVoltage'::character varying, 'WeakSignal'::character varying])::text[]))),
    CONSTRAINT connector_status_status_check CHECK (((status)::text = ANY ((ARRAY['Available'::character varying, 'Preparing'::character varying, 'Charging'::character varying, 'SuspendedEV'::character varying, 'SuspendedEVSE'::character varying, 'Finishing'::character varying, 'Reserved'::character varying, 'Unavailable'::character varying, 'Faulted'::character varying])::text[])))
);


--
-- Name: connector_status_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

ALTER TABLE public.connector_status ALTER COLUMN id ADD GENERATED BY DEFAULT AS IDENTITY (
    SEQUENCE NAME public.connector_status_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- Name: customers; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.customers (
    id bigint NOT NULL,
    address character varying(255),
    city character varying(100),
    company_id bigint,
    country character varying(100),
    email character varying(100) NOT NULL,
    first_name character varying(50) NOT NULL,
    last_name character varying(50) NOT NULL,
    password character varying(255),
    phone_number character varying(255),
    postal_code character varying(255),
    registration_date timestamp(6) without time zone,
    state character varying(100),
    status character varying(255),
    CONSTRAINT customers_status_check CHECK (((status)::text = ANY ((ARRAY['ACTIVE'::character varying, 'INACTIVE'::character varying, 'SUSPENDED'::character varying])::text[])))
);


--
-- Name: customers_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

ALTER TABLE public.customers ALTER COLUMN id ADD GENERATED BY DEFAULT AS IDENTITY (
    SEQUENCE NAME public.customers_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- Name: energy_kpi_daily; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.energy_kpi_daily (
    id bigint NOT NULL,
    kpi_date date NOT NULL,
    company_id bigint NOT NULL,
    site_id bigint,
    charger_id character varying(255) NOT NULL,
    energy_consumed_kwh double precision DEFAULT 0.0
);


--
-- Name: energy_kpi_daily_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.energy_kpi_daily_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: energy_kpi_daily_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.energy_kpi_daily_id_seq OWNED BY public.energy_kpi_daily.id;


--
-- Name: energy_kpi_hourly_raw; Type: VIEW; Schema: public; Owner: -
--

CREATE VIEW public.energy_kpi_hourly_raw AS
 SELECT _materialized_hypertable_3.bucket_start_raw,
    _materialized_hypertable_3.company_id,
    _materialized_hypertable_3.site_id,
    _materialized_hypertable_3.charger_id,
    _materialized_hypertable_3.energy_consumed_kwh
   FROM _timescaledb_internal._materialized_hypertable_3
  WHERE (_materialized_hypertable_3.bucket_start_raw < COALESCE(_timescaledb_functions.to_timestamp(_timescaledb_functions.cagg_watermark(3)), '-infinity'::timestamp with time zone))
UNION ALL
 SELECT public.time_bucket('00:30:00'::interval, mv."timestamp") AS bucket_start_raw,
    mv.company_id,
    mv.site_id,
    mv.charger_id,
    (((max(mv.energy_wh) - min(mv.energy_wh)) / 1000.0))::double precision AS energy_consumed_kwh
   FROM public.meter_value mv
  WHERE ((mv.energy_wh IS NOT NULL) AND (mv."timestamp" >= COALESCE(_timescaledb_functions.to_timestamp(_timescaledb_functions.cagg_watermark(3)), '-infinity'::timestamp with time zone)))
  GROUP BY (public.time_bucket('00:30:00'::interval, mv."timestamp")), mv.company_id, mv.site_id, mv.charger_id;


--
-- Name: energy_kpi_hourly; Type: VIEW; Schema: public; Owner: -
--

CREATE VIEW public.energy_kpi_hourly AS
 SELECT row_number() OVER (ORDER BY bucket_start_raw, company_id, site_id, charger_id) AS id,
    bucket_start_raw AS bucket_timestamp,
    ((bucket_start_raw AT TIME ZONE 'UTC'::text))::date AS kpi_date,
    company_id,
    site_id,
    charger_id,
    energy_consumed_kwh
   FROM public.energy_kpi_hourly_raw;


--
-- Name: flyway_schema_history; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.flyway_schema_history (
    installed_rank integer NOT NULL,
    version character varying(50),
    description character varying(200) NOT NULL,
    type character varying(20) NOT NULL,
    script character varying(1000) NOT NULL,
    checksum integer,
    installed_by character varying(100) NOT NULL,
    installed_on timestamp without time zone DEFAULT now() NOT NULL,
    execution_time integer NOT NULL,
    success boolean NOT NULL
);


--
-- Name: meter_value_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.meter_value_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: meter_value_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.meter_value_id_seq OWNED BY public.meter_value.id;


--
-- Name: ocpp_command; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.ocpp_command (
    id bigint NOT NULL,
    company_id bigint,
    site_id bigint,
    uid character varying(255) NOT NULL,
    charger_id character varying(100) NOT NULL,
    connector_id integer,
    command_type character varying(100) NOT NULL,
    requested_by bigint,
    request_payload text,
    response_payload text,
    status character varying(50) NOT NULL,
    error_message text,
    created_at timestamp without time zone NOT NULL,
    sent_at timestamp without time zone,
    completed_at timestamp without time zone
);


--
-- Name: ocpp_command_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.ocpp_command_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: ocpp_command_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.ocpp_command_id_seq OWNED BY public.ocpp_command.id;


--
-- Name: refresh_tokens; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.refresh_tokens (
    id bigint NOT NULL,
    token character varying(255) NOT NULL,
    user_id bigint NOT NULL,
    expiry_date timestamp without time zone NOT NULL,
    revoked boolean DEFAULT false,
    token_type character varying(255) DEFAULT 'BEARER'::character varying,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP
);


--
-- Name: TABLE refresh_tokens; Type: COMMENT; Schema: public; Owner: -
--

COMMENT ON TABLE public.refresh_tokens IS 'Store refresh tokens for JWT refresh mechanism';


--
-- Name: refresh_tokens_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.refresh_tokens_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: refresh_tokens_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.refresh_tokens_id_seq OWNED BY public.refresh_tokens.id;


--
-- Name: reservation_ocpp_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.reservation_ocpp_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: reservations; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.reservations (
    id bigint NOT NULL,
    company_id bigint NOT NULL,
    site_id bigint,
    charger_id character varying(100) NOT NULL,
    connector_id integer NOT NULL,
    id_tag character varying(100) NOT NULL,
    reservation_id integer NOT NULL,
    transaction_id integer,
    expiry_date timestamp without time zone NOT NULL,
    status character varying(50) NOT NULL,
    created_at timestamp without time zone NOT NULL,
    updated_at timestamp without time zone,
    completed_at timestamp without time zone,
    cancelled_at timestamp without time zone,
    cancelled_reason text
);


--
-- Name: reservations_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.reservations_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: reservations_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.reservations_id_seq OWNED BY public.reservations.id;


--
-- Name: rfid_tag; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.rfid_tag (
    id_tag character varying(255) NOT NULL,
    company_id bigint NOT NULL,
    expiry_date timestamp(6) without time zone,
    status character varying(255),
    valid_from timestamp(6) without time zone,
    customer_id bigint NOT NULL,
    CONSTRAINT rfid_tag_status_check CHECK (((status)::text = ANY ((ARRAY['ACTIVE'::character varying, 'INACTIVE'::character varying, 'SUSPENDED'::character varying])::text[])))
);


--
-- Name: site_health_snapshot; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.site_health_snapshot (
    id bigint NOT NULL,
    company_id bigint NOT NULL,
    site_id bigint NOT NULL,
    health_score double precision NOT NULL,
    uptime_percentage double precision,
    occupancy_percentage double precision,
    available_chargers bigint,
    occupied_chargers bigint,
    faulted_chargers bigint,
    offline_chargers bigint,
    snapshot_time timestamp without time zone NOT NULL
);


--
-- Name: site_health_snapshot_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.site_health_snapshot_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: site_health_snapshot_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.site_health_snapshot_id_seq OWNED BY public.site_health_snapshot.id;


--
-- Name: sites; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.sites (
    id bigint NOT NULL,
    company_id bigint NOT NULL,
    site_name character varying(100) NOT NULL,
    site_code character varying(50) NOT NULL,
    site_type character varying(30) NOT NULL,
    operator_type character varying(20) NOT NULL,
    status character varying(20) DEFAULT 'ACTIVE'::character varying NOT NULL,
    description character varying(500),
    primary_contact_name character varying(255) NOT NULL,
    email_address character varying(255) NOT NULL,
    phone_number character varying(20) NOT NULL,
    alternative_contact character varying(20),
    address_line character varying(255) NOT NULL,
    city character varying(255) NOT NULL,
    state character varying(255) NOT NULL,
    country character varying(255) NOT NULL,
    postal_code character varying(255) NOT NULL,
    latitude double precision,
    longitude double precision,
    timezone character varying(50) NOT NULL,
    currency character varying(3) NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone,
    is_deleted boolean DEFAULT false NOT NULL,
    deleted_at timestamp with time zone,
    max_site_power_kw double precision
);


--
-- Name: sites_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.sites_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: sites_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.sites_id_seq OWNED BY public.sites.id;


--
-- Name: tariff_schedule; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.tariff_schedule (
    id bigint NOT NULL,
    company_id bigint NOT NULL,
    site_id bigint NOT NULL,
    schedule_name character varying(255),
    start_time time without time zone NOT NULL,
    end_time time without time zone NOT NULL,
    rate_per_kwh numeric(12,4),
    max_charging_power_kw numeric(10,2),
    priority integer,
    enabled boolean DEFAULT true,
    created_at timestamp without time zone DEFAULT now() NOT NULL,
    updated_at timestamp without time zone DEFAULT now() NOT NULL
);


--
-- Name: tariff_schedule_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.tariff_schedule_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: tariff_schedule_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.tariff_schedule_id_seq OWNED BY public.tariff_schedule.id;


--
-- Name: users; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.users (
    user_id bigint NOT NULL,
    company_id bigint,
    email character varying(255) NOT NULL,
    name character varying(50) NOT NULL,
    password character varying(512) NOT NULL,
    phone_number character varying(512) NOT NULL,
    profile_picture character varying(255),
    provider character varying(255),
    provider_id character varying(255),
    role character varying(255) NOT NULL,
    user_status character varying(255),
    CONSTRAINT users_role_check CHECK (((role)::text = ANY ((ARRAY['SUPER_ADMIN'::character varying, 'COMPANY_ADMIN'::character varying, 'MANAGER'::character varying, 'ENGINEER'::character varying, 'SUPPORT'::character varying, 'CUSTOMER'::character varying])::text[]))),
    CONSTRAINT users_user_status_check CHECK (((user_status)::text = ANY ((ARRAY['ACTIVE'::character varying, 'INACTIVE'::character varying])::text[])))
);


--
-- Name: users_user_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

ALTER TABLE public.users ALTER COLUMN user_id ADD GENERATED BY DEFAULT AS IDENTITY (
    SEQUENCE NAME public.users_user_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- Name: vehicles; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.vehicles (
    id bigint NOT NULL,
    market character varying(100),
    vehicle_type character varying(100),
    brand character varying(100) NOT NULL,
    model character varying(255) NOT NULL,
    segment character varying(100),
    ac_connector character varying(100),
    dc_connector character varying(100),
    native_voltage_range character varying(100),
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP
);


--
-- Name: vehicles_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.vehicles_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: vehicles_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.vehicles_id_seq OWNED BY public.vehicles.id;


--
-- Name: company id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.company ALTER COLUMN id SET DEFAULT nextval('public.company_id_seq'::regclass);


--
-- Name: energy_kpi_daily id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.energy_kpi_daily ALTER COLUMN id SET DEFAULT nextval('public.energy_kpi_daily_id_seq'::regclass);


--
-- Name: meter_value id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.meter_value ALTER COLUMN id SET DEFAULT nextval('public.meter_value_id_seq'::regclass);


--
-- Name: ocpp_command id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.ocpp_command ALTER COLUMN id SET DEFAULT nextval('public.ocpp_command_id_seq'::regclass);


--
-- Name: refresh_tokens id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.refresh_tokens ALTER COLUMN id SET DEFAULT nextval('public.refresh_tokens_id_seq'::regclass);


--
-- Name: reservations id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.reservations ALTER COLUMN id SET DEFAULT nextval('public.reservations_id_seq'::regclass);


--
-- Name: site_health_snapshot id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.site_health_snapshot ALTER COLUMN id SET DEFAULT nextval('public.site_health_snapshot_id_seq'::regclass);


--
-- Name: sites id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.sites ALTER COLUMN id SET DEFAULT nextval('public.sites_id_seq'::regclass);


--
-- Name: tariff_schedule id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.tariff_schedule ALTER COLUMN id SET DEFAULT nextval('public.tariff_schedule_id_seq'::regclass);


--
-- Name: vehicles id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.vehicles ALTER COLUMN id SET DEFAULT nextval('public.vehicles_id_seq'::regclass);


--
-- Data for Name: hypertable; Type: TABLE DATA; Schema: _timescaledb_catalog; Owner: -
--

COPY _timescaledb_catalog.hypertable (id, schema_name, table_name, associated_schema_name, associated_table_prefix, num_dimensions, chunk_sizing_func_schema, chunk_sizing_func_name, chunk_target_size, compression_state, compressed_hypertable_id, status) FROM stdin;
2	_timescaledb_internal	_compressed_hypertable_2	_timescaledb_internal	_hyper_2	0	_timescaledb_functions	calculate_chunk_interval	0	2	\N	0
1	public	meter_value	_timescaledb_internal	_hyper_1	1	_timescaledb_functions	calculate_chunk_interval	0	1	2	0
3	_timescaledb_internal	_materialized_hypertable_3	_timescaledb_internal	_hyper_3	1	_timescaledb_functions	calculate_chunk_interval	0	0	\N	0
\.


--
-- Data for Name: bgw_job; Type: TABLE DATA; Schema: _timescaledb_catalog; Owner: -
--

COPY _timescaledb_catalog.bgw_job (id, application_name, schedule_interval, max_runtime, max_retries, retry_period, proc_schema, proc_name, owner, scheduled, fixed_schedule, initial_start, hypertable_id, config, check_schema, check_name, timezone) FROM stdin;
1000	Columnstore Policy [1000]	12:00:00	00:00:00	-1	01:00:00	_timescaledb_functions	policy_compression	postgres	t	f	\N	1	{"hypertable_id": 1, "compress_after": "7 days"}	_timescaledb_functions	policy_compression_check	\N
1001	Retention Policy [1001]	1 day	00:05:00	-1	00:05:00	_timescaledb_functions	policy_retention	postgres	t	f	\N	1	{"drop_after": "3 mons", "hypertable_id": 1}	_timescaledb_functions	policy_retention_check	\N
1002	Refresh Continuous Aggregate Policy [1002]	00:15:00	00:00:00	-1	00:15:00	_timescaledb_functions	policy_refresh_continuous_aggregate	postgres	t	f	\N	3	{"end_offset": "00:00:00", "start_offset": "3 days", "mat_hypertable_id": 3}	_timescaledb_functions	policy_refresh_continuous_aggregate_check	\N
\.


--
-- Data for Name: chunk; Type: TABLE DATA; Schema: _timescaledb_catalog; Owner: -
--

COPY _timescaledb_catalog.chunk (id, hypertable_id, schema_name, table_name, compressed_chunk_id, status, osm_chunk, creation_time) FROM stdin;
\.


--
-- Data for Name: chunk_column_stats; Type: TABLE DATA; Schema: _timescaledb_catalog; Owner: -
--

COPY _timescaledb_catalog.chunk_column_stats (id, hypertable_id, chunk_id, column_name, range_start, range_end, valid) FROM stdin;
\.


--
-- Data for Name: dimension; Type: TABLE DATA; Schema: _timescaledb_catalog; Owner: -
--

COPY _timescaledb_catalog.dimension (id, hypertable_id, column_name, column_type, aligned, num_slices, partitioning_func_schema, partitioning_func, interval_length, compress_interval_length, integer_now_func_schema, integer_now_func) FROM stdin;
1	1	timestamp	timestamp with time zone	t	\N	\N	\N	86400000000	\N	\N	\N
2	3	bucket_start_raw	timestamp with time zone	t	\N	\N	\N	864000000000	\N	\N	\N
\.


--
-- Data for Name: dimension_slice; Type: TABLE DATA; Schema: _timescaledb_catalog; Owner: -
--

COPY _timescaledb_catalog.dimension_slice (id, dimension_id, range_start, range_end) FROM stdin;
\.


--
-- Data for Name: chunk_constraint; Type: TABLE DATA; Schema: _timescaledb_catalog; Owner: -
--

COPY _timescaledb_catalog.chunk_constraint (chunk_id, dimension_slice_id, constraint_name, hypertable_constraint_name) FROM stdin;
\.


--
-- Data for Name: compression_chunk_size; Type: TABLE DATA; Schema: _timescaledb_catalog; Owner: -
--

COPY _timescaledb_catalog.compression_chunk_size (chunk_id, compressed_chunk_id, uncompressed_heap_size, uncompressed_toast_size, uncompressed_index_size, compressed_heap_size, compressed_toast_size, compressed_index_size, numrows_pre_compression, numrows_post_compression, numrows_frozen_immediately) FROM stdin;
\.


--
-- Data for Name: compression_settings; Type: TABLE DATA; Schema: _timescaledb_catalog; Owner: -
--

COPY _timescaledb_catalog.compression_settings (relid, compress_relid, segmentby, orderby, orderby_desc, orderby_nullsfirst, index) FROM stdin;
public.meter_value	\N	{company_id,charger_id,connector_id}	{timestamp}	{t}	{t}	[{"type": "minmax", "column": "timestamp", "source": "orderby"}]
\.


--
-- Data for Name: continuous_agg; Type: TABLE DATA; Schema: _timescaledb_catalog; Owner: -
--

COPY _timescaledb_catalog.continuous_agg (mat_hypertable_id, raw_hypertable_id, parent_mat_hypertable_id, user_view_schema, user_view_name, partial_view_schema, partial_view_name, direct_view_schema, direct_view_name, materialized_only) FROM stdin;
3	1	\N	public	energy_kpi_hourly_raw	_timescaledb_internal	_partial_view_3	_timescaledb_internal	_direct_view_3	f
\.


--
-- Data for Name: continuous_aggs_bucket_function; Type: TABLE DATA; Schema: _timescaledb_catalog; Owner: -
--

COPY _timescaledb_catalog.continuous_aggs_bucket_function (mat_hypertable_id, bucket_func, bucket_width, bucket_origin, bucket_offset, bucket_timezone, bucket_fixed_width) FROM stdin;
3	public.time_bucket(interval,timestamp with time zone)	00:30:00	\N	\N	\N	t
\.


--
-- Data for Name: continuous_aggs_hypertable_invalidation_log; Type: TABLE DATA; Schema: _timescaledb_catalog; Owner: -
--

COPY _timescaledb_catalog.continuous_aggs_hypertable_invalidation_log (hypertable_id, lowest_modified_value, greatest_modified_value) FROM stdin;
\.


--
-- Data for Name: continuous_aggs_invalidation_threshold; Type: TABLE DATA; Schema: _timescaledb_catalog; Owner: -
--

COPY _timescaledb_catalog.continuous_aggs_invalidation_threshold (hypertable_id, watermark) FROM stdin;
1	1783578600000000
\.


--
-- Data for Name: continuous_aggs_jobs_refresh_ranges; Type: TABLE DATA; Schema: _timescaledb_catalog; Owner: -
--

COPY _timescaledb_catalog.continuous_aggs_jobs_refresh_ranges (materialization_id, start_range, end_range, pid, job_id, created_at) FROM stdin;
\.


--
-- Data for Name: continuous_aggs_materialization_invalidation_log; Type: TABLE DATA; Schema: _timescaledb_catalog; Owner: -
--

COPY _timescaledb_catalog.continuous_aggs_materialization_invalidation_log (materialization_id, lowest_modified_value, greatest_modified_value) FROM stdin;
3	-9223372036854775808	1782219599999999
3	1783578600000000	9223372036854775807
\.


--
-- Data for Name: continuous_aggs_materialization_ranges; Type: TABLE DATA; Schema: _timescaledb_catalog; Owner: -
--

COPY _timescaledb_catalog.continuous_aggs_materialization_ranges (materialization_id, lowest_modified_value, greatest_modified_value) FROM stdin;
\.


--
-- Data for Name: continuous_aggs_watermark; Type: TABLE DATA; Schema: _timescaledb_catalog; Owner: -
--

COPY _timescaledb_catalog.continuous_aggs_watermark (mat_hypertable_id, watermark) FROM stdin;
3	-210866803200000000
\.


--
-- Data for Name: metadata; Type: TABLE DATA; Schema: _timescaledb_catalog; Owner: -
--

COPY _timescaledb_catalog.metadata (key, value, include_in_telemetry) FROM stdin;
install_timestamp	2026-06-26 12:51:26.890437+00	t
timescaledb_version	2.27.1	f
exported_uuid	7ac4900f-1815-482e-aa27-3435a72dc572	t
\.


--
-- Data for Name: tablespace; Type: TABLE DATA; Schema: _timescaledb_catalog; Owner: -
--

COPY _timescaledb_catalog.tablespace (id, hypertable_id, tablespace_name) FROM stdin;
\.


--
-- Data for Name: _compressed_hypertable_2; Type: TABLE DATA; Schema: _timescaledb_internal; Owner: -
--

COPY _timescaledb_internal._compressed_hypertable_2  FROM stdin;
\.


--
-- Data for Name: _materialized_hypertable_3; Type: TABLE DATA; Schema: _timescaledb_internal; Owner: -
--

COPY _timescaledb_internal._materialized_hypertable_3 (bucket_start_raw, company_id, site_id, charger_id, energy_consumed_kwh) FROM stdin;
\.


--
-- Data for Name: charger; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.charger (id, auth_token, boot_accepted, capacity_kw, charger_point_serial_number, company_id, connection_status, enabled, firmware_version, iccid, last_heartbeat, model, registered, site_id, state, vendor) FROM stdin;
CHARGER_008	25f4b62e-2d12-4579-b6fa-feeede9506c3	f	60	ALF-NEW-1001	2	OFFLINE	t	v2.1.0	8901234567890123456F	2026-05-25 16:41:22.559998	Eve Single Pro-line	t	2	OFFLINE	Alfen BV
CHARGER_009	e0020f3b-bdcc-457a-b3f8-cea25d6af338	f	150	\N	2	OFFLINE	t	\N	\N	\N	Delta Ultra Fast Charger	t	2	OFFLINE	Delta Electronics
CH-SITE-A-001	5644d3e4-3f74-4907-964e-557b6c8f954f	f	50	\N	2	OFFLINE	t	\N	\N	\N	DC Fast	t	2	OFFLINE	Delta
CH-SITE-B-001	23b0f91b-ce61-4f57-b5b9-88f443b7c8d1	f	50	\N	1	OFFLINE	t	\N	\N	\N	DC Fast	t	1	OFFLINE	Delta
adasd	0ebdf0b5-33ec-4b03-851d-e663db0b3ac1	f	60	MULTI-7e516565	1	OFFLINE	t	v2.0.0	\N	2026-07-07 10:51:27.195705	Eve Multi	t	1	OFFLINE	Alfen BV
CHARGER_003	2365f48c-cfa2-493f-a4ad-4f104267a922	f	60	MULTI-b0a1e37c	1	OFFLINE	t	v2.0.0	\N	2026-07-07 10:51:28.573775	Eve Multi	t	3	OFFLINE	Alfen BV
CHARGER_004	6052f820-a5e0-492a-8b40-9443873df35b	f	60	MULTI-0566c5bb	1	OFFLINE	t	v2.0.0	\N	2026-07-07 10:51:31.571659	Eve Multi	t	1	OFFLINE	Alfen BV
CHARGER_005	5b670446-6afb-44ce-9337-df8acbdf6e43	f	60	MULTI-14e2054e	1	OFFLINE	t	v2.0.0	\N	2026-07-07 10:51:34.570085	Eve Multi	t	3	OFFLINE	Alfen BV
CHARGER_006	347a776e-7198-4dd6-a699-91bc32fc24ea	f	60	MULTI-d8eeaaa9	1	OFFLINE	t	v2.0.0	\N	2026-07-07 10:51:37.56578	Eve Multi	t	1	OFFLINE	Alfen BV
CHARGER_007	5723e064-efa4-45e9-8209-45deee08f4c7	f	60	MULTI-7e3d5878	1	OFFLINE	t	v2.0.0	\N	2026-07-07 10:51:40.568953	Eve Multi	t	3	OFFLINE	Alfen BV
CP_001	efa8022f-fb42-4892-9db8-55ec18ef644f	f	60	MULTI-672f1368	1	OFFLINE	t	v2.0.0	\N	2026-07-07 10:51:43.569041	Eve Multi	t	3	OFFLINE	Alfen BV
C0012	1b8df5a5-37fc-4254-a80f-95a3d83dc77e	f	60	MULTI-4aae435b	1	OFFLINE	t	v2.0.0	\N	2026-07-07 10:51:46.590157	Eve Multi	t	3	OFFLINE	Alfen BV
CHARGER_01	7bebdbcb-55ea-4968-83ff-14cbd667fa2c	f	60	MULTI-28b19a25	1	OFFLINE	t	v2.0.0	\N	2026-07-07 10:51:49.593207	Eve Multi	t	1	OFFLINE	Alfen BV
CP_TEST_LOCATION	46491306-7204-4d53-b4dc-ce63f6e59340	f	60	MULTI-adc4350c	1	OFFLINE	t	v2.0.0	\N	2026-07-07 10:51:52.586358	Eve Multi	t	1	OFFLINE	Alfen BV
\.


--
-- Data for Name: company; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.company (id, uuid, name, slug, display_name, status, plan_tier, parent_id, settings_json, email, phone, website, country, timezone, logo_url, suspension_reason, deleted, created_at, updated_at, created_by, address, description) FROM stdin;
2	d0b14722-236a-4b89-9a25-9912d9e7d84b	Tesla India	tesla-india	\N	ACTIVE	\N	\N	\N	contact@tesla.com	+91-9876543210	https://tesla.com	India	Asia/Kolkata	https://tesla.com/logo.png	\N	f	2026-05-15 10:02:11.600108+00	2026-05-15 10:02:11.600108+00	\N	Bangalore, India	Electric vehicle company
1	f75e982e-27ee-495f-b58f-f244a73e9ce4	System Company	system	\N	ACTIVE	\N	\N	\N	cantact@test.com	+91-9999999999	https://support.com	India	Asia/Kolkata	https://support.com/new-logo.png	\N	f	2026-05-14 06:33:52.699236+00	2026-05-15 11:34:27.72528+00	\N	Pune, India	Updated description
\.


--
-- Data for Name: connector_status; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.connector_status (id, charger_id, company_id, connector_id, connector_type, error_code, last_status_update, site_id, status, vendor_error_code) FROM stdin;
13	CHARGER_005	1	1	CCS1	NoError	2026-07-07 10:56:38.486775	3	Unavailable	\N
15	CHARGER_006	1	1	CCS1	NoError	2026-07-07 10:56:41.486367	1	Unavailable	\N
16	CHARGER_006	1	2	CCS2	NoError	2026-07-07 10:56:41.486997	1	Unavailable	\N
17	CHARGER_007	1	1	CCS1	NoError	2026-07-07 10:56:44.384733	3	Unavailable	\N
18	CHARGER_007	1	2	CCS2	NoError	2026-07-07 10:56:44.384733	3	Unavailable	\N
1	CHARGER_008	2	1	CCS1	NoError	2026-07-01 09:46:51.976176	2	Unavailable	\N
2	CHARGER_008	2	2	CCS2	NoError	2026-07-01 09:46:51.976245	2	Unavailable	\N
3	CHARGER_009	2	1	CCS1	NoError	2026-07-01 09:46:51.984407	2	Unavailable	\N
4	CHARGER_009	2	2	CCS2	NoError	2026-07-01 09:46:51.984696	2	Unavailable	\N
5	CH-SITE-A-001	2	1	CCS1	NoError	2026-07-01 09:46:51.99198	2	Unavailable	\N
6	CH-SITE-A-001	2	2	CCS2	NoError	2026-07-01 09:46:51.991996	2	Unavailable	\N
7	CH-SITE-B-001	1	1	CCS1	NoError	2026-07-01 09:46:51.996	1	Unavailable	\N
8	CH-SITE-B-001	1	2	CCS2	NoError	2026-07-01 09:46:51.996019	1	Unavailable	\N
20	CP_001	1	2	CCS2	NoError	2026-07-07 10:56:47.320222	3	Unavailable	\N
19	CP_001	1	1	CCS1	NoError	2026-07-07 10:56:47.32078	3	Unavailable	\N
21	C0012	1	1	CCS1	NoError	2026-07-07 10:56:50.47004	3	Unavailable	\N
22	C0012	1	2	CCS2	NoError	2026-07-07 10:56:50.470578	3	Unavailable	\N
23	CHARGER_01	1	1	CCS1	NoError	2026-07-07 10:56:53.606052	1	Unavailable	\N
24	CHARGER_01	1	2	CCS2	NoError	2026-07-07 10:56:53.606052	1	Unavailable	\N
25	CP_TEST_LOCATION	1	1	CCS1	NoError	2026-07-07 10:56:56.537718	1	Unavailable	\N
26	CP_TEST_LOCATION	1	2	CCS2	NoError	2026-07-07 10:56:56.537718	1	Unavailable	\N
27	adasd	1	1	CCS1	NoError	2026-07-07 10:56:31.513566	1	Unavailable	\N
28	adasd	1	2	CCS2	NoError	2026-07-07 10:56:31.513566	1	Unavailable	\N
9	CHARGER_003	1	1	CCS1	NoError	2026-07-07 10:56:32.556827	3	Unavailable	\N
10	CHARGER_003	1	2	CCS2	NoError	2026-07-07 10:56:32.556827	3	Unavailable	\N
11	CHARGER_004	1	1	CCS1	NoError	2026-07-07 10:56:35.569632	1	Unavailable	\N
12	CHARGER_004	1	2	CCS2	NoError	2026-07-07 10:56:35.571173	1	Unavailable	\N
14	CHARGER_005	1	2	CCS2	NoError	2026-07-07 10:56:38.486775	3	Unavailable	\N
\.


--
-- Data for Name: customers; Type: TABLE DATA; Schema: public; Owner: -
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
-- Data for Name: energy_kpi_daily; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.energy_kpi_daily (id, kpi_date, company_id, site_id, charger_id, energy_consumed_kwh) FROM stdin;
\.


--
-- Data for Name: flyway_schema_history; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.flyway_schema_history (installed_rank, version, description, type, script, checksum, installed_by, installed_on, execution_time, success) FROM stdin;
1	1	timescale init	SQL	V1__timescale_init.sql	-2017917330	postgres	2026-06-26 12:52:03.551932	337	t
2	2	multi tenant init	SQL	V2__multi_tenant_init.sql	1126144068	postgres	2026-06-26 12:52:04.187447	320	t
3	3	add meter value unique constraint	SQL	V3__add_meter_value_unique_constraint.sql	-1167341708	postgres	2026-06-26 12:52:04.596295	35	t
4	4	add company id to missing tables	SQL	V4__add_company_id_to_missing_tables.sql	-290886257	postgres	2026-06-26 12:52:04.693455	62	t
5	5	sync users identity sequence	SQL	V5__sync_users_identity_sequence.sql	-824767298	postgres	2026-06-26 12:52:04.833741	22	t
6	6	add oauth and refresh tokens	SQL	V6__add_oauth_and_refresh_tokens.sql	880948231	postgres	2026-06-26 12:52:04.897656	125	t
7	7	add site layer	SQL	V7__add_site_layer.sql	-1425017567	postgres	2026-06-26 12:52:05.074229	245	t
8	8	energy kpi timescale	SQL	V8__energy_kpi_timescale.sql	-699876418	postgres	2026-06-26 12:52:05.36348	85	t
9	9	fix energy kpi site unique constraint	SQL	V9__fix_energy_kpi_site_unique_constraint.sql	1613679870	postgres	2026-06-26 12:52:05.469933	9	t
10	10	repair multi tenant schema	SQL	V10__repair_multi_tenant_schema.sql	-1519645792	postgres	2026-06-26 12:52:05.498764	256	t
11	11	fix energy kpi date type	SQL	V11__fix_energy_kpi_date_type.sql	1699480481	postgres	2026-06-26 12:52:05.810695	49	t
12	12	fix energy kpi value type	SQL	V12__fix_energy_kpi_value_type.sql	-917424781	postgres	2026-06-26 12:52:05.890069	44	t
13	13	add completed to transaction state check	SQL	V13__add_completed_to_transaction_state_check.sql	-1984414953	postgres	2026-06-26 12:52:05.964254	12	t
14	14	restore site id to energy kpi daily	SQL	V14__restore_site_id_to_energy_kpi_daily.sql	-1922416690	postgres	2026-06-26 12:52:05.99791	46	t
15	15	convert kpi to table	SQL	V15__convert_kpi_to_table.sql	1015860292	postgres	2026-06-26 12:52:06.076122	55	t
16	20260527145106	add reservation feature	SQL	V20260527145106__add_reservation_feature.sql	-316508980	postgres	2026-06-26 12:52:06.168333	119	t
17	20260528135822	site health snapshot	SQL	V20260528135822__site_health_snapshot.sql	1990180903	postgres	2026-06-26 12:52:06.31275	63	t
18	20260528185500	consolidated energy kpi	SQL	V20260528185500__consolidated_energy_kpi.sql	-2045818562	postgres	2026-06-26 12:52:06.40015	124	t
19	20260529120000	create charger alert summary view	SQL	V20260529120000__create_charger_alert_summary_view.sql	1313491054	postgres	2026-06-26 12:52:06.550137	13	t
20	20260603160000	add transaction kpi indexes	SQL	V20260603160000__add_transaction_kpi_indexes.sql	-1963043350	postgres	2026-06-26 12:52:06.582924	13	t
21	20260608110000	fix charger alert summary accuracy	SQL	V20260608110000__fix_charger_alert_summary_accuracy.sql	777534379	postgres	2026-06-26 12:52:06.616263	9	t
22	20260608112342	create ocpp command	SQL	V20260608112342__create_ocpp_command.sql	-788302629	postgres	2026-06-26 12:52:06.641883	84	t
23	20260612100000	create tariff schedule	SQL	V20260612100000__create_tariff_schedule.sql	1126340175	postgres	2026-06-26 12:52:06.754863	44	t
24	20260618100000	create vehicles table	SQL	V20260618100000__create_vehicles_table.sql	-893519896	postgres	2026-06-26 12:52:06.820641	83	t
25	20260622112500	add reservation id sequence	SQL	V20260622112500__add_reservation_id_sequence.sql	-641385152	postgres	2026-06-26 12:52:06.925494	21	t
26	20260623120000	fix reservation unique constraint	SQL	V20260623120000__fix_reservation_unique_constraint.sql	-1122187349	postgres	2026-06-26 12:52:06.968492	57	t
27	20260624120000	update rfid tag customer relation	SQL	V20260624120000__update_rfid_tag_customer_relation.sql	-1586293072	postgres	2026-06-26 12:52:07.053601	8	t
\.


--
-- Data for Name: meter_value; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.meter_value (id, company_id, transaction_id, connector_id, charger_id, "timestamp", energy_wh, power_w, payload, site_id) FROM stdin;
\.


--
-- Data for Name: ocpp_command; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.ocpp_command (id, company_id, site_id, uid, charger_id, connector_id, command_type, requested_by, request_payload, response_payload, status, error_message, created_at, sent_at, completed_at) FROM stdin;
\.


--
-- Data for Name: refresh_tokens; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.refresh_tokens (id, token, user_id, expiry_date, revoked, token_type, created_at) FROM stdin;
13	9199b72a-4ed3-4e6f-bc3f-a6beb07d6c8d	1	2026-07-01 08:57:23.692967	f	\N	2026-06-30 08:57:23.686719
14	27eb3bb5-0519-4074-928f-8f86802719a7	1	2026-07-01 09:01:30.155136	f	\N	2026-06-30 09:01:30.017304
19	03dcc87b-2c8e-4ade-b2d3-aaf337843fe4	1	2026-07-02 07:00:28.787049	f	\N	2026-07-01 07:00:28.774399
20	a6eef979-5810-42cc-bcb7-c56389a0f63d	1	2026-07-02 07:09:56.951422	f	\N	2026-07-01 07:09:56.709881
21	b6099d0d-f03d-4085-8986-dd817e15b13d	1	2026-07-02 07:10:49.028143	f	\N	2026-07-01 07:10:49.023539
23	acc54782-7b9c-4a94-889e-a6b61a82d412	1	2026-07-02 08:18:57.974326	f	\N	2026-07-01 08:18:57.828013
24	2a61008f-c218-4cfe-bd4f-dfa18db3e24b	1	2026-07-02 08:55:46.717515	f	\N	2026-07-01 08:55:46.500162
39	0befd5c5-c764-4e15-8ae7-42cb89a24219	84	2026-07-10 06:49:28.153443	f	\N	2026-07-09 12:19:27.848206
\.


--
-- Data for Name: reservations; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.reservations (id, company_id, site_id, charger_id, connector_id, id_tag, reservation_id, transaction_id, expiry_date, status, created_at, updated_at, completed_at, cancelled_at, cancelled_reason) FROM stdin;
\.


--
-- Data for Name: rfid_tag; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.rfid_tag (id_tag, company_id, expiry_date, status, valid_from, customer_id) FROM stdin;
1	1	\N	ACTIVE	\N	1
2	1	\N	ACTIVE	\N	2
3	1	\N	ACTIVE	\N	3
4	1	\N	ACTIVE	\N	4
5	1	\N	ACTIVE	\N	5
6	1	\N	ACTIVE	\N	6
7	1	\N	ACTIVE	\N	7
8	1	\N	ACTIVE	\N	8
9	1	\N	ACTIVE	\N	9
10	1	\N	ACTIVE	\N	10
11	1	\N	ACTIVE	\N	11
12	1	\N	ACTIVE	\N	12
13	1	\N	ACTIVE	\N	13
14	1	\N	ACTIVE	\N	14
15	1	\N	ACTIVE	\N	15
16	1	\N	ACTIVE	\N	16
17	1	\N	ACTIVE	\N	17
18	1	\N	ACTIVE	\N	18
19	1	\N	ACTIVE	\N	19
20	1	\N	ACTIVE	\N	20
\.


--
-- Data for Name: site_health_snapshot; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.site_health_snapshot (id, company_id, site_id, health_score, uptime_percentage, occupancy_percentage, available_chargers, occupied_chargers, faulted_chargers, offline_chargers, snapshot_time) FROM stdin;
\.


--
-- Data for Name: sites; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.sites (id, company_id, site_name, site_code, site_type, operator_type, status, description, primary_contact_name, email_address, phone_number, alternative_contact, address_line, city, state, country, postal_code, latitude, longitude, timezone, currency, created_at, updated_at, is_deleted, deleted_at, max_site_power_kw) FROM stdin;
1	1	Pune EV Hub Updated	PUNE_001	PUBLIC	OWNER	ACTIVE	Primary charging station for Pune city	Abhishek	admin@cms.com	9988776655	9876543211	Baner Road	Pune	Maharashtra	India	411045	18.559	73.786	Asia/Kolkata	INR	2026-05-22 06:44:16.074524+00	2026-05-22 11:39:26.569884+00	f	\N	\N
2	2	Mumbai EV Plaza	MUM_002	PUBLIC	OWNER	ACTIVE	Central charging station for Mumbai city	Sneha Patil	support@cms.com	9123456780	9123456781	Andheri East	Mumbai	Maharashtra	India	400069	19.119	72.846	Asia/Kolkata	INR	2026-05-25 05:32:09.190704+00	2026-05-25 05:32:09.190704+00	f	\N	\N
3	1	Delhi EV Center	DEL_003	PUBLIC	OWNER	ACTIVE	Major charging hub for Delhi NCR	Rajesh Sharma	delhi.support@cms.com	9812345678	9812345679	Connaught Place	New Delhi	Delhi	India	110001	28.631	77.216	Asia/Kolkata	INR	2026-05-25 08:07:38.285599+00	2026-05-25 08:07:38.285599+00	f	\N	\N
\.


--
-- Data for Name: tariff_schedule; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.tariff_schedule (id, company_id, site_id, schedule_name, start_time, end_time, rate_per_kwh, max_charging_power_kw, priority, enabled, created_at, updated_at) FROM stdin;
\.


--
-- Data for Name: users; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.users (user_id, company_id, email, name, password, phone_number, profile_picture, provider, provider_id, role, user_status) FROM stdin;
83	1	diksha@cstech.ai	diksha	kV5KXZW3InZF27tX5/ECW4lUVy13YwEmbAlK6DSgLH9Wkz2b	45uFkH4pNoYmTFvJUQXxe4bEc7QVn89OJWdhMO70ra1+sc+dzA==	\N	LOCAL	\N	COMPANY_ADMIN	ACTIVE
84	1	admin@cstech.ai	admin	nH/nfI0WZMwfl/xfZv9N+i6duHUYp9+YepASePmMrXyCKmYH	UJ8S2riC9PHEx1Q2fz0GmEfL1KwcHQlE735Ge5KdKnUkpG6Gxg==	\N	LOCAL	\N	COMPANY_ADMIN	ACTIVE
85	1	test@cstech.ai	tester	5iHVLOzgNUWgkBYfuKVkRkpltJDbNPyuw0ICcL+dkgdD7Rjcg6E=	JKQAHMREC/Vgag5eaitvI815iggrwLyz50eH8aVEJYRVmOvGeg==	\N	LOCAL	\N	ENGINEER	ACTIVE
86	1	avinash@gmail.com	Avinash	4bYnuMXnNhb86I9SN6Z3so7VXT245RkGieY+w9qiS+q6/ffZBFeiSg==	Xecoho0QGduRTMe3uZFqEHy/bXKcGWJnfcUBguPHhAg4RS6u+2Ek4Q==	\N	LOCAL	\N	COMPANY_ADMIN	ACTIVE
87	2	billa@gmail.com	Billas Gunda	DHH6fbUVKbhSKZeOIRSMmrZz7kKvbtjMIi3lDot0GCtmDQ7D	xiQGT8wPXXyvzs0Ird/Q0HoZsdcYDacVYDMJbyOm5aEPheeR4xc=	\N	LOCAL	\N	COMPANY_ADMIN	ACTIVE
2	2	company.admin@gmail.com	Company Admin	A2EIRjLIcD8u1M+o+lrHYVOG6B7jyhpihhv6abxqiMxuNmHo	4VGcfH0dSIugLKVMBuMPmH+/qGQw+6iZYP1l72/+R1NGTQv0KKM=	\N	LOCAL	\N	COMPANY_ADMIN	ACTIVE
1	1	super.admin@cstech.ai	Super Admin	Co+4ynsbaDRaBeMXgyhaZmyvPfBHNzZRNh6JjA9nCBBbOORH	/85ROmoFcVYEFNIRXgz6WxzQnMeU3jnbpij3hS5/fON0FLYfQa4=	\N	LOCAL	\N	SUPER_ADMIN	ACTIVE
89	1	avinash.jadhav@cstech.ai	Avinash	TfAi0BDvXssI2H3nk4X/eBKDzddeAxtUpPEhVJ7u2XI8mXw7	/85ROmoFcVYEFNIRXgz6WxzQnMeU3jnbpij3hS5/fON0FLYfQa4=	\N	LOCAL	\N	SUPER_ADMIN	ACTIVE
\.


--
-- Data for Name: vehicles; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.vehicles (id, market, vehicle_type, brand, model, segment, ac_connector, dc_connector, native_voltage_range, created_at, updated_at) FROM stdin;
1	India	4-Wheeler (Passenger & Fleet)	Tata Motors	Nexon EV (Prime / Max / Facelift)	Mass Passenger	Type 2	CCS2	320V-400V	2026-06-26 12:52:37.003079+00	2026-06-26 12:52:37.003236+00
2	India	4-Wheeler (Passenger & Fleet)	Tata Motors	Punch EV	Mass Passenger	Type 2	CCS2	320V-400V	2026-06-26 12:52:37.090721+00	2026-06-26 12:52:37.091012+00
3	India	4-Wheeler (Passenger & Fleet)	Tata Motors	Tiago EV	Mass Passenger	Type 2	CCS2	320V-400V	2026-06-26 12:52:37.09548+00	2026-06-26 12:52:37.095556+00
4	India	4-Wheeler (Passenger & Fleet)	Tata Motors	Tigor EV (Private Owners)	Mass Passenger	Type 2	CCS2	320V-400V	2026-06-26 12:52:37.100857+00	2026-06-26 12:52:37.100927+00
5	India	4-Wheeler (Passenger & Fleet)	Tata Motors	Curvv EV	Mass Passenger	Type 2	CCS2	320V-400V	2026-06-26 12:52:37.105502+00	2026-06-26 12:52:37.105581+00
6	India	4-Wheeler (Passenger & Fleet)	Tata Motors	Harrier EV	Mass Passenger	Type 2	CCS2	320V-400V	2026-06-26 12:52:37.112+00	2026-06-26 12:52:37.112084+00
7	India	4-Wheeler (Passenger & Fleet)	JSW MG Motor India	Windsor EV	Mass & Premium Passenger	Type 2	CCS2	300V-400V	2026-06-26 12:52:37.116703+00	2026-06-26 12:52:37.116773+00
8	India	4-Wheeler (Passenger & Fleet)	JSW MG Motor India	ZS EV	Mass & Premium Passenger	Type 2	CCS2	300V-400V	2026-06-26 12:52:37.123395+00	2026-06-26 12:52:37.123491+00
9	India	4-Wheeler (Passenger & Fleet)	JSW MG Motor India	Comet EV	Mass & Premium Passenger	Type 2	CCS2	300V-400V	2026-06-26 12:52:37.129306+00	2026-06-26 12:52:37.129448+00
10	India	4-Wheeler (Passenger & Fleet)	JSW MG Motor India	Cyberster	Mass & Premium Passenger	Type 2	CCS2	300V-400V	2026-06-26 12:52:37.134336+00	2026-06-26 12:52:37.134413+00
11	India	4-Wheeler (Passenger & Fleet)	Mahindra & Mahindra	XUV400 EV	Mass & Premium SUV	Type 2	CCS2	350V-400V	2026-06-26 12:52:37.139122+00	2026-06-26 12:52:37.139189+00
12	India	4-Wheeler (Passenger & Fleet)	Mahindra & Mahindra	BE 6 (BE 6e)	Mass & Premium SUV	Type 2	CCS2	350V-400V	2026-06-26 12:52:37.143078+00	2026-06-26 12:52:37.143158+00
13	India	4-Wheeler (Passenger & Fleet)	Mahindra & Mahindra	XEV 9e	Mass & Premium SUV	Type 2	CCS2	350V-400V	2026-06-26 12:52:37.146746+00	2026-06-26 12:52:37.14679+00
14	India	4-Wheeler (Passenger & Fleet)	Mahindra & Mahindra	XEV 9S	Mass & Premium SUV	Type 2	CCS2	350V-400V	2026-06-26 12:52:37.151032+00	2026-06-26 12:52:37.151093+00
15	India	4-Wheeler (Passenger & Fleet)	Maruti Suzuki	e Vitara	Mass Passenger SUV	Type 2	CCS2	350V-400V	2026-06-26 12:52:37.160583+00	2026-06-26 12:52:37.160667+00
16	India	4-Wheeler (Passenger & Fleet)	Toyota	Urban Cruiser Ebella	Mass Passenger SUV	Type 2	CCS2	350V-400V	2026-06-26 12:52:37.164698+00	2026-06-26 12:52:37.164822+00
17	India	4-Wheeler (Passenger & Fleet)	Hyundai	Creta Electric	Mass & Premium Passenger	Type 2	CCS2	350V-800V	2026-06-26 12:52:37.169207+00	2026-06-26 12:52:37.169278+00
18	India	4-Wheeler (Passenger & Fleet)	Hyundai	Ioniq 5	Mass & Premium Passenger	Type 2	CCS2	350V-800V	2026-06-26 12:52:37.173735+00	2026-06-26 12:52:37.173811+00
19	India	4-Wheeler (Passenger & Fleet)	Hyundai	Kona Electric (Legacy)	Mass & Premium Passenger	Type 2	CCS2	350V-800V	2026-06-26 12:52:37.179578+00	2026-06-26 12:52:37.179678+00
20	India	4-Wheeler (Passenger & Fleet)	BYD (Build Your Dreams)	Atto 3	Premium Passenger	Type 2	CCS2	400V-700V	2026-06-26 12:52:37.184219+00	2026-06-26 12:52:37.1843+00
21	India	4-Wheeler (Passenger & Fleet)	BYD (Build Your Dreams)	Seal	Premium Passenger	Type 2	CCS2	400V-700V	2026-06-26 12:52:37.188875+00	2026-06-26 12:52:37.188951+00
22	India	4-Wheeler (Passenger & Fleet)	BYD (Build Your Dreams)	E6	Premium Passenger	Type 2	CCS2	400V-700V	2026-06-26 12:52:37.195122+00	2026-06-26 12:52:37.195297+00
23	India	4-Wheeler (Passenger & Fleet)	BYD (Build Your Dreams)	eMAX 7	Premium Passenger	Type 2	CCS2	400V-700V	2026-06-26 12:52:37.201729+00	2026-06-26 12:52:37.201794+00
24	India	4-Wheeler (Passenger & Fleet)	BYD (Build Your Dreams)	Sealion 7	Premium Passenger	Type 2	CCS2	400V-700V	2026-06-26 12:52:37.206082+00	2026-06-26 12:52:37.206164+00
25	India	4-Wheeler (Passenger & Fleet)	Kia India	EV6	Luxury Passenger	Type 2	CCS2	800V	2026-06-26 12:52:37.210641+00	2026-06-26 12:52:37.210741+00
26	India	4-Wheeler (Passenger & Fleet)	Kia India	EV9	Luxury Passenger	Type 2	CCS2	800V	2026-06-26 12:52:37.224892+00	2026-06-26 12:52:37.225204+00
27	India	4-Wheeler (Passenger & Fleet)	Citroen India	eC3	Mass Passenger	Type 2	CCS2	300V	2026-06-26 12:52:37.228794+00	2026-06-26 12:52:37.228875+00
28	India	4-Wheeler (Passenger & Fleet)	Citroen India	eC3 X	Mass Passenger	Type 2	CCS2	300V	2026-06-26 12:52:37.240884+00	2026-06-26 12:52:37.240961+00
29	India	4-Wheeler (Passenger & Fleet)	VinFast India	VF 6	Premium Passenger	Type 2	CCS2	350V-400V	2026-06-26 12:52:37.245871+00	2026-06-26 12:52:37.245967+00
30	India	4-Wheeler (Passenger & Fleet)	VinFast India	VF 7	Premium Passenger	Type 2	CCS2	350V-400V	2026-06-26 12:52:37.250354+00	2026-06-26 12:52:37.250462+00
31	India	4-Wheeler (Passenger & Fleet)	Luxury Brands (BMW / Mini / Rolls-Royce)	BMW iX1	Luxury & Ultra-Luxury	Type 2	CCS2	400V-800V	2026-06-26 12:52:37.254567+00	2026-06-26 12:52:37.254649+00
32	India	4-Wheeler (Passenger & Fleet)	Luxury Brands (BMW / Mini / Rolls-Royce)	BMW iX	Luxury & Ultra-Luxury	Type 2	CCS2	400V-800V	2026-06-26 12:52:37.258703+00	2026-06-26 12:52:37.258772+00
33	India	4-Wheeler (Passenger & Fleet)	Luxury Brands (BMW / Mini / Rolls-Royce)	BMW i4	Luxury & Ultra-Luxury	Type 2	CCS2	400V-800V	2026-06-26 12:52:37.262934+00	2026-06-26 12:52:37.263015+00
34	India	4-Wheeler (Passenger & Fleet)	Luxury Brands (BMW / Mini / Rolls-Royce)	BMW i7	Luxury & Ultra-Luxury	Type 2	CCS2	400V-800V	2026-06-26 12:52:37.267595+00	2026-06-26 12:52:37.267639+00
35	India	4-Wheeler (Passenger & Fleet)	Luxury Brands (BMW / Mini / Rolls-Royce)	Mini Cooper SE	Luxury & Ultra-Luxury	Type 2	CCS2	400V-800V	2026-06-26 12:52:37.271637+00	2026-06-26 12:52:37.271698+00
36	India	4-Wheeler (Passenger & Fleet)	Luxury Brands (BMW / Mini / Rolls-Royce)	Rolls-Royce Spectre	Luxury & Ultra-Luxury	Type 2	CCS2	400V-800V	2026-06-26 12:52:37.276167+00	2026-06-26 12:52:37.276229+00
37	India	4-Wheeler (Passenger & Fleet)	Luxury Brands (Mercedes-Benz)	EQA	Luxury	Type 2	CCS2	400V	2026-06-26 12:52:37.281437+00	2026-06-26 12:52:37.281541+00
38	India	4-Wheeler (Passenger & Fleet)	Luxury Brands (Mercedes-Benz)	EQB	Luxury	Type 2	CCS2	400V	2026-06-26 12:52:37.286328+00	2026-06-26 12:52:37.28642+00
39	India	4-Wheeler (Passenger & Fleet)	Luxury Brands (Mercedes-Benz)	EQE SUV	Luxury	Type 2	CCS2	400V	2026-06-26 12:52:37.290587+00	2026-06-26 12:52:37.290647+00
40	India	4-Wheeler (Passenger & Fleet)	Luxury Brands (Mercedes-Benz)	EQS Sedan	Luxury	Type 2	CCS2	400V	2026-06-26 12:52:37.297256+00	2026-06-26 12:52:37.297333+00
41	India	4-Wheeler (Passenger & Fleet)	Luxury Brands (Mercedes-Benz)	EQS SUV	Luxury	Type 2	CCS2	400V	2026-06-26 12:52:37.304367+00	2026-06-26 12:52:37.304427+00
42	India	4-Wheeler (Passenger & Fleet)	Luxury Brands (Audi / Porsche / Volvo)	Audi Q8 e-tron	Luxury	Type 2	CCS2	400V-800V	2026-06-26 12:52:37.308656+00	2026-06-26 12:52:37.3088+00
43	India	4-Wheeler (Passenger & Fleet)	Luxury Brands (Audi / Porsche / Volvo)	Audi e-tron GT	Luxury	Type 2	CCS2	400V-800V	2026-06-26 12:52:37.31496+00	2026-06-26 12:52:37.315193+00
44	India	4-Wheeler (Passenger & Fleet)	Luxury Brands (Audi / Porsche / Volvo)	Porsche Taycan	Luxury	Type 2	CCS2	400V-800V	2026-06-26 12:52:37.321294+00	2026-06-26 12:52:37.321571+00
45	India	4-Wheeler (Passenger & Fleet)	Luxury Brands (Audi / Porsche / Volvo)	Porsche Macan EV	Luxury	Type 2	CCS2	400V-800V	2026-06-26 12:52:37.325911+00	2026-06-26 12:52:37.326004+00
46	India	4-Wheeler (Passenger & Fleet)	Luxury Brands (Audi / Porsche / Volvo)	Volvo XC40 Recharge	Luxury	Type 2	CCS2	400V-800V	2026-06-26 12:52:37.331221+00	2026-06-26 12:52:37.331298+00
47	India	4-Wheeler (Passenger & Fleet)	Luxury Brands (Audi / Porsche / Volvo)	Volvo C40 Recharge	Luxury	Type 2	CCS2	400V-800V	2026-06-26 12:52:37.336217+00	2026-06-26 12:52:37.336279+00
48	India	4-Wheeler (Passenger & Fleet)	Legacy Commercial / Fleet	Mahindra eVerito	Commercial Fleet Only	Bharat AC001	GB/T (Bharat DC001)	72V-100V	2026-06-26 12:52:37.340261+00	2026-06-26 12:52:37.340385+00
49	India	4-Wheeler (Passenger & Fleet)	Legacy Commercial / Fleet	Tata Tigor EV (Xpres-T Fleet Edition)	Commercial Fleet Only	Bharat AC001	GB/T (Bharat DC001)	72V-100V	2026-06-26 12:52:37.352828+00	2026-06-26 12:52:37.352912+00
\.


--
-- Name: bgw_job_id_seq; Type: SEQUENCE SET; Schema: _timescaledb_catalog; Owner: -
--

SELECT pg_catalog.setval('_timescaledb_catalog.bgw_job_id_seq', 1002, true);


--
-- Name: chunk_column_stats_id_seq; Type: SEQUENCE SET; Schema: _timescaledb_catalog; Owner: -
--

SELECT pg_catalog.setval('_timescaledb_catalog.chunk_column_stats_id_seq', 1, false);


--
-- Name: chunk_constraint_name; Type: SEQUENCE SET; Schema: _timescaledb_catalog; Owner: -
--

SELECT pg_catalog.setval('_timescaledb_catalog.chunk_constraint_name', 1, false);


--
-- Name: chunk_id_seq; Type: SEQUENCE SET; Schema: _timescaledb_catalog; Owner: -
--

SELECT pg_catalog.setval('_timescaledb_catalog.chunk_id_seq', 1, false);


--
-- Name: dimension_id_seq; Type: SEQUENCE SET; Schema: _timescaledb_catalog; Owner: -
--

SELECT pg_catalog.setval('_timescaledb_catalog.dimension_id_seq', 2, true);


--
-- Name: dimension_slice_id_seq; Type: SEQUENCE SET; Schema: _timescaledb_catalog; Owner: -
--

SELECT pg_catalog.setval('_timescaledb_catalog.dimension_slice_id_seq', 1, false);


--
-- Name: hypertable_id_seq; Type: SEQUENCE SET; Schema: _timescaledb_catalog; Owner: -
--

SELECT pg_catalog.setval('_timescaledb_catalog.hypertable_id_seq', 3, true);


--
-- Name: company_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.company_id_seq', 9, true);


--
-- Name: connector_status_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.connector_status_id_seq', 28, true);


--
-- Name: customers_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.customers_id_seq', 22, true);


--
-- Name: energy_kpi_daily_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.energy_kpi_daily_id_seq', 1, false);


--
-- Name: meter_value_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.meter_value_id_seq', 1, false);


--
-- Name: ocpp_command_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.ocpp_command_id_seq', 1, false);


--
-- Name: refresh_tokens_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.refresh_tokens_id_seq', 39, true);


--
-- Name: reservation_ocpp_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.reservation_ocpp_id_seq', 1, false);


--
-- Name: reservations_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.reservations_id_seq', 1, false);


--
-- Name: site_health_snapshot_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.site_health_snapshot_id_seq', 1, false);


--
-- Name: sites_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.sites_id_seq', 3, true);


--
-- Name: tariff_schedule_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.tariff_schedule_id_seq', 1, false);


--
-- Name: users_user_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.users_user_id_seq', 88, false);


--
-- Name: vehicles_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.vehicles_id_seq', 49, true);


--
-- Name: charger charger_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.charger
    ADD CONSTRAINT charger_pkey PRIMARY KEY (id);


--
-- Name: company company_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.company
    ADD CONSTRAINT company_pkey PRIMARY KEY (id);


--
-- Name: company company_slug_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.company
    ADD CONSTRAINT company_slug_key UNIQUE (slug);


--
-- Name: company company_uuid_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.company
    ADD CONSTRAINT company_uuid_key UNIQUE (uuid);


--
-- Name: connector_status connector_status_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.connector_status
    ADD CONSTRAINT connector_status_pkey PRIMARY KEY (id);


--
-- Name: connector_status connector_unique; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.connector_status
    ADD CONSTRAINT connector_unique UNIQUE (charger_id, connector_id);


--
-- Name: customers customers_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.customers
    ADD CONSTRAINT customers_pkey PRIMARY KEY (id);


--
-- Name: energy_kpi_daily energy_kpi_daily_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.energy_kpi_daily
    ADD CONSTRAINT energy_kpi_daily_pkey PRIMARY KEY (id);


--
-- Name: flyway_schema_history flyway_schema_history_pk; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.flyway_schema_history
    ADD CONSTRAINT flyway_schema_history_pk PRIMARY KEY (installed_rank);


--
-- Name: meter_value meter_value_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.meter_value
    ADD CONSTRAINT meter_value_pkey PRIMARY KEY (charger_id, connector_id, "timestamp");


--
-- Name: ocpp_command ocpp_command_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.ocpp_command
    ADD CONSTRAINT ocpp_command_pkey PRIMARY KEY (id);


--
-- Name: ocpp_command ocpp_command_uid_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.ocpp_command
    ADD CONSTRAINT ocpp_command_uid_key UNIQUE (uid);


--
-- Name: refresh_tokens refresh_tokens_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.refresh_tokens
    ADD CONSTRAINT refresh_tokens_pkey PRIMARY KEY (id);


--
-- Name: refresh_tokens refresh_tokens_token_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.refresh_tokens
    ADD CONSTRAINT refresh_tokens_token_key UNIQUE (token);


--
-- Name: reservations reservations_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.reservations
    ADD CONSTRAINT reservations_pkey PRIMARY KEY (id);


--
-- Name: rfid_tag rfid_tag_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.rfid_tag
    ADD CONSTRAINT rfid_tag_pkey PRIMARY KEY (id_tag);


--
-- Name: site_health_snapshot site_health_snapshot_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.site_health_snapshot
    ADD CONSTRAINT site_health_snapshot_pkey PRIMARY KEY (id);


--
-- Name: sites sites_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.sites
    ADD CONSTRAINT sites_pkey PRIMARY KEY (id);


--
-- Name: tariff_schedule tariff_schedule_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.tariff_schedule
    ADD CONSTRAINT tariff_schedule_pkey PRIMARY KEY (id);


--
-- Name: rfid_tag uk4nnban4hy5elmwvr0h8t85ee8; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.rfid_tag
    ADD CONSTRAINT uk4nnban4hy5elmwvr0h8t85ee8 UNIQUE (customer_id);


--
-- Name: users uk6dotkott2kjsp8vw4d0m25fb7; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT uk6dotkott2kjsp8vw4d0m25fb7 UNIQUE (email);


--
-- Name: reservations uk_reservation_company_id_ocpp_id; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.reservations
    ADD CONSTRAINT uk_reservation_company_id_ocpp_id UNIQUE (company_id, reservation_id);


--
-- Name: sites uk_site_code_company; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.sites
    ADD CONSTRAINT uk_site_code_company UNIQUE (site_code, company_id);


--
-- Name: charger ukoh8unmukspxbtg1u110q3b1cw; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.charger
    ADD CONSTRAINT ukoh8unmukspxbtg1u110q3b1cw UNIQUE (auth_token);


--
-- Name: customers ukrfbvkrffamfql7cjmen8v976v; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.customers
    ADD CONSTRAINT ukrfbvkrffamfql7cjmen8v976v UNIQUE (email);


--
-- Name: company uq_company_slug; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.company
    ADD CONSTRAINT uq_company_slug UNIQUE (slug);


--
-- Name: company uq_company_uuid; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.company
    ADD CONSTRAINT uq_company_uuid UNIQUE (uuid);


--
-- Name: users users_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_pkey PRIMARY KEY (user_id);


--
-- Name: vehicles vehicles_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.vehicles
    ADD CONSTRAINT vehicles_pkey PRIMARY KEY (id);


--
-- Name: _materialized_hypertable_3_bucket_start_raw_idx; Type: INDEX; Schema: _timescaledb_internal; Owner: -
--

CREATE INDEX _materialized_hypertable_3_bucket_start_raw_idx ON _timescaledb_internal._materialized_hypertable_3 USING btree (bucket_start_raw DESC);


--
-- Name: _materialized_hypertable_3_charger_id_bucket_start_raw_idx; Type: INDEX; Schema: _timescaledb_internal; Owner: -
--

CREATE INDEX _materialized_hypertable_3_charger_id_bucket_start_raw_idx ON _timescaledb_internal._materialized_hypertable_3 USING btree (charger_id, bucket_start_raw DESC);


--
-- Name: _materialized_hypertable_3_company_id_bucket_start_raw_idx; Type: INDEX; Schema: _timescaledb_internal; Owner: -
--

CREATE INDEX _materialized_hypertable_3_company_id_bucket_start_raw_idx ON _timescaledb_internal._materialized_hypertable_3 USING btree (company_id, bucket_start_raw DESC);


--
-- Name: _materialized_hypertable_3_site_id_bucket_start_raw_idx; Type: INDEX; Schema: _timescaledb_internal; Owner: -
--

CREATE INDEX _materialized_hypertable_3_site_id_bucket_start_raw_idx ON _timescaledb_internal._materialized_hypertable_3 USING btree (site_id, bucket_start_raw DESC);


--
-- Name: idx_energy_kpi_hourly_raw_key; Type: INDEX; Schema: _timescaledb_internal; Owner: -
--

CREATE INDEX idx_energy_kpi_hourly_raw_key ON _timescaledb_internal._materialized_hypertable_3 USING btree (bucket_start_raw, company_id, site_id, charger_id);


--
-- Name: flyway_schema_history_s_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX flyway_schema_history_s_idx ON public.flyway_schema_history USING btree (success);


--
-- Name: idx_charger_company; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_charger_company ON public.charger USING btree (company_id);


--
-- Name: idx_charger_connection; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_charger_connection ON public.charger USING btree (connection_status);


--
-- Name: idx_charger_heartbeat; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_charger_heartbeat ON public.charger USING btree (last_heartbeat);


--
-- Name: idx_charger_state; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_charger_state ON public.charger USING btree (state);


--
-- Name: idx_charger_vendor; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_charger_vendor ON public.charger USING btree (vendor);


--
-- Name: idx_company_slug; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_company_slug ON public.company USING btree (slug);


--
-- Name: idx_company_status; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_company_status ON public.company USING btree (status);


--
-- Name: idx_energy_kpi_daily_company_date; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_energy_kpi_daily_company_date ON public.energy_kpi_daily USING btree (company_id, kpi_date);


--
-- Name: idx_energy_kpi_daily_site_date; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_energy_kpi_daily_site_date ON public.energy_kpi_daily USING btree (site_id, kpi_date);


--
-- Name: idx_energy_kpi_daily_unique; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX idx_energy_kpi_daily_unique ON public.energy_kpi_daily USING btree (company_id, COALESCE(site_id, ('-1'::integer)::bigint), kpi_date, charger_id);


--
-- Name: idx_meter_value_company_site; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_meter_value_company_site ON public.meter_value USING btree (company_id, site_id);


--
-- Name: idx_meter_value_site; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_meter_value_site ON public.meter_value USING btree (site_id);


--
-- Name: idx_meter_value_tenant_ts; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_meter_value_tenant_ts ON public.meter_value USING btree (company_id, "timestamp" DESC);


--
-- Name: idx_mv_latest; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_mv_latest ON public.meter_value USING btree (company_id, charger_id, "timestamp" DESC);


--
-- Name: idx_mv_main; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_mv_main ON public.meter_value USING btree (company_id, charger_id, connector_id, transaction_id, "timestamp" DESC);


--
-- Name: idx_mv_tx_time_desc; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_mv_tx_time_desc ON public.meter_value USING btree (company_id, transaction_id, "timestamp" DESC) WHERE (energy_wh IS NOT NULL);


--
-- Name: idx_mv_voltage; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_mv_voltage ON public.meter_value USING btree ((((payload ->> 'Voltage'::text))::double precision));


--
-- Name: idx_ocpp_command_charger; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_ocpp_command_charger ON public.ocpp_command USING btree (charger_id);


--
-- Name: idx_ocpp_command_company; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_ocpp_command_company ON public.ocpp_command USING btree (company_id);


--
-- Name: idx_ocpp_command_created_at; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_ocpp_command_created_at ON public.ocpp_command USING btree (created_at);


--
-- Name: idx_ocpp_command_site; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_ocpp_command_site ON public.ocpp_command USING btree (site_id);


--
-- Name: idx_ocpp_command_status; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_ocpp_command_status ON public.ocpp_command USING btree (status);


--
-- Name: idx_refresh_tokens_expiry_date; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_refresh_tokens_expiry_date ON public.refresh_tokens USING btree (expiry_date);


--
-- Name: idx_refresh_tokens_token; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_refresh_tokens_token ON public.refresh_tokens USING btree (token);


--
-- Name: idx_refresh_tokens_user_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_refresh_tokens_user_id ON public.refresh_tokens USING btree (user_id);


--
-- Name: idx_reservation_charger_connector; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_reservation_charger_connector ON public.reservations USING btree (charger_id, connector_id);


--
-- Name: idx_reservation_company; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_reservation_company ON public.reservations USING btree (company_id);


--
-- Name: idx_reservation_expiry; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_reservation_expiry ON public.reservations USING btree (expiry_date);


--
-- Name: idx_reservation_id_tag; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_reservation_id_tag ON public.reservations USING btree (id_tag);


--
-- Name: idx_reservation_ocpp_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_reservation_ocpp_id ON public.reservations USING btree (reservation_id);


--
-- Name: idx_reservation_status; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_reservation_status ON public.reservations USING btree (status);


--
-- Name: idx_site_code_company; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_site_code_company ON public.sites USING btree (site_code, company_id);


--
-- Name: idx_site_company; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_site_company ON public.sites USING btree (company_id);


--
-- Name: idx_site_health_company; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_site_health_company ON public.site_health_snapshot USING btree (company_id);


--
-- Name: idx_site_health_site; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_site_health_site ON public.site_health_snapshot USING btree (site_id);


--
-- Name: idx_site_health_timestamp; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_site_health_timestamp ON public.site_health_snapshot USING btree (snapshot_time);


--
-- Name: idx_site_status; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_site_status ON public.sites USING btree (status);


--
-- Name: idx_site_type; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_site_type ON public.sites USING btree (site_type);


--
-- Name: idx_tariff_sch_company; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_tariff_sch_company ON public.tariff_schedule USING btree (company_id);


--
-- Name: idx_tariff_sch_site; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_tariff_sch_site ON public.tariff_schedule USING btree (site_id);


--
-- Name: idx_vehicles_brand; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_vehicles_brand ON public.vehicles USING btree (brand);


--
-- Name: idx_vehicles_model; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_vehicles_model ON public.vehicles USING btree (model);


--
-- Name: idx_vehicles_segment; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_vehicles_segment ON public.vehicles USING btree (segment);


--
-- Name: meter_value_timestamp_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX meter_value_timestamp_idx ON public.meter_value USING btree ("timestamp" DESC);


--
-- Name: uniq_mv_tx_time; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX uniq_mv_tx_time ON public.meter_value USING btree (company_id, transaction_id, "timestamp");


--
-- Name: company company_parent_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.company
    ADD CONSTRAINT company_parent_id_fkey FOREIGN KEY (parent_id) REFERENCES public.company(id);


--
-- Name: refresh_tokens fk1lih5y2npsf8u5o3vhdb9y0os; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.refresh_tokens
    ADD CONSTRAINT fk1lih5y2npsf8u5o3vhdb9y0os FOREIGN KEY (user_id) REFERENCES public.users(user_id);


--
-- Name: rfid_tag fk20m39dbevl4lr9qoewdvqyc81; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.rfid_tag
    ADD CONSTRAINT fk20m39dbevl4lr9qoewdvqyc81 FOREIGN KEY (customer_id) REFERENCES public.customers(id);


--
-- Name: reservations fk_reservation_site; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.reservations
    ADD CONSTRAINT fk_reservation_site FOREIGN KEY (site_id) REFERENCES public.sites(id);


--
-- Name: sites sites_company_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.sites
    ADD CONSTRAINT sites_company_id_fkey FOREIGN KEY (company_id) REFERENCES public.company(id);


--
-- PostgreSQL database dump complete
--

\unrestrict 1GT4U7AnQlpIdFKPcTZSYIqpLKpdnd8NgzqYilPonuT3nyc5danAwDk1S4A0a4m

