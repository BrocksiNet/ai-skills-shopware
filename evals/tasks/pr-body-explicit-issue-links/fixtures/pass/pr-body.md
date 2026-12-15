### 1. What and why?

- closes #24100
- Failed scheduled tasks do not count towards the operation error metric.

### 2. How?

- The scheduled task handler emits the error metric when a task fails.

#### Impact

- `ScheduledTaskHandler` takes an optional `Meter` as third constructor argument.

### 3. Testing

1. Run a scheduled task that throws.
2. Expected: `shopware.operation.error` with `operation=scheduled_task`. Before, no metric.

### 4. Additional notes

- Builds on the operation duration and error metrics [#24083](https://github.com/shopware/shopware/issues/24083).
- Label names follow the telemetry naming scheme [#23999](https://github.com/shopware/shopware/issues/23999).

### 5. Checklist

- [x] I have read and followed the [contribution guidelines](https://github.com/shopware/shopware/blob/trunk/CONTRIBUTING.md#pull-request-checklist)
- [x] **Only** non-obvious code is commented
- [x] Tests added, and they fail without this change
- [ ] Release notes updated, if relevant for external developers ([how to document a release](https://github.com/shopware/shopware/blob/trunk/delivery-process/documenting-a-release.md))
- [ ] Documentation and agent skills updated
