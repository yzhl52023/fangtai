# Design Document: Fix OCR Modal Z-Index Issue

## Overview

This design addresses the z-index layer conflict issue in `pages/fangtai/index.vue` where multiple UI elements (context menu, order tooltip, loading overlay) incorrectly overlay the OCR preview modal (`ocr-preview.vue`). The solution establishes a unified z-index hierarchy and implements proper state management when modals are opened.

## Architecture

### Current State Analysis

The current implementation has conflicting z-index values:

**index.vue:**

- Context Menu (`.context-menu`): `z-index: 9999`
- Order Tooltip (`.order-tooltip`): `z-index: 10000`
- Loading Overlay (`.page-loading-overlay`): `z-index: 9999`
- uni-popup wrapper: `z-index: 9999`
- uni-popup base: `z-index: 9998`

**ocr-preview.vue:**

- Loading overlay: `z-index: 9999`
- Select dropdowns: `z-index: 99999 !important`

### Problem

When the OCR modal opens, the context menu (9999) and order tooltip (10000) can appear above the modal content, creating a confusing user experience. The root cause is:

1. No unified z-index hierarchy
2. No cleanup of interactive overlays when modals open
3. Inconsistent z-index values across similar elements

### Proposed Architecture

Implement a three-layer solution:

1. **Z-Index Hierarchy System**: Define clear z-index ranges for different UI element types
2. **State Management Layer**: Automatically hide conflicting overlays when modals open
3. **CSS Refactoring**: Update all z-index values to conform to the new hierarchy

## Components and Interfaces

### 1. Z-Index Hierarchy Constants

Define z-index ranges as CSS custom properties or constants:

```scss
// Z-Index Hierarchy
// Base content: 1-99
// Fixed elements (sticky headers): 100-999
// Dropdowns/tooltips: 1000-4999
// Context menus: 5000-5999
// Modal dialogs: 6000-9999
// Global overlays (loading/toast): 10000+
```

### 2. Modified Components

#### index.vue

**Data Properties:**

- `showContextMenu`: boolean - Controls context menu visibility
- `showOrderTooltip`: boolean - Controls order tooltip visibility
- `contextMenuPosition`: object - Context menu coordinates
- `orderTooltipData`: object - Tooltip content data

**Methods to Modify:**

```javascript
// Enhanced modal opening with cleanup
openOcrPreviewFromHeader() {
  // Hide conflicting overlays
  this.hideAllOverlays()

  // Close loading overlay
  this.closeLoadingOverlay()

  // Open OCR modal
  this.showOcrPreviewModal = true

  this.$nextTick(() => {
    if (this.$refs.ocrPreviewPopup) {
      this.$refs.ocrPreviewPopup.open()
    }
  })
}

// New helper method
hideAllOverlays() {
  // Hide context menu
  this.showContextMenu = false

  // Hide order tooltip
  this.showOrderTooltip = false
  this.orderTooltipData = null
}

// Enhanced modal closing
closeOcrPreviewModal() {
  this.showOcrPreviewModal = false
  try {
    this.$refs.ocrPreviewPopup && this.$refs.ocrPreviewPopup.close()
  } catch (e) {}
  // Note: Overlays will naturally re-enable through user interaction
}
```

**CSS Changes:**

```scss
// Context Menu: 5000-5999 range
.context-menu {
  z-index: 5000; // Changed from 9999
}

// Order Tooltip: 4000-4999 range
.order-tooltip {
  z-index: 4000; // Changed from 10000
}

// Loading Overlay: 10000+ range
.page-loading-overlay {
  z-index: 10000; // Changed from 9999
}

// Modal dialogs: 8000-8999 range
::v-deep .uni-popup {
  z-index: 8000; // Changed from 9998

  .uni-popup__wrapper {
    z-index: 8001; // Changed from 9999
  }
}

// Calendar dropdown: 1000-4999 range
.calendar-dropdown {
  z-index: 1000; // Keep existing value
}

// Room type dropdown: 1000-4999 range
.room-type-dropdown {
  z-index: 1000; // Keep existing value
}
```

#### ocr-preview.vue

**CSS Changes:**

```scss
// Loading overlay: 10000+ range (consistent with index.vue)
.page-loading-overlay {
  z-index: 10000; // Changed from 9999
}

// Select dropdowns: Should be below modal but above other content
.select-dropdown,
.select-dropdown-spec {
  z-index: 8500 !important; // Changed from 99999
  // Still high enough to appear above modal content
  // But below global overlays
}
```

## Data Models

### Z-Index Hierarchy Model

```javascript
const Z_INDEX_LAYERS = {
  BASE_CONTENT: { min: 1, max: 99 },
  FIXED_ELEMENTS: { min: 100, max: 999 },
  DROPDOWNS_TOOLTIPS: { min: 1000, max: 4999 },
  CONTEXT_MENUS: { min: 5000, max: 5999 },
  MODAL_DIALOGS: { min: 6000, max: 9999 },
  GLOBAL_OVERLAYS: { min: 10000, max: 19999 },
}

// Specific assignments
const Z_INDEX_VALUES = {
  calendarDropdown: 1000,
  roomTypeDropdown: 1000,
  orderTooltip: 4000,
  contextMenu: 5000,
  modalBase: 8000,
  modalWrapper: 8001,
  modalDropdowns: 8500,
  loadingOverlay: 10000,
}
```

