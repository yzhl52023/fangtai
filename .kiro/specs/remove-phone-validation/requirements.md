# Requirements Document

## Introduction

This feature modifies the phone number field handling across the order management system. The phone number field will be changed from a required field with validation to an optional "Contact Number" field without validation, providing more flexibility for order entry.

## Glossary

- **Contact Number**: A phone number or contact identifier for reaching the guest, which may be optional
- **Order System**: The fangtai order management system including new-order, edit-order, and op-order pages
- **Cloud Function**: The backend fangtai-manage cloud function that processes order data
- **Frontend Validation**: Client-side validation rules applied before submitting data
- **Backend Validation**: Server-side validation rules applied when processing data

## Requirements

### Requirement 1

**User Story:** As a hotel operator, I want the phone number field to be optional when creating or editing orders, so that I can process orders even when guest contact information is not available.

#### Acceptance Criteria

1. WHEN a user views the new-order page THEN the system SHALL display "联系号码" instead of "手机号"
2. WHEN a user views the edit-order page THEN the system SHALL display "联系号码" instead of "手机号"
3. WHEN a user views the op-order page THEN the system SHALL display "联系号码" instead of "手机号码"
4. WHEN a user submits an order with an empty contact number field THEN the system SHALL accept the submission without validation errors
5. WHEN a user submits an order with any text in the contact number field THEN the system SHALL accept the submission without format validation

### Requirement 2

**User Story:** As a hotel operator, I want the contact number field to not show a required indicator, so that I understand it is optional information.

#### Acceptance Criteria

1. WHEN a user views the new-order page contact number field THEN the system SHALL NOT display a red asterisk (\*) indicator
2. WHEN a user views the edit-order page contact number field THEN the system SHALL NOT display a red asterisk (\*) indicator
3. WHEN a user views the new-order page contact number label THEN the system SHALL NOT include the "required" CSS class
4. WHEN a user views the edit-order page contact number label THEN the system SHALL NOT include the "required" CSS class

### Requirement 3

**User Story:** As a developer, I want all phone number validation logic removed from the frontend, so that the system does not prevent order submission based on contact number format.

#### Acceptance Criteria

1. WHEN the new-order page validates form data THEN the system SHALL NOT check if the contact number field is empty
2. WHEN the new-order page validates form data THEN the system SHALL NOT apply regex pattern validation to the contact number field
3. WHEN the edit-order page validates form data THEN the system SHALL NOT check if the contact number field is empty
4. WHEN the edit-order page validates form data THEN the system SHALL NOT apply regex pattern validation to the contact number field
5. WHEN validation fails for other required fields THEN the system SHALL NOT display error messages related to contact number

### Requirement 4

**User Story:** As a developer, I want all phone number validation logic removed from the backend cloud function, so that orders can be processed regardless of contact number format or presence.

#### Acceptance Criteria

1. WHEN the fangtai-manage cloud function receives order data THEN the system SHALL NOT validate the phone_no field format
2. WHEN the fangtai-manage cloud function receives order data with empty phone_no THEN the system SHALL process the order successfully
3. WHEN the fangtai-manage cloud function receives order data with any phone_no value THEN the system SHALL store the value without validation
