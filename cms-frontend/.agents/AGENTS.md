# Project Rules & Guidelines

## 1. Handling LocalDateTime Strings (Timezones)
- **Problem**: The backend databases store and return un-zoned `LocalDateTime` values (e.g. `2026-06-30 06:24:39` or `2026-06-30T06:24:39.123`). When processed directly by JavaScript (`new Date(dtStr)`), they are parsed in the client browser's local timezone. However, these values are stored as UTC in the database, resulting in timezone offset discrepancies (e.g. showing a Response time that is 5.5 hours behind a Request time).
- **Rule**: Always explicitly append `Z` to un-zoned LocalDateTime strings from the database before parsing or passing them to formatting libraries (like `Intl.DateTimeFormat` or custom date helpers) to force UTC parsing. Example:
  ```javascript
  if (typeof dtStr === 'string' && !dtStr.endsWith('Z') && !dtStr.match(/[+-]\d{2}:\d{2}$/)) {
      dtStr = dtStr.trim().replace(' ', 'T') + 'Z';
  }
  ```

## 2. Event-Driven REST Synchronization
- **Problem**: Not all dashboards require full state synchronization (like keeping an active list of alerts or invoices synced over WS). Building custom websocket lists for every dashboard introduces high state complexity and potential memory/render overhead.
- **Rule**: For pages that are primarily static or read-heavy (e.g., Alerts, Billing, Site Detail), instead of duplicating list-building logic for WebSocket payloads, use an event-driven REST sync counter (`triggerRestSync`). Listen to this counter via a `useEffect` hook to trigger target REST fetches whenever major events (like transactions starting/stopping or alerts raising/resolving) occur:
  ```javascript
  const { triggerRestSync } = useGlobalWebSocket();
  useEffect(() => {
      if (triggerRestSync > 0) {
          fetchData();
      }
  }, [triggerRestSync]);
  ```


## 4. Persistent Daily Task & Decision Ledger (`PROJECT_LOG.md`)
- **Problem**: Long-running development tasks across multiple days and sessions risk losing track of explicit user preferences, branch alignment standards, and API parameter fixes—leading to merge conflicts or regression of agreed UI rules.
- **Rule**: Continuously maintain a chronological daily log in `PROJECT_LOG.md` in the workspace root. Record every user directive, UI standard (e.g., `uat-microservices` theme/padding alignment), API parameter decision, and component fix grouped by date. Consult `PROJECT_LOG.md` before resolving merge conflicts or refactoring components.

## 5. API Integration Workflow: Ask Parameters & Test Corner Cases First
- **Problem**: Directly writing API integration code without first clarifying parameter expectations, constraints, and edge cases causes runtime bugs, validation errors, and schema mismatches.
- **Rule**: Whenever asked to integrate any API endpoint:
  1. **Ask & Clarify Parameters First**: Stop and ask the user for all expected parameters (query params, body fields, date formats, site ID scoping, pagination limits).
  2. **Test Corner Cases First**: Discuss and test all corner cases with the user (e.g., `days=0` for Today, empty data fallbacks, missing optional fields, maximum payload limits) before writing code.
  3. **Implement Only After Alignment**: Write service and component code only after parameter constraints, edge cases, and response structures are fully tested and aligned with the user.


