# Design Document

## Overview

This design addresses a critical UI bug in the TTLock password management page where picker components are non-interactive. The root cause is that the picker components are styled with CSS that prevents user interaction, specifically the `pointer-events` or z-index issues, or the picker is not properly sized to receive click events.

The solution involves ensuring proper CSS styling for picker components to make them clickable and interactive while maintaining the existing visual design.

## Architecture

The fix will be implemented entirely in the Vue component's style section. No changes to the component logic or data structure are required, as the event handlers (`@change` events) are already properly configured.

### Component Structure

- **Template Layer**: Already correctly configured with picker components and event handlers
- **Script Layer**: Event handlers are functional and don't require changes
- **Style Layer**: Requires fixes to ensure pickers are interactive

## Components and Interfaces

### Affected Components

1. **Random Password Dialog Picker**

   - Component: `<picker>` for password type selection
   - Location: Inside `randomPwdPopup` uni-popup
   - Event Handler: `onRandomTypeChange`

2. **Custom Password Dialog Pickers**

   - Component: `<picker>` for password type selection
   - Event Handler: `onAddTypeChange`
   - Component: `<picker>` for add method selection
   - Event Handler: `onAddMethodChange`

3. **Edit Password Dialog Picker**
   - Component: `<picker>` for change method selection
   - Event Handler: `onChangeMethodChange`

### CSS Issues to Fix

The current CSS for `.picker` class likely has one or more of these issues:

1. Missing `cursor: pointer` to indicate clickability
2. Insufficient height/width causing click target to be too small
3. Potential z-index issues with overlapping elements
4. Missing `pointer-events: auto` if inherited `pointer-events: none`

## Data Models

No changes to data models required. The existing data structure is correct:

```javascript
// Existing structures remain unchanged
randomForm: {
  keyboardPwdTypeIndex: Number,
  keyboardPwdType: Number,
  // ... other fields
}

addForm: {
  keyboardPwdTypeIndex: Number,
  keyboardPwdType: Number,
  addMethodIndex: Number,
  addType: Number,
  // ... other fields
}

editForm: {
  changeMethodIndex: Number,
  changeType: Number,
  // ... other fields
}
```

## Correctness Properties

_A property is a characteristic or behavior that should hold true across all valid executions of a system-essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees._

### Property 1: Picker Clickability

_For any_ picker component in the TTLock password management dialogs, clicking on the picker should trigger the native picker selection interface.

**Validates: Requirements 1.1, 2.1, 2.3, 3.1**

### Property 2: Selection State Update

_For any_ picker selection change event, the corresponding form data should be updated with the selected value and index.

**Validates: Requirements 1.2, 2.2, 2.4, 3.2**

### Property 3: Conditional Field Display

_For any_ password type selection, when the type is changed to non-限期 (type !== 3), the end date field should be hidden or disabled.

**Validates: Requirements 1.3, 3.3**

### Property 4: Existing Functionality Preservation

_For any_ password management operation (list, create, update, delete), the operation should complete successfully with the same behavior as before the picker fix.

**Validates: Requirements 4.1, 4.2, 4.3, 4.4**

## Error Handling

No new error handling required. The existing validation and error handling logic remains unchanged:

- Password format validation (4-9 digits)
- Date range validation for 限期密码
- Network error handling for cloud function calls

## Testing Strategy

### Unit Tests

1. **Picker Rendering Test**

   - Verify picker components render with correct options
   - Verify picker displays current selection correctly

2. **Event Handler Tests**

   - Test `onRandomTypeChange` updates `randomForm` correctly
   - Test `onAddTypeChange` updates `addForm.keyboardPwdType` correctly
   - Test `onAddMethodChange` updates `addForm.addType` correctly
   - Test `onChangeMethodChange` updates `editForm.changeType` correctly

3. **Conditional Rendering Tests**
   - Test end date field visibility based on password type
   - Test date field enable/disable states

### Property-Based Tests

Property-based testing is not applicable for this UI bug fix as it involves user interaction testing rather than algorithmic correctness. Manual testing and UI automation tests are more appropriate.

### Manual Testing Checklist

1. **Random Password Dialog**

   - [ ] Click password type picker → dropdown appears
   - [ ] Select "单次密码" → form updates, end date hidden
   - [ ] Select "永久密码" → form updates, end date hidden
   - [ ] Select "限期密码" → form updates, end date shown

2. **Custom Password Dialog**

   - [ ] Click password type picker → dropdown appears
   - [ ] Select each type → form updates correctly
   - [ ] Click add method picker → dropdown appears
   - [ ] Select each method → form updates correctly

3. **Edit Password Dialog**

   - [ ] Click change method picker → dropdown appears
   - [ ] Select each method → form updates correctly
   - [ ] Edit 限期密码 → date fields editable
   - [ ] Edit non-限期密码 → date fields disabled with tip

4. **Regression Testing**
   - [ ] Password list loads correctly
   - [ ] Create random password works
   - [ ] Add custom password works
   - [ ] Edit password works
   - [ ] Delete password works
   - [ ] Delete all passwords works

### CSS Fix Implementation

The fix will modify the `.picker` and `.picker-value` CSS classes:

```css
/* Enhanced picker styles for interactivity */
.form-row .picker {
  flex: 1;
  height: 36px;
  border: 1px solid #d5dbdb;
  border-radius: 4px;
  display: flex;
  align-items: center;
  cursor: pointer; /* Add cursor pointer */
  background: #fff; /* Ensure background */
  position: relative; /* Ensure proper stacking */
  z-index: 1; /* Ensure above other elements */
}

.picker-value {
  padding: 0 10px;
  font-size: 14px;
  color: #2c3e50;
  width: 100%; /* Ensure full width for click target */
  pointer-events: none; /* Allow clicks to pass through to picker */
}
```

## Implementation Notes

1. The fix is CSS-only and doesn't require JavaScript changes
2. All event handlers are already properly configured
3. The data flow is correct; only the UI interaction was broken
4. Testing should focus on verifying picker interactivity across all three dialogs
5. Ensure the fix works on both H5 (web) and mobile platforms
