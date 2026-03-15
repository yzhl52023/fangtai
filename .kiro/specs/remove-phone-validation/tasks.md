# Implementation Plan

- [x] 1. Update new-order.vue page



  - Change label from "手机号" to "联系号码"
  - Remove red asterisk (\*) and "required" class from label
  - Remove phone validation logic in submitOrder() method (empty check and regex validation)
  - _Requirements: 1.1, 2.1, 2.3, 3.1, 3.2_



- [ ] 2. Update edit-order.vue page

  - Change label from "手机号" to "联系号码"
  - Remove red asterisk (\*) and "required" class from label


  - Remove phone validation logic in updateOrder() method (empty check and regex validation)
  - _Requirements: 1.2, 2.2, 2.4, 3.3, 3.4_



- [ ] 3. Update op-order.vue page

  - Change label from "手机号" or "手机号码" to "联系号码"
  - _Requirements: 1.3_



- [ ] 4. Update fangtai-manage cloud function

  - Remove any phone_no field validation logic if present
  - Ensure phone_no field accepts empty values and any format
  - _Requirements: 4.1, 4.2, 4.3_

- [ ] 5. Test the changes
  - Test creating new order with empty contact number
  - Test creating new order with non-standard contact number format
  - Test editing existing order with empty contact number
  - Test viewing order details displays "联系号码" label
  - _Requirements: All_