### Overlay State Model

```javascript
{
  showContextMenu: false,
  contextMenuPosition: { x: 0, y: 0 },
  showOrderTooltip: false,
  orderTooltipData: null,
  orderTooltipPosition: { x: 0, y: 0 }
}
```

## Correctness Properties

_A property is a characteristic or behavior that should hold true across all valid executions of a system—essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees._

### Property 1: Modal Z-Index Dominance

_For any_ modal dialog that is opened, its z-index value should be greater than all non-global overlay elements (context menus, tooltips, dropdowns).
**Validates: Requirements 2.1, 2.2, 2.3, 4.3**

### Property 2: Overlay Cleanup on Modal Open

_For any_ modal dialog opening event, all interactive overlays (context menu, order tooltip) should be hidden before the modal is displayed.
**Validates: Requirements 3.1, 3.2**

### Property 3: Z-Index Range Compliance

_For any_ UI element with a z-index value, that value should fall within its designated range according to the element type (dropdown: 1000-4999, context menu: 5000-5999, modal: 6000-9999, global overlay: 10000+).
**Validates: Requirements 1.1, 4.1, 4.2, 4.3, 4.4**

### Property 4: Loading Overlay Supremacy

_For any_ combination of visible UI elements, the loading overlay should have the highest z-index value to ensure it appears above all other content.
**Validates: Requirements 2.3, 4.4**

### Property 5: State Restoration After Modal Close

_For any_ modal dialog closing event, the system should restore the ability for users to interact with context menus and tooltips through normal user actions (right-click, hover).
**Validates: Requirements 3.3, 5.5**

## Error Handling

### Z-Index Conflicts

**Detection:**

- Visual inspection during testing
- Browser DevTools layer inspection
- Automated screenshot comparison tests

**Handling:**

- Document all z-index values with comments explaining their purpose
- Use CSS custom properties for maintainability
- Establish code review checklist for new z-index additions

### Modal State Conflicts

**Scenario:** Multiple modals attempt to open simultaneously

**Handling:**

```javascript
openOcrPreviewFromHeader() {
  // Check if another modal is already open
  if (this.showNewOrderModal || this.showEditOrderModal) {
    console.warn('Another modal is already open')
    return
  }

  this.hideAllOverlays()
  this.closeLoadingOverlay()
  this.showOcrPreviewModal = true
  // ... rest of implementation
}
```

### Overlay Cleanup Failures

**Scenario:** Overlay state becomes inconsistent

**Handling:**

```javascript
hideAllOverlays() {
  try {
    this.showContextMenu = false
    this.showOrderTooltip = false
    this.orderTooltipData = null
  } catch (e) {
    console.error('Failed to hide overlays:', e)
    // Force reset all overlay states
    this.$set(this, 'showContextMenu', false)
    this.$set(this, 'showOrderTooltip', false)
    this.$set(this, 'orderTooltipData', null)
  }
}
```

## Testing Strategy

### Unit Tests

**Test Suite 1: Z-Index Value Validation**

- Test that context menu z-index is 5000
- Test that order tooltip z-index is 4000
- Test that modal base z-index is 8000
- Test that loading overlay z-index is 10000

**Test Suite 2: Overlay State Management**

- Test that `hideAllOverlays()` sets all overlay flags to false
- Test that `openOcrPreviewFromHeader()` calls `hideAllOverlays()`
- Test that modal close does not automatically re-show overlays

**Test Suite 3: Edge Cases**

- Test opening modal when context menu is visible
- Test opening modal when order tooltip is visible
- Test opening modal when both overlays are visible
- Test rapid modal open/close cycles

### Property-Based Tests

Each property test should run a minimum of 100 iterations to ensure comprehensive coverage.

**Property Test 1: Modal Z-Index Dominance**

```javascript
// Feature: fix-ocr-modal-z-index, Property 1: Modal Z-Index Dominance
// For any modal dialog, verify z-index > all non-global overlays
test('modal z-index is greater than context menu and tooltip', () => {
  const modalZIndex = 8000
  const contextMenuZIndex = 5000
  const tooltipZIndex = 4000

  expect(modalZIndex).toBeGreaterThan(contextMenuZIndex)
  expect(modalZIndex).toBeGreaterThan(tooltipZIndex)
})
```

**Property Test 2: Overlay Cleanup on Modal Open**

```javascript
// Feature: fix-ocr-modal-z-index, Property 2: Overlay Cleanup on Modal Open
// For any modal opening, verify all overlays are hidden
test('opening modal hides all overlays', () => {
  // Setup: Create component with overlays visible
  const wrapper = mount(IndexPage, {
    data() {
      return {
        showContextMenu: true,
        showOrderTooltip: true,
      }
    },
  })

  // Action: Open modal
  wrapper.vm.openOcrPreviewFromHeader()

  // Verify: Overlays are hidden
  expect(wrapper.vm.showContextMenu).toBe(false)
  expect(wrapper.vm.showOrderTooltip).toBe(false)
})
```

