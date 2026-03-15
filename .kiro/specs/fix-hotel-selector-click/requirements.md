# Requirements Document

## Introduction

This specification addresses a critical bug in the hotel selector component (FangtaiNavHeader.vue) where users can open the picker dropdown and see hotel options, but selections are not properly applied. The picker appears to change visually but the actual hotel context does not switch, and the display may revert unexpectedly.

## Root Cause Analysis

After comprehensive analysis, the following issues have been identified:

### Primary Issues

1. **Premature State Update**: `selectedHotelIndex` is updated immediately when picker changes (line 332), before user confirmation
2. **Async Callback Reactivity**: State restoration in `uni.showModal` callbacks may not trigger Vue reactivity
3. **Early Return After State Change**: Logic returns early (line 336) after state has already been modified

### Secondary Issues

4. **Data Type Mismatch**: Index values may be strings instead of numbers
5. **Storage Synchronization**: Local storage updates may fail silently
6. **Index Calculation Errors**: `hotel_id` matching may fail due to type inconsistencies
7. **Platform-Specific Behavior**: H5 picker behavior differs from native platforms
8. **Event Handling**: Potential event bubbling or propagation issues

### Edge Cases

9. **Empty or Invalid Data**: `hotelList` may contain invalid entries
10. **Missing Fields**: Hotel objects may lack required `name` or `hotel_id` fields
11. **Concurrent Updates**: Multiple rapid selections may cause race conditions

## Glossary

- **Hotel_Selector**: The dropdown picker component that allows users to switch between multiple hotels
- **Selected_Hotel_Index**: The zero-based index representing which hotel is currently selected in the hotel list
- **Hotel_Context**: The currently active hotel stored in local storage and component state
- **Picker_Component**: The uni-app native picker UI element
- **Confirmation_Modal**: The modal dialog that asks users to confirm hotel switching

## Requirements

### Requirement 1: Hotel Selection State Management

**User Story:** As a hotel operator with access to multiple hotels, I want the hotel selector to properly manage selection state, so that the picker accurately reflects my current hotel and responds correctly to my selections.

#### Acceptance Criteria

1. WHEN the component initializes THEN the Hotel_Selector SHALL display the currently active hotel name
2. WHEN the component initializes THEN the Selected_Hotel_Index SHALL be set to match the current Hotel_Context
3. WHEN a user opens the picker dropdown THEN the Selected_Hotel_Index SHALL remain unchanged until confirmation
4. WHEN a user selects a different hotel from the picker THEN the picker SHALL not visually update until the user confirms the change
5. WHEN the Hotel_Context changes THEN the Selected_Hotel_Index SHALL be updated to reflect the new hotel

### Requirement 2: Hotel Selection Confirmation Flow

**User Story:** As a hotel operator, I want to confirm hotel switches before they take effect, so that I don't accidentally switch hotels and lose my current work context.

#### Acceptance Criteria

1. WHEN a user selects a hotel from the picker THEN the System SHALL display a Confirmation_Modal
2. WHEN a user confirms the hotel switch THEN the System SHALL update the Hotel_Context to the newly selected hotel
3. WHEN a user cancels the hotel switch THEN the System SHALL maintain the current Hotel_Context
4. WHEN a user cancels the hotel switch THEN the Selected_Hotel_Index SHALL remain at the original value
5. WHEN a hotel switch fails THEN the System SHALL restore the Selected_Hotel_Index to the original value

### Requirement 3: Picker Reactivity and Visual Feedback

**User Story:** As a hotel operator, I want the hotel selector picker to respond correctly to my interactions, so that I can see which hotel is selected and trust that the UI reflects the actual state.

#### Acceptance Criteria

1. WHEN the Selected_Hotel_Index changes THEN the Picker_Component SHALL update its display to show the corresponding hotel name
2. WHEN a user cancels a hotel selection THEN the Picker_Component SHALL immediately revert to showing the original hotel
3. WHEN a hotel switch fails THEN the Picker_Component SHALL immediately revert to showing the original hotel
4. WHEN the component re-renders THEN the Picker_Component SHALL display the hotel corresponding to the current Selected_Hotel_Index
5. WHEN the Selected_Hotel_Index is updated programmatically THEN Vue's reactivity system SHALL trigger a re-render of the Picker_Component

### Requirement 4: Error Handling and Recovery

**User Story:** As a hotel operator, I want the hotel selector to handle errors gracefully, so that failed hotel switches don't leave the UI in an inconsistent state.

#### Acceptance Criteria

1. IF a hotel switch operation fails THEN the System SHALL restore the original Hotel_Context
2. IF a hotel switch operation fails THEN the System SHALL restore the original Selected_Hotel_Index
3. IF a hotel switch operation fails THEN the System SHALL display an error message to the user
4. WHEN recovering from an error THEN the Picker_Component SHALL reflect the restored state
5. WHEN the user cancels a modal THEN the System SHALL treat it as a no-op and maintain all original state

### Requirement 5: Data Integrity and Validation

**User Story:** As a hotel operator, I want the hotel selector to validate data properly, so that I don't encounter errors due to data inconsistencies.

#### Acceptance Criteria

1. WHEN initializing the component THEN the System SHALL validate that hotelList contains valid hotel objects
2. WHEN initializing the component THEN the System SHALL validate that each hotel has required fields (hotel_id, name)
3. WHEN calculating the initial index THEN the System SHALL ensure hotel_id types match between hotelInfo and hotelList
4. WHEN updating selectedHotelIndex THEN the System SHALL ensure the value is a Number type
5. WHEN storing data to local storage THEN the System SHALL verify the write operation succeeded

### Requirement 6: Platform Compatibility

**User Story:** As a hotel operator using different platforms, I want the hotel selector to work consistently across H5, iOS, and Android, so that I have a reliable experience regardless of platform.

#### Acceptance Criteria

1. WHEN running on H5 platform THEN the Picker_Component SHALL behave identically to native platforms
2. WHEN running on any platform THEN the @change event SHALL fire correctly with proper event data
3. WHEN running on any platform THEN the :value binding SHALL correctly control the selected item
4. WHEN the component renders THEN the picker SHALL display hotel names correctly on all platforms
5. WHEN user interactions occur THEN event handlers SHALL execute properly on all platforms
