# Design Document: Fix Hotel Selector Click

## Overview

This design addresses multiple critical bugs in the hotel selector component where the picker's visual state becomes desynchronized from the actual hotel context.

### Root Causes Identified

1. **Premature State Update**: `selectedHotelIndex` is updated immediately (line 332) before user confirmation
2. **Async Callback Reactivity**: State restoration in `uni.showModal` callbacks doesn't trigger Vue reactivity properly
3. **Early Return After Modification**: Logic returns early (line 336) after state has been changed
4. **Data Type Inconsistencies**: Index and hotel_id types may not match
5. **Missing Data Validation**: No validation of hotelList structure or hotel_id matching

### Solution Strategy

The solution involves:

1. **Defer State Updates**: Use temporary variable, only update after confirmation
2. **Add Data Validation**: Validate all data before processing
3. **Ensure Type Consistency**: Convert and validate data types
4. **Simplify Error Handling**: Remove unnecessary state restoration
5. **Add Defensive Programming**: Handle edge cases and invalid data

## Architecture

The hotel selector follows a confirmation-based state management pattern:

1. **Initial State**: Component loads with current hotel from local storage
2. **Selection Trigger**: User opens picker and selects a hotel
3. **Pending State**: Selection is held in temporary variable (not committed to reactive state)
4. **Confirmation**: Modal asks user to confirm
5. **State Commit**: Only on confirmation, update reactive state and persist to storage
6. **Cancellation/Error Recovery**: Discard pending state, maintain original reactive state

### Component State Flow

```
[Load from Storage] → [Initialize selectedHotelIndex]
                              ↓
                    [User Opens Picker]
                              ↓
                    [User Selects Hotel]
                              ↓
                    [Store in pendingIndex] (temporary, non-reactive)
                              ↓
                    [Show Confirmation Modal]
                              ↓
                 ┌────────────┴────────────┐
                 ↓                         ↓
          [User Confirms]           [User Cancels]
                 ↓                         ↓
    [Update selectedHotelIndex]    [Discard pendingIndex]
    [Update hotelInfo]             [Keep original state]
    [Persist to Storage]                  ↓
    [Reload Page]                  [No state change]
```

## Components and Interfaces

### Data Properties

```javascript
data() {
  return {
    hotelInfo: {},              // Current hotel object
    operaterInfo: {},           // Current operator object
    hotelList: [],              // Array of available hotels
    selectedHotelIndex: 0,      // Reactive: current hotel index in picker
    // ... other properties
  }
}
```

### Key Methods

#### `onHotelChange(e)`

**Current Implementation Issues:**

