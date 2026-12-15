# sw-review-learnings — should trigger

- Review this Shopware plugin for common mistakes before I submit it.
- Is this plugin headless / API-aware, or will reviewers flag it?
- What would a Shopware reviewer say about this DAL query?
- Are there recurring pitfalls I'm hitting in this extension?
- Harden this change against the usual review feedback.
- My subscriber falls back to running the export synchronously when the message dispatch fails. Any review findings?
- My docblock explains what the earlier version of this PR did. Would a Shopware reviewer flag that?
- Review my readiness check: it picks the first category a customer can see with searchIds. Anything a Shopware reviewer would flag?
- My plugin's indexer now runs an UPDATE on every batch to reset a cached column. Would a Shopware reviewer flag it?
