# Security Specification - Al Yousif Rent a Car

## 1. Data Invariants
- A `Car` must have an `ownerId` matching the creator's UID.
- A `Booking` must have a `customerId` matching the creator's UID.
- A `Booking` cannot be confirmed without `advancePaid` being true.
- Only verified users (`blueTick: true`) can create bookings.
- Users cannot change their own `role` or `blueTick` status.

## 2. The Dirty Dozen Payloads
1. **Identity Spoofing**: User A tries to create a car listing with User B's UID as `ownerId`.
2. **Privilege Escalation**: Customer tries to update their profile to set `role: 'admin'`.
3. **Ghost Verification**: Unverified user tries to set `blueTick: true` on their profile.
4. **Invalid Car Edit**: Owner B tries to update a car listing owned by Owner A.
5. **Unauthorized Booking Access**: Customer B tries to read details of a booking made by Customer A.
6. **Bypassing Advance Payment**: User tries to set booking status to `confirmed` without `advancePaid: true`.
7. **Resource Poisoning**: User tries to inject a 10MB string into the car `description`.
8. **Orphaned Booking**: User tries to book a car that doesn't exist in the system.
9. **Price Manipulation**: Customer tries to set a lower `totalAmount` in a booking than calculated.
10. **Admin Mimicry**: Non-admin user tries to modify global `settings`.
11. **Verification Bypass**: Customer tries to book a car while `cnicStatus` is still `pending`.
12. **Status Shortcutting**: User tries to move a booking from `pending` directly to `completed`.

## 3. Test Runner (Conceptual)
All above payloads must result in `PERMISSION_DENIED` via `firestore.rules`.
