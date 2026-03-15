# Implementation Plan: Fix TTLock Picker Selection

## Overview

This implementation plan focuses on fixing the non-interactive picker components in the TTLock password management page through CSS modifications. The fix is straightforward and involves updating styles to ensure proper user interaction.

## Tasks

- [ ] 1. Update picker component CSS styles

  - Modify the `.form-row .picker` CSS class to add interactivity properties
  - Add `cursor: pointer` to indicate clickability
  - Ensure proper `background` and `z-index` for stacking context
  - Update `.picker-value` to allow click events to pass through
  - _Requirements: 1.1, 2.1, 2.3, 3.1_

- [ ] 2. Test picker functionality in Random Password Dialog

  - Verify password type picker opens on click
  - Test selection of each option (单次密码, 永久密码, 限期密码)
  - Verify form updates correctly after selection
  - Verify conditional display of end date field
  - _Requirements: 1.1, 1.2, 1.3_

- [ ] 3. Test picker functionality in Custom Password Dialog

  - Verify password type picker opens on click
  - Test selection of each password type option
  - Verify add method picker opens on click
  - Test selection of each add method option
  - Verify form updates correctly after selections
  - _Requirements: 2.1, 2.2, 2.3, 2.4_

- [ ] 4. Test picker functionality in Edit Password Dialog

  - Verify change method picker opens on click
  - Test selection of each change method option
  - Verify form updates correctly after selection
  - Verify date field behavior for different password types
  - _Requirements: 3.1, 3.2, 3.3_

- [ ] 5. Regression testing for existing functionality

  - Test password list loading and display
  - Test random password generation end-to-end
  - Test custom password creation end-to-end
  - Test password editing end-to-end
  - Test password deletion (single and batch)
  - Verify all date/time pickers still work correctly
  - _Requirements: 4.1, 4.2, 4.3, 4.4_

- [ ] 6. Cross-platform verification
  - Test on H5 (web browser)
  - Test on mobile platform if applicable
  - Verify consistent behavior across platforms
  - _Requirements: 1.1, 2.1, 2.3, 3.1_

## Notes

- This is a CSS-only fix; no JavaScript logic changes required
- All event handlers are already properly configured
- Focus testing on user interaction and visual feedback
- Ensure the fix doesn't break existing styling or layout
- The fix should work consistently across all three dialog types
