import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export type Time = bigint;
export interface Profile {
    bio: string;
    name: string;
}
export interface Trip {
    destination: string;
    origin: string;
    travelMode: string;
    timestampNanos: Time;
    distanceInKm: number;
}
export interface backendInterface {
    addTrip(origin: string, destination: string, distanceInKm: number, travelMode: string): Promise<void>;
    clearTripHistory(): Promise<void>;
    getProfile(): Promise<Profile>;
    getTripHistory(): Promise<Array<Trip>>;
    updateProfile(name: string, bio: string): Promise<void>;
}
