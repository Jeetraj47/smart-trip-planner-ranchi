import List "mo:core/List";
import Time "mo:core/Time";
import Order "mo:core/Order";
import Array "mo:core/Array";
import Text "mo:core/Text";
import Float "mo:core/Float";
import Int "mo:core/Int";

actor {
  type Trip = {
    origin : Text;
    destination : Text;
    distanceInKm : Float;
    travelMode : Text;
    timestampNanos : Time.Time;
  };

  module Trip {
    public func compareByTimestamp(trip1 : Trip, trip2 : Trip) : Order.Order {
      Int.compare(trip2.timestampNanos, trip1.timestampNanos);
    };
  };

  type Profile = {
    name : Text;
    bio : Text;
  };

  let tripHistory = List.empty<Trip>();
  var userProfile : Profile = {
    name = "Trip Planner User";
    bio = "This profile can be set at any time.";
  };

  public shared ({ caller }) func addTrip(origin : Text, destination : Text, distanceInKm : Float, travelMode : Text) : async () {
    let newTrip : Trip = {
      origin;
      destination;
      distanceInKm;
      travelMode;
      timestampNanos = Time.now();
    };
    tripHistory.add(newTrip);
  };

  public query ({ caller }) func getTripHistory() : async [Trip] {
    tripHistory.toArray().sort(Trip.compareByTimestamp);
  };

  public shared ({ caller }) func clearTripHistory() : async () {
    tripHistory.clear();
  };

  public shared ({ caller }) func updateProfile(name : Text, bio : Text) : async () {
    userProfile := { name; bio };
  };

  public query ({ caller }) func getProfile() : async Profile {
    userProfile;
  };
};
