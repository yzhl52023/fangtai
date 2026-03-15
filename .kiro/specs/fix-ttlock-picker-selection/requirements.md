# Requirements Document

## Introduction

This specification addresses a critical usability bug in the TTLock password management page (tt_lock_pwd_list.vue) where picker/combobox components are non-functional, preventing users from selecting options in multiple dialogs.

## Glossary

- **TTLock_Password_Page**: The password management interface for TTLock smart locks (tt_lock_pwd_list.vue)
- **Picker_Component**: A uni-app selector component used for dropdown selections
- **Random_Password_Dialog**: Modal dialog for generating random passwords
- **Custom_Password_Dialog**: Modal dialog for adding custom passwords
- **Edit_Password_Dialog**: Modal dialog for modifying existing passwords

## Requirements

### Requirement 1: Fix Random Password Dialog Picker

**User Story:** As a hotel operator, I want to select password types in the random password dialog, so that I can generate the appropriate type of password for guests.

#### Acceptance Criteria

1. WHEN a user clicks on the password type picker in the random password dialog, THE TTLock_Password_Page SHALL display selectable options (单次密码, 永久密码, 限期密码)
2. WHEN a user selects a password type option, THE TTLock_Password_Page SHALL update the form with the selected type
3. WHEN the password type changes to non-限期 types, THE TTLock_Password_Page SHALL disable or hide the end date field appropriately

### Requirement 2: Fix Custom Password Dialog Pickers

**User Story:** As a hotel operator, I want to select password type and add method in the custom password dialog, so that I can configure custom passwords according to my needs.

#### Acceptance Criteria

1. WHEN a user clicks on the password type picker in the custom password dialog, THE TTLock_Password_Page SHALL display selectable options (永久密码, 限期密码)
2. WHEN a user selects a password type, THE TTLock_Password_Page SHALL update the form with the selected type
3. WHEN a user clicks on the add method picker, THE TTLock_Password_Page SHALL display selectable options (蓝牙添加, 网关/WiFi 添加, NB-IoT 添加)
4. WHEN a user selects an add method, THE TTLock_Password_Page SHALL update the form with the selected method

### Requirement 3: Fix Edit Password Dialog Picker

**User Story:** As a hotel operator, I want to select the change method in the edit password dialog, so that I can specify how the password modification should be applied.

#### Acceptance Criteria

1. WHEN a user clicks on the change method picker in the edit password dialog, THE TTLock_Password_Page SHALL display selectable options (蓝牙修改, 网关/WiFi 修改, NB-IoT 修改)
2. WHEN a user selects a change method, THE TTLock_Password_Page SHALL update the form with the selected method
3. WHEN editing a 限期密码, THE TTLock_Password_Page SHALL allow modification of start and end dates
4. WHEN editing non-限期 passwords, THE TTLock_Password_Page SHALL disable date modification with appropriate user feedback

### Requirement 4: Maintain Existing Functionality

**User Story:** As a hotel operator, I want all other password management features to continue working, so that the bug fix doesn't break existing functionality.

#### Acceptance Criteria

1. WHEN the picker fix is applied, THE TTLock_Password_Page SHALL maintain all existing password list display functionality
2. WHEN the picker fix is applied, THE TTLock_Password_Page SHALL maintain all existing password CRUD operations (create, read, update, delete)
3. WHEN the picker fix is applied, THE TTLock_Password_Page SHALL maintain all existing date/time picker functionality
4. WHEN the picker fix is applied, THE TTLock_Password_Page SHALL maintain all existing validation logic
