#!/bin/bash
set -e
set -u

function create_user_and_database() {
	local database=$1
	echo "  Creating database '$database'"
	psql -v ON_ERROR_STOP=1 --username "$POSTGRES_USER" <<-EOSQL
	    CREATE DATABASE $database;
	    GRANT ALL PRIVILEGES ON DATABASE $database TO $POSTGRES_USER;
EOSQL
}

function restore_database_if_dump_exists() {
	local database=$1
	local dump_file="/docker-entrypoint-initdb.d/db-dumps/${database}.sql"
	if [ -f "$dump_file" ]; then
		echo "  Restoring database '$database' from '$dump_file'..."
		psql --username "$POSTGRES_USER" -d "$database" -f "$dump_file"
	else
		echo "  No dump file found for '$database' at '$dump_file'. Skipping restore."
	fi
}

if [ -n "${POSTGRES_MULTIPLE_DATABASES:-}" ]; then
	echo "Multiple database creation requested: $POSTGRES_MULTIPLE_DATABASES"
	for db in $(echo $POSTGRES_MULTIPLE_DATABASES | tr ',' ' '); do
		create_user_and_database $db
	done
	echo "Multiple databases created"
else
  # Default fallback if env variable isn't passed
  create_user_and_database "cms_gateway"
  create_user_and_database "cms_charging"
  create_user_and_database "cms_billing_analytics"
fi

# Restore databases from dumps if available
restore_database_if_dump_exists "cms_core"
restore_database_if_dump_exists "cms_gateway"
restore_database_if_dump_exists "cms_charging"
restore_database_if_dump_exists "cms_billing_analytics"

