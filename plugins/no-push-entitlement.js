const { withEntitlementsPlist } = require('expo/config-plugins');

// expo-notifications adds the push entitlement, which a free Apple ID cannot sign.
// The app only uses local notifications, so it is removed.
module.exports = (config) =>
  withEntitlementsPlist(config, (mod) => {
    delete mod.modResults['aps-environment'];
    return mod;
  });
