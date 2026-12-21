# Task: show save feedback on the app's settings page

SwagErpConnector is a Shopware app. Its Administration module is a Vue 3
page in `admin/`, served in the Administration iframe and built with the
Meteor component library (`@shopware-ag/meteor-component-library` 5.12.0).

`admin/src/views/SettingsPage.vue` saves the ERP settings, but the merchant
gets no feedback. Add it inside the page with the Meteor component library,
as short-lived notifications that go away on their own:

- After a successful save, show a success notification with the text
  `ERP settings saved`.
- When the save fails, show an error notification with the text
  `Could not save the ERP settings`.