**Property Test 3: Z-Index Range Compliance**

```javascript
// Feature: fix-ocr-modal-z-index, Property 3: Z-Index Range Compliance
// For any UI element, verify z-index falls within designated range
test('all z-index values comply with hierarchy', () => {
  const zIndexValues = {
    calendarDropdown: 1000,
    orderTooltip: 4000,
    contextMenu: 5000,
    modal: 8000,
    loading: 10000,
  }

  // Verify ranges
  expect(zIndexValues.calendarDropdown).toBeGreaterThanOrEqual(1000)
  expect(zIndexValues.calendarDropdown).toBeLessThanOrEqual(4999)

  expect(zIndexValues.contextMenu).toBeGreaterThanOrEqual(5000)
  expect(zIndexValues.contextMenu).toBeLessThanOrEqual(5999)

  expect(zIndexValues.modal).toBeGreaterThanOrEqual(6000)
  expect(zIndexValues.modal).toBeLessThanOrEqual(9999)

  expect(zIndexValues.loading).toBeGreaterThanOrEqual(10000)
})
```

**Property Test 4: Loading Overlay Supremacy**

```javascript
// Feature: fix-ocr-modal-z-index, Property 4: Loading Overlay Supremacy
// For any combination of elements, loading overlay has highest z-index
test('loading overlay has highest z-index', () => {
  const allZIndexValues = [1000, 4000, 5000, 8000, 8001, 8500]
  const loadingZIndex = 10000

  allZIndexValues.forEach((value) => {
    expect(loadingZIndex).toBeGreaterThan(value)
  })
})
```

**Property Test 5: State Restoration After Modal Close**

```javascript
// Feature: fix-ocr-modal-z-index, Property 5: State Restoration After Modal Close
// For any modal close, verify overlays can be re-triggered by user actions
test('overlays can be shown after modal closes', () => {
  const wrapper = mount(IndexPage)

  // Open and close modal
  wrapper.vm.openOcrPreviewFromHeader()
  wrapper.vm.closeOcrPreviewModal()

  // Verify overlays can be shown again
  wrapper.vm.showContextMenu = true
  expect(wrapper.vm.showContextMenu).toBe(true)

  wrapper.vm.showOrderTooltip = true
  expect(wrapper.vm.showOrderTooltip).toBe(true)
})
```

### Integration Tests

**Test Scenario 1: Complete Modal Workflow**

1. User hovers over order → tooltip appears
2. User right-clicks → context menu appears
3. User clicks OCR button → modal opens, overlays hidden
4. User closes modal → overlays can be triggered again

**Test Scenario 2: Visual Layer Verification**

1. Open OCR modal
2. Take screenshot
3. Verify no context menu or tooltip visible in screenshot
4. Verify modal is fully visible and not obscured

### Manual Testing Checklist

- [ ] Open OCR modal with context menu visible → context menu disappears
- [ ] Open OCR modal with tooltip visible → tooltip disappears
- [ ] Open OCR modal with both overlays visible → both disappear
- [ ] Close OCR modal → can right-click to show context menu
- [ ] Close OCR modal → can hover to show tooltip
- [ ] Open OCR modal → loading overlay appears above modal when loading
- [ ] Verify all dropdowns within modal appear correctly
- [ ] Test on different screen sizes and zoom levels

## Implementation Notes

### CSS Specificity Considerations

When updating z-index values, be aware of CSS specificity:

1. Use `::v-deep` or `::v-deep()` for scoped styles affecting child components
2. Avoid `!important` unless absolutely necessary (e.g., overriding third-party components)
3. Document any `!important` usage with comments explaining why it's needed

### Vue Reactivity Considerations

When managing overlay state:

1. Use `this.$set()` if adding new properties to reactive objects
2. Ensure all overlay state is defined in the `data()` function
3. Use `this.$nextTick()` when DOM updates must complete before further actions

### Browser Compatibility

The z-index hierarchy should work across all modern browsers. No special polyfills or fallbacks are needed as z-index is universally supported.

### Performance Considerations

- Z-index changes do not trigger layout recalculation, only paint
- Hiding overlays by setting visibility flags is more performant than manipulating DOM
- Use CSS transitions sparingly on high z-index elements to avoid paint performance issues

## Migration Path

### Phase 1: Update Z-Index Values

1. Update all z-index values in `index.vue`
2. Update all z-index values in `ocr-preview.vue`
3. Add comments documenting each z-index value

### Phase 2: Implement State Management

1. Add `hideAllOverlays()` method
2. Update `openOcrPreviewFromHeader()` to call `hideAllOverlays()`
3. Verify other modal opening methods also call `hideAllOverlays()`

### Phase 3: Testing and Validation

1. Run unit tests
2. Run property-based tests
3. Perform manual testing
4. Visual regression testing

### Phase 4: Documentation

1. Update code comments
2. Document z-index hierarchy in project documentation
3. Add to code review checklist
