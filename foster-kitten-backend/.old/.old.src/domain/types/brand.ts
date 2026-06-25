/**
 * File: brand.ts
 * Path: src/domain/types
 */

// src/domain/types/brand.ts

export type Brand<K, T> = K & { readonly __brand: T };