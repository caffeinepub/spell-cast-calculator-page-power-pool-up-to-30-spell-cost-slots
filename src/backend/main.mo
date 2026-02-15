import Map "mo:core/Map";
import Principal "mo:core/Principal";
import Text "mo:core/Text";
import Iter "mo:core/Iter";
import Runtime "mo:core/Runtime";
import Migration "migration";
import MixinAuthorization "authorization/MixinAuthorization";
import AccessControl "authorization/access-control";

(with migration = Migration.run)
actor {
  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  public type SpellSlot = {
    name : Text;
    cost : Text;
  };

  public type SpellConfiguration = {
    powerPool : Nat;
    spellSlots : [SpellSlot];
  };

  // If an entry in the store is missing that is a bug in the frontend
  // When setting a new config assert that the slot costs are valid
  let spellConfigs = Map.empty<Principal, Map.Map<Text, SpellConfiguration>>();

  func getUserConfigStoreInternal(user : Principal) : Map.Map<Text, SpellConfiguration> {
    switch (spellConfigs.get(user)) {
      case (?store) { store };
      case (null) {
        let newStore = Map.empty<Text, SpellConfiguration>();
        spellConfigs.add(user, newStore);
        newStore;
      };
    };
  };

  func ensureValidConfig(config : SpellConfiguration) {
    // Ensure there are 30 spell slots in the config
    let slots = config.spellSlots;
    if (slots.size() != 30) {
      Runtime.trap("Invalid number of spells in spell configuration");
    };
  };

  public shared ({ caller }) func setCallerConfig(name : Text, config : SpellConfiguration) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can set configurations");
    };

    ensureValidConfig(config);
    let store = getUserConfigStoreInternal(caller);
    store.add(name, config);
  };

  public query ({ caller }) func getAllCallerConfigs() : async [(Text, SpellConfiguration)] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can read configurations");
    };
    getUserConfigStoreInternal(caller).toArray();
  };

  public shared ({ caller }) func deleteCallerConfig(name : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can delete configurations");
    };
    let store = getUserConfigStoreInternal(caller);
    store.remove(name);
  };
};
