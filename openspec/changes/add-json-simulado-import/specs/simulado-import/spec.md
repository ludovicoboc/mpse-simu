## ADDED Requirements
### Requirement: JSON Import for Simulados
The system SHALL provide functionality to import simulados from JSON files.

#### Scenario: Successful JSON import
- **WHEN** a user uploads a valid JSON file containing a simulado
- **THEN** the system shall validate the JSON structure
- **AND** parse the simulado data
- **AND** save the simulado to the database
- **AND** display a success message to the user

#### Scenario: Invalid JSON structure
- **WHEN** a user uploads a JSON file with invalid structure
- **THEN** the system shall reject the file
- **AND** display specific error messages indicating what is wrong with the JSON structure

#### Scenario: Malformed JSON
- **WHEN** a user uploads a file that is not valid JSON
- **THEN** the system shall reject the file
- **AND** display an error message indicating the JSON is malformed

### Requirement: JSON Validation
The system SHALL validate the structure and content of imported JSON files.

#### Scenario: Validating required fields
- **WHEN** a JSON file is uploaded
- **THEN** the system shall verify all required fields are present
- **AND** verify field types match expected types
- **AND** verify enum values are valid

#### Scenario: Validating question structure
- **WHEN** a JSON file contains questions
- **THEN** the system shall verify each question has required fields
- **AND** verify options array has at least 2 items
- **AND** verify correctAnswer is within valid range of options

### Requirement: Import Interface
The system SHALL provide a user interface for importing simulados from JSON.

#### Scenario: Accessing import functionality
- **WHEN** a user navigates to the simulados management page
- **THEN** the system shall display an import button
- **AND** clicking the button shall open the import interface

#### Scenario: Preview before import
- **WHEN** a user selects a JSON file
- **THEN** the system shall display a preview of the simulado data
- **AND** show basic information like title, subject, and question count
- **AND** require user confirmation before importing

### Requirement: JSON Format Documentation
The system SHALL provide documentation and examples of the expected JSON format.

#### Scenario: Accessing format documentation
- **WHEN** a user is viewing the import interface
- **THEN** the system shall display a link to format documentation
- **AND** provide an example JSON file for download
- **AND** list all required and optional fields with descriptions
