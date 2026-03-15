# Design Document

## Overview

This design document outlines the changes needed to convert the phone number field from a required, validated field to an optional "Contact Number" field across the order management system. The changes affect three Vue.js frontend pages (new-order.vue, edit-order.vue, op-order.vue) and the fangtai-manage cloud function.

## Architecture

The system follows a client-server architecture:

- **Frontend Layer**: Vue.js pages that handle user input and display
- **Backend Layer**: UniCloud cloud functions that process and store data
- **Data Layer**: Database schema (no changes required)

### Component Interaction

```
User Input → Vue Page (new-order/edit-order) → Validation (removed) → Cloud Function → Database
                                                                              ↓
User View ← Vue Page (op-order) ← Data Retrieval ← Cloud Function ← Database
```

## Components and Interfaces

### Frontend Components

#### 1. new-order.vue

- **Location**: `pages/fangtai/new-order.vue`
- **Changes**:
  - Update label text from "手机号" to "联系号码"
  - Remove required indicator (red asterisk and "required" class)
  - Remove phone number validation in `submitOrder()` method
  - Keep the field binding to `orderForm.phone`

#### 2. edit-order.vue

- **Location**: `pages/fangtai/edit-order.vue`
- **Changes**:
  - Update label text from "手机号" to "联系号码"
  - Remove required indicator (red asterisk and "required" class)
  - Remove phone number validation in `updateOrder()` method
  - Keep the field binding to `orderForm.phone`

#### 3. op-order.vue

- **Location**: `pages/fangtai/op-order.vue`
- **Changes**:
  - Update display label from "手机号" or "手机号码" to "联系号码"
  - No validation changes needed (read-only display)

### Backend Components

#### fangtai-manage Cloud Function

- **Location**: `uniCloud-aliyun/cloudfunctions/fangtai-manage/index.js`
- **Changes**:
  - Remove any phone_no field validation logic
  - Allow empty or any format for phone_no field
  - Maintain existing search functionality (no changes needed)

## Data Models

No database schema changes are required. The existing `phone_no` field in the `fangtai_ord` table will continue to store contact numbers, but without validation constraints.

### Existing Field

```javascript
{
  phone_no: String // Optional, no format validation
}
```

## Correctness Properties

_A property is a characteristic or behavior that should hold true across all valid executions of a system-essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees._

### Property 1: Label text consistency

_For any_ order page (new-order, edit-order, op-order), the contact number field label should display "联系号码" and not "手机号" or "手机号码"
**Validates: Requirements 1.1, 1.2, 1.3**

### Property 2: Optional field indicator removal

_For any_ order entry page (new-order, edit-order), the contact number field should not display a required indicator (red asterisk or "required" CSS class)
**Validates: Requirements 2.1, 2.2, 2.3, 2.4**

### Property 3: Empty field acceptance

_For any_ order submission with an empty contact number field, the system should accept and process the order without validation errors
**Validates: Requirements 1.4, 3.1, 3.3, 4.2**

### Property 4: Format validation removal

_For any_ contact number value (including non-numeric characters, wrong length, or any format), the system should accept and store the value without format validation
**Validates: Requirements 1.5, 3.2, 3.4, 4.1, 4.3**

## Error Handling

Since validation is being removed, there are no new error conditions to handle. The system should:

1. Accept any value (including empty) for the contact number field
2. Store the value as-is in the database
3. Display the value as-is in the order detail view

## Testing Strategy

### Unit Testing

Unit tests should verify:

1. **Label Text**: Verify that the label text is "联系号码" in all three pages
2. **Required Indicator**: Verify that no required indicator is present in new-order and edit-order pages
3. **Data Binding**: Verify that the field correctly binds to `orderForm.phone` and displays stored values

### Property-Based Testing

Property-based tests should verify the correctness properties defined above:

1. **Property 1 Test**: Generate random page renders and verify label text is always "联系号码"
2. **Property 2 Test**: Generate random page renders and verify no required indicators are present
3. **Property 3 Test**: Generate random order submissions with empty contact numbers and verify all are accepted
4. **Property 4 Test**: Generate random contact number values (various formats, lengths, characters) and verify all are accepted and stored correctly

### Testing Framework

- **Frontend**: Use the existing Vue test framework
- **Backend**: Use the existing UniCloud test framework
- **Property Testing**: Use fast-check library for JavaScript property-based testing
- **Test Iterations**: Configure each property test to run a minimum of 100 iterations

### Test Tagging

Each property-based test must be tagged with:

```javascript
// Feature: remove-phone-validation, Property 1: Label text consistency
```

## Implementation Notes

1. **Backward Compatibility**: Existing orders with phone numbers will continue to display correctly
2. **Search Functionality**: The existing search by phone number functionality should remain unchanged
3. **Database**: No migration needed; the phone_no field already supports optional values
4. **UI Consistency**: Ensure the "联系号码" label is used consistently across all pages
5. **Validation Removal**: Remove both empty-check and regex validation for the phone field
