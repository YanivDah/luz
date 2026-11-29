package com.yaniv.luz.model;

import org.junit.jupiter.api.Test;
import java.time.Instant;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

class AppointmentTest {

    @Test
    void shouldChangeStatusToCancelled() {
        // Arrange
        Appointment appointment = new Appointment(
                null,
                null,
                null,
                "Test Customer",
                "+972501234567",
                Instant.parse("2026-12-01T10:00:00Z"),
                Instant.parse("2026-12-01T10:30:00Z"),
                95
        );

        assertEquals(
                Appointment.AppointmentStatus.CONFIRMED,
                appointment.getStatus()
        );

        // Act
        appointment.cancel();

        // Assert
        assertEquals(
                Appointment.AppointmentStatus.CANCELLED,
                appointment.getStatus()
        );
    }

    @Test
    void shouldRejectCancellingAlreadyCancelledAppointment() {
        // Arrange
        Appointment appointment = new Appointment(
                null, null, null,
                "Test Customer",
                "+972501234567",
                Instant.parse("2026-12-01T10:00:00Z"),
                Instant.parse("2026-12-01T10:30:00Z"),
                95
        );

        appointment.cancel();

        // Act
        IllegalStateException exception = assertThrows(
                IllegalStateException.class,
                () -> appointment.cancel()
        );

        // Assert
        assertEquals(
                "Appointment is already cancelled.",
                exception.getMessage()
        );

        assertEquals(
                Appointment.AppointmentStatus.CANCELLED,
                appointment.getStatus()
        );
    }
}