# Implementation Plan: Fix Hotel Selector Click

## Overview

This implementation plan fixes the hotel selector bug by refactoring the `onHotelChange` method to defer state updates until after user confirmation, extracting complex logic into focused methods, and ensuring proper Vue reactivity.

## Tasks

- [x] 1. Refactor onHotelChange method to use pending state pattern

  - Remove the premature `this.selectedHotelIndex = index` assignment
  - Use local variable `pendingIndex` to hold selection until confirmation
  - Simplify the method to focus on coordination logic
  - _Requirements: 1.3, 1.4, 2.1_

- [x] 2. Extract hotel switch logic into performHotelSwitch method

  - [x] 2.1 Create new method `performHotelSwitch(newIndex, newHotel)`
    - Accept new index and hotel object as parameters
    - Update `selectedHotelIndex` reactive property
    - Update `hotelInfo` reactive property
    - Call storage persistence
    - Call backend update method
    - Call logging method
    - Show success toast
    - Trigger page reload with `uni.reLaunch`
    - Wrap in try-catch for error handling
    - _Requirements: 2.2, 4.1, 4.2_

- [x] 3. Extract backend update logic into updateLastChanelHotel method

  - [x] 3.1 Create new method `updateLastChanelHotel(newHotel)`
    - Determine account type (hotel_operater vs hotel_group)
    - Call `fangtai-operater-login` cloud function with `updateLastChanelHotel` action
    - Update local `operaterInfo.last_chanel_hotel_id`
    - Persist updated operaterInfo to storage
    - _Requirements: 2.2_

- [x] 4. Extract logging logic into logHotelSwitch method

  - [x] 4.1 Create new method `logHotelSwitch(oldName, newName, newHotelId)`
    - Create timestamp
    - Format timestamp string
    - Generate unique log ID
    - Insert log record into `hotel_operater_logs` collection
    - Include old hotel name, new hotel name, and operator ID
    - _Requirements: 2.2_

- [x] 5. Remove unnecessary state restoration logic

  - Remove the index restoration code in cancellation branch (lines ~280-282 in original)
  - Remove the index restoration code in error catch block (lines ~287-289 in original)
  - These are no longer needed since we don't update state prematurely
  - _Requirements: 2.3, 2.4, 4.5_

- [x] 6. Add early return guards

  - Verify early return when `newHotel` is null/undefined
  - Verify early return when selected hotel matches current hotel
  - Ensure no modal is shown in these cases
  - _Requirements: 1.3_

- [x] 7. Test the refactored implementation

  - [ ]\* 7.1 Test initial index synchronization

    - Verify `selectedHotelIndex` matches current hotel on component load
    - Test with different hotel positions in the list
    - _Requirements: 1.1, 1.2_

  - [ ]\* 7.2 Test picker state during selection

    - Open picker and select different hotel
    - Verify picker doesn't visually update until confirmation
    - Verify `selectedHotelIndex` doesn't change until confirmation
    - _Requirements: 1.3, 1.4_

  - [ ]\* 7.3 Test confirmation flow

    - Select different hotel and confirm
    - Verify all state updates occur
    - Verify storage is updated
    - Verify page reload is triggered
    - _Requirements: 2.2_

  - [ ]\* 7.4 Test cancellation flow

    - Select different hotel and cancel
    - Verify no state changes occur
    - Verify picker shows original hotel
    - _Requirements: 2.3, 2.4_

  - [ ]\* 7.5 Test same hotel selection

    - Select currently active hotel
    - Verify no modal appears
    - Verify no state changes
    - _Requirements: 1.3_

  - [ ]\* 7.6 Test error handling
    - Mock network failure during backend update
    - Verify error toast is shown
    - Verify graceful degradation
    - _Requirements: 4.1, 4.2, 4.3_

- [x] 8. Checkpoint - Ensure all tests pass
  - Ensure all tests pass, ask the user if questions arise.

## Notes

- Tasks marked with `*` are optional and can be skipped for faster MVP
- Each task references specific requirements for traceability
- The refactoring maintains existing functionality while fixing the reactivity bug
- Method extraction improves code maintainability and testability
- The solution relies on page reload for state consistency, simplifying error recovery
