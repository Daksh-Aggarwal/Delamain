package com.carpool.config;

import java.sql.DatabaseMetaData;
import java.sql.ResultSet;
import java.util.HashSet;
import java.util.Set;
import javax.sql.DataSource;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.CommandLineRunner;
import org.springframework.core.annotation.Order;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Component;

@Component
@Order(0)
public class DatabaseMigration implements CommandLineRunner {
  private static final Logger log = LoggerFactory.getLogger(DatabaseMigration.class);
  private final JdbcTemplate jdbc;
  private final DataSource dataSource;

  public DatabaseMigration(JdbcTemplate jdbc, DataSource dataSource) {
    this.jdbc = jdbc;
    this.dataSource = dataSource;
  }

  @Override
  public void run(String... args) {
    log.info("Checking database schema and applying migrations if needed...");
    try (var conn = dataSource.getConnection()) {
      DatabaseMetaData meta = conn.getMetaData();

      // 1. Check users table
      Set<String> userCols = getColumns(meta, "users");
      if (!userCols.isEmpty()) {
        if (!userCols.contains("gender")) {
          log.info("Migrating table 'users': adding column 'gender'");
          jdbc.execute(
              "ALTER TABLE users ADD COLUMN gender ENUM('MALE','FEMALE','OTHER') NOT NULL DEFAULT"
                  + " 'OTHER'");
        }
        if (!userCols.contains("driver_verified")) {
          jdbc.execute(
              "ALTER TABLE users ADD COLUMN driver_verified BOOLEAN NOT NULL DEFAULT FALSE");
        }
        if (!userCols.contains("driver_doc_type")) {
          jdbc.execute(
              "ALTER TABLE users ADD COLUMN driver_doc_type"
                  + " ENUM('AADHAAR','PAN','PASSPORT','DRIVING_LICENSE') NULL");
        }
        if (!userCols.contains("driver_doc_masked")) {
          jdbc.execute("ALTER TABLE users ADD COLUMN driver_doc_masked VARCHAR(32) NULL");
        }
        if (!userCols.contains("driver_doc_ref")) {
          jdbc.execute("ALTER TABLE users ADD COLUMN driver_doc_ref VARCHAR(64) NULL");
        }
        if (!userCols.contains("driver_verified_at")) {
          jdbc.execute("ALTER TABLE users ADD COLUMN driver_verified_at TIMESTAMP NULL");
        }
      }

      // 2. Check trips table
      Set<String> tripCols = getColumns(meta, "trips");
      if (!tripCols.isEmpty()) {
        try {
          jdbc.execute(
              "ALTER TABLE trips MODIFY COLUMN status"
                  + " ENUM('OPEN','EN_ROUTE','CANCELLED','COMPLETED') NOT NULL DEFAULT 'OPEN'");
        } catch (Exception e) {
          log.warn("Could not modify trips status enum: {}", e.getMessage());
        }
        if (!tripCols.contains("women_only")) {
          jdbc.execute("ALTER TABLE trips ADD COLUMN women_only BOOLEAN NOT NULL DEFAULT FALSE");
        }
        if (!tripCols.contains("vehicle_model")) {
          jdbc.execute("ALTER TABLE trips ADD COLUMN vehicle_model VARCHAR(100) NULL");
        }
        if (!tripCols.contains("vehicle_number")) {
          jdbc.execute("ALTER TABLE trips ADD COLUMN vehicle_number VARCHAR(30) NULL");
        }
        if (!tripCols.contains("luggage_capacity")) {
          jdbc.execute(
              "ALTER TABLE trips ADD COLUMN luggage_capacity ENUM('NO_LUGGAGE','SMALL','LARGE') NOT"
                  + " NULL DEFAULT 'SMALL'");
        }
        if (!tripCols.contains("music_allowed")) {
          jdbc.execute("ALTER TABLE trips ADD COLUMN music_allowed BOOLEAN NOT NULL DEFAULT TRUE");
        }
        if (!tripCols.contains("ac_available")) {
          jdbc.execute("ALTER TABLE trips ADD COLUMN ac_available BOOLEAN NOT NULL DEFAULT TRUE");
        }
        if (!tripCols.contains("no_smoking")) {
          jdbc.execute("ALTER TABLE trips ADD COLUMN no_smoking BOOLEAN NOT NULL DEFAULT TRUE");
        }
        if (!tripCols.contains("pets_allowed")) {
          jdbc.execute("ALTER TABLE trips ADD COLUMN pets_allowed BOOLEAN NOT NULL DEFAULT FALSE");
        }
      }

      // 3. Check bookings table
      Set<String> bookingCols = getColumns(meta, "bookings");
      if (!bookingCols.isEmpty()) {
        try {
          jdbc.execute(
              "ALTER TABLE bookings MODIFY COLUMN status"
                  + " ENUM('PENDING','ACCEPTED','REJECTED','CANCELLED','COMPLETED') NOT NULL"
                  + " DEFAULT 'PENDING'");
        } catch (Exception e) {
          log.warn("Could not modify bookings status enum: {}", e.getMessage());
        }
      }

      log.info("Database schema migration completed successfully.");
    } catch (Exception e) {
      log.error("Failed during database migration check: {}", e.getMessage(), e);
    }
  }

  private Set<String> getColumns(DatabaseMetaData meta, String tableName) {
    Set<String> cols = new HashSet<>();
    try (ResultSet rs = meta.getColumns(null, null, tableName, null)) {
      while (rs.next()) {
        cols.add(rs.getString("COLUMN_NAME").toLowerCase());
      }
    } catch (Exception e) {
      log.warn("Error reading columns for table {}: {}", tableName, e.getMessage());
    }
    return cols;
  }
}
