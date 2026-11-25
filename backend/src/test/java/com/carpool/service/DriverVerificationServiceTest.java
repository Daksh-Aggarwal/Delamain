package com.carpool.service;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

import com.carpool.dao.UserDao;
import com.carpool.dto.Api.VerifyDriverId;
import com.carpool.exception.BadRequestException;
import com.carpool.model.DriverDocType;
import com.carpool.model.User;
import java.util.Optional;
import org.junit.jupiter.api.Test;

class DriverVerificationServiceTest {
  @Test
  void verifiesValidIndianDocumentsAndMasksNumbers() {
    UserDao users = mock(UserDao.class);
    when(users.findById(1L))
        .thenReturn(
            Optional.of(
                new User(1L, "Arjun", "arjun@test.in", "9876500001", "hash", false, null, null, null, null)));
    var service = new DriverVerificationService(users);

    var aadhaar =
        service.verify(1L, new VerifyDriverId(DriverDocType.AADHAAR, "2345 6789 1234", "Arjun"));
    assertTrue(aadhaar.verified());
    assertEquals("XXXX-XXXX-1234", aadhaar.maskedNumber());
    assertEquals("DEMO_INDIA_GOVT_API", aadhaar.mode());

    var pan = service.verify(1L, new VerifyDriverId(DriverDocType.PAN, "abcde1234f", null));
    assertEquals("ABXXXXXX4F", pan.maskedNumber());

    var passport =
        service.verify(1L, new VerifyDriverId(DriverDocType.PASSPORT, "z1234567", null));
    assertEquals("Z****567", passport.maskedNumber());

    var dl =
        service.verify(
            1L, new VerifyDriverId(DriverDocType.DRIVING_LICENSE, "PB-11-20200012345", null));
    assertEquals("PB11*******2345", dl.maskedNumber());

    verify(users, times(4)).verifyDriver(eq(1L), any(), any(), any(), any());
  }

  @Test
  void rejectsInvalidDocumentFormats() {
    UserDao users = mock(UserDao.class);
    when(users.findById(1L))
        .thenReturn(
            Optional.of(
                new User(1L, "Arjun", "arjun@test.in", "9876500001", "hash", false, null, null, null, null)));
    var service = new DriverVerificationService(users);

    assertThrows(
        BadRequestException.class,
        () -> service.verify(1L, new VerifyDriverId(DriverDocType.AADHAAR, "123456789012", null)));
    assertThrows(
        BadRequestException.class,
        () -> service.verify(1L, new VerifyDriverId(DriverDocType.PAN, "12345ABCDE", null)));
    assertThrows(
        BadRequestException.class,
        () -> service.verify(1L, new VerifyDriverId(DriverDocType.PASSPORT, "12345678", null)));
    assertThrows(
        BadRequestException.class,
        () ->
            service.verify(
                1L, new VerifyDriverId(DriverDocType.DRIVING_LICENSE, "INVALID123", null)));
    verify(users, never()).verifyDriver(anyLong(), any(), any(), any(), any());
  }
}