- Updates `selectedHotelIndex` immediately (line 232)
- Tries to restore index in async callback (doesn't trigger reactivity properly)
- Visual state becomes inconsistent

**Proposed Implementation:**

```javascript
async onHotelChange(e) {
  const pendingIndex = e.detail.value  // Don't update reactive state yet
  const newHotel = this.hotelList[pendingIndex]

  // Early return if same hotel
  if (!newHotel || newHotel.hotel_id === this.hotelInfo.hotel_id) {
    return
  }

  // Show confirmation modal
  uni.showModal({
    title: '切换酒店',
    content: `确认切换到"${newHotel.name}"？`,
    success: async (res) => {
      if (res.confirm) {
        // User confirmed - now update reactive state
        await this.performHotelSwitch(pendingIndex, newHotel)
      }
      // User cancelled - do nothing, picker will stay at original index
    }
  })
}
```

#### `performHotelSwitch(newIndex, newHotel)` (New Method)

Extracted logic for performing the actual hotel switch:

```javascript
async performHotelSwitch(newIndex, newHotel) {
  try {
    const oldHotelName = this.hotelInfo.name

    // Update reactive state
    this.selectedHotelIndex = newIndex
    this.hotelInfo = newHotel

    // Persist to storage
    uni.setStorageSync('fangtai_hotel', newHotel)

    // Update backend
    await this.updateLastChanelHotel(newHotel)

    // Log the change
    await this.logHotelSwitch(oldHotelName, newHotel.name, newHotel.hotel_id)

    // Show success and reload
    uni.showToast({ title: '已切换到' + newHotel.name, icon: 'success' })
    setTimeout(() => {
      uni.reLaunch({ url: '/pages/fangtai/index' })
    }, 500)

  } catch (e) {
    console.error('切换酒店失败:', e)
    uni.showToast({ title: '切换失败', icon: 'none' })
    // State was already updated, but page will reload anyway
    // If we want to recover without reload, we'd need to restore state here
  }
}
```

#### `updateLastChanelHotel(newHotel)` (New Method)

Extracted backend update logic:

```javascript
async updateLastChanelHotel(newHotel) {
  const accountType = this.operaterInfo.is_group_admin
    ? 'hotel_group'
    : 'hotel_operater'

  await uniCloud.callFunction({
    name: 'fangtai-operater-login',
    data: {
      action: 'updateLastChanelHotel',
      account_type: accountType,
      operater_id: this.operaterInfo.operater_id,
      group_id: this.operaterInfo.group_id,
      hotel_id: newHotel.hotel_id,
    },
  })

  // Update local operater info
  this.operaterInfo.last_chanel_hotel_id = newHotel.hotel_id
  uni.setStorageSync('fangtai_operater', this.operaterInfo)
}
```

#### `logHotelSwitch(oldName, newName, newHotelId)` (New Method)

Extracted logging logic:

```javascript
async logHotelSwitch(oldName, newName, newHotelId) {
  const db = uniCloud.database()
  const now = Date.now()

  const formatTimeStr = (timestamp) => {
    const date = new Date(timestamp)
    return date.toLocaleString('zh-CN', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false,
    }).replace(/\//g, '-')
  }

  await db.collection('hotel_operater_logs').add({
    logs_id: 'LOG_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9),
    logs_time: now,
    hotel_id: newHotelId,
    logs_time_str: formatTimeStr(now),
    operater_id: this.operaterInfo.operater_id,
    action: '切换酒店',
    detail: {
      remark: `从"${oldName}"切换到"${newName}"`,
    },
  })
}
```

## Data Models

### Hotel Object

```javascript
{
  hotel_id: String,    // Unique identifier
  name: String,        // Display name
  // ... other hotel properties
}
```

### Operator Object

```javascript
{
  operater_id: String,           // Unique identifier
  name: String,                  // Display name
  is_group_admin: Boolean,       // Account type flag
  group_id: String,              // Group identifier (if applicable)
  last_chanel_hotel_id: String,  // Last selected hotel
  // ... other operator properties
}
```

## Correctness Properties

_A property is a characteristic or behavior that should hold true across all valid executions of a system—essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees._

### Property 1: Index Synchronization

_For any_ hotel selection operation, the `selectedHotelIndex` should always correspond to the `hotelInfo.hotel_id` in the `hotelList` array.

**Validates: Requirements 1.1, 1.2, 1.5**

### Property 2: State Immutability During Pending Selection

_For any_ picker selection event that has not been confirmed, the reactive state (`selectedHotelIndex` and `hotelInfo`) should remain unchanged from their values before the picker was opened.

**Validates: Requirements 1.3, 1.4, 2.4**

### Property 3: Confirmation Atomicity

_For any_ confirmed hotel switch, either all state updates succeed (reactive state, local storage, backend, logs) or none of them persist beyond the page reload.

**Validates: Requirements 2.2, 4.1, 4.2**

### Property 4: Cancellation Idempotence

_For any_ cancelled hotel selection, the system state after cancellation should be identical to the state before the picker was opened.

**Validates: Requirements 2.3, 2.4, 4.5**

### Property 5: Picker Display Consistency

_For any_ value of `selectedHotelIndex`, the picker component should display the hotel name at that index in the `hotelList` array.

**Validates: Requirements 3.1, 3.4, 3.5**

### Property 6: Error Recovery Completeness

_For any_ failed hotel switch operation, the picker display should revert to showing the hotel that matches the current `hotelInfo.hotel_id`.

**Validates: Requirements 3.2, 3.3, 4.4**

## Error Handling

### Error Scenarios

1. **Network Failure During Backend Update**

   - Catch exception in `updateLastChanelHotel`
   - Log error to console
   - Continue with page reload (local state is already updated)
   - User will see new hotel on reload

2. **Network Failure During Logging**

   - Catch exception in `logHotelSwitch`
   - Log error to console
   - Continue with page reload (logging is non-critical)

3. **Invalid Hotel Selection**

   - Early return if `newHotel` is null/undefined
   - Early return if selected hotel matches current hotel
   - No state changes occur

4. **Storage Failure**
   - Wrapped in try-catch in `performHotelSwitch`
   - Show error toast
   - State may be inconsistent, but page reload will fix it

### Error Recovery Strategy

Since the implementation uses `uni.reLaunch()` after successful switch, the page reloads completely. This means:

- Any partial state updates are discarded
- Fresh state is loaded from storage on next render
- Inconsistencies are automatically resolved

For cancellation and early returns, no state changes occur, so no recovery is needed.

## Testing Strategy

### Unit Tests

1. **Test: Initial index calculation**

   - Given: `hotelList` with 3 hotels, `hotelInfo` with `hotel_id` matching index 1
   - When: Component created
   - Then: `selectedHotelIndex` should be 1

2. **Test: Same hotel selection**

   - Given: Current hotel at index 0
   - When: User selects index 0 from picker
   - Then: No modal shown, no state changes

3. **Test: Null hotel selection**

   - Given: `hotelList` with invalid entry at index 2
   - When: User selects index 2
   - Then: No modal shown, no state changes

4. **Test: Confirmation modal content**

   - Given: Current hotel "Hotel A", user selects "Hotel B"
   - When: Picker change event fires
   - Then: Modal shows "确认切换到"Hotel B"？"

5. **Test: Method extraction**
   - Given: New extracted methods exist
   - When: Called with valid parameters
   - Then: Each method performs its specific responsibility

### Property-Based Tests

Property-based testing is not ideal for this UI component due to:

- Heavy reliance on uni-app native APIs (uni.showModal, uni.setStorageSync, etc.)
- Async operations with side effects (storage, network, page navigation)
- Modal interactions that require user input simulation

Instead, we rely on:

- **Unit tests** for logic validation
- **Integration tests** for end-to-end flows
- **Manual testing** for UI behavior verification

### Integration Tests

1. **Test: Complete confirmation flow**

   - Simulate picker selection
   - Simulate modal confirmation
   - Verify all state updates
   - Verify storage updates
   - Verify page reload triggered

2. **Test: Complete cancellation flow**

   - Simulate picker selection
   - Simulate modal cancellation
   - Verify no state changes
   - Verify picker shows original hotel

3. **Test: Error during backend update**
   - Mock `uniCloud.callFunction` to throw error
   - Simulate picker selection and confirmation
   - Verify error handling
   - Verify page still reloads

### Manual Testing Checklist

- [ ] Open picker, select different hotel, confirm → hotel switches
- [ ] Open picker, select different hotel, cancel → hotel stays same
- [ ] Open picker, select same hotel → no modal appears
- [ ] Switch hotel successfully → page reloads to index
- [ ] Switch hotel with network error → error toast shown
- [ ] Picker always shows currently active hotel name
- [ ] After cancellation, picker immediately shows original hotel
- [ ] Multiple rapid selections → only last confirmed selection applies

## Implementation Notes

### Key Changes Summary

1. **Remove premature state update**: Don't update `selectedHotelIndex` at the start of `onHotelChange`
2. **Use local variable**: Store pending selection in `pendingIndex` (function-scoped)
3. **Extract methods**: Break down monolithic `onHotelChange` into focused methods
4. **Simplify error handling**: Remove manual index restoration (not needed if we don't update prematurely)
5. **Rely on page reload**: Let `uni.reLaunch()` handle state consistency

### Vue Reactivity Considerations

- `selectedHotelIndex` is a reactive data property
- Updating it triggers re-render of picker component
- Must only update after user confirmation
- No need for `$forceUpdate()` or `$nextTick()` if we follow proper update timing

### Uni-app Picker Behavior

- The `:value` prop controls which item is selected
- When `:value` changes, picker display updates automatically
- The `@change` event fires when user confirms selection in picker UI
- The event payload `e.detail.value` contains the selected index
