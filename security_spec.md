# Security Specification for Khoriddari

## Data Invariants
1. A user can only read their own profile and private data.
2. Orders can only be created by authenticated users.
3. Once an order is placed, a customer cannot change its status (only admin).
4. Products and categories can be read by anyone but written by none (except admin).
5. User roles are immutable by the user themselves.

## The Dirty Dozen (Threat Vectors)
1. **Identity Spoofing**: Attempt to update someone else's user profile.
2. **Privilege Escalation**: Attempt to set `role: 'admin'` during registration.
3. **Data Poisoning**: Creating an order with a negative `totalAmount`.
4. **State Shortcutting**: Updating an order status from `pending` to `delivered` via client SDK.
5. **Orphaned Writes**: Creating an order for a `userId` that doesn't match the current user.
6. **Shadow Fields**: Adding extra fields to a product document to inject malicious content.
7. **Recursive Cost Attack**: Making deep nested queries or massive list requests.
8. **PII Leak**: Querying the `users` collection to get all emails.
9. **Timestamp Fraud**: Setting a `createdAt` date in the past or future.
10. **ID Poisoning**: Using a 1MB string as a document ID.
11. **Inventory Sabotage**: Attempting to decrement stock directly on a product.
12. **Cross-User Order View**: Attempting to list orders with a `where('userId', '!=', currentUid)` clause.

## Validation Helper Blueprint
Each entity write must be wrapped in an `isValid[Entity]()` helper.
- `isValidUser`: Checks keys, email format, and immutable role.
- `isValidOrder`: Checks totalAmount >= 0, status == 'pending' (on create), and valid items list.
