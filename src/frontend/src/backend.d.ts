import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface SpellConfiguration {
    spellSlots: Array<SpellSlot>;
    powerPool: bigint;
}
export interface SpellSlot {
    cost: string;
    name: string;
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    deleteCallerConfig(name: string): Promise<void>;
    getAllCallerConfigs(): Promise<Array<[string, SpellConfiguration]>>;
    getCallerUserRole(): Promise<UserRole>;
    isCallerAdmin(): Promise<boolean>;
    setCallerConfig(name: string, config: SpellConfiguration): Promise<void>;
}
