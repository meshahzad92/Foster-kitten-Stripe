/**
 * File: MapperFactory.ts
 * Path: src/api/factories
 */

//// src/api/factories/MapperFactory.ts

import { patientStorageMapper } from '@/infrastructure/firebase/mappers/PatientStorageMapper';
//import { progressStorageMapper } from '@/infrastructure/firebase/mappers/ProgressStorageMapper';
import { caregiverStorageMapper } from '@/infrastructure/firebase/mappers/CaregiverStorageMapper';
import { weightStorageMapper } from '@/infrastructure/firebase/mappers/WeightStorageMapper';
import { stoolStorageMapper } from '@/infrastructure/firebase/mappers/StoolStorageMapper';
import { uriStorageMapper } from '@/infrastructure/firebase/mappers/UriStorageMapper';

import { patientUIMapper } from '@/features/patient-records/utils/PatientUIMapper';
import { progressUIMapper } from '@/features/progress/utils/common/ProgressUIMapper';
import { caregiverUIMapper } from '@/features/caregiver/utils/CaregiverUIMapper';
import { weightUIMapper } from '@/features/progress/utils/weight/WeightUIMapper';
import { stoolUIMapper } from '@/features/progress/utils/stool/StoolUIMapper';
import { uriUIMapper } from '@/features/progress/utils/uri/UriUIMapper';

/**
 * Factory for obtaining and managing mappers across the application
 * This ensures consistent access patterns and lazy loading of mappers
 */
export class MapperFactory {
  /**
   * Get the storage mapper for a specific domain
   */
  static getStorageMapper(domain: 'patient'): typeof patientStorageMapper;
  static getStorageMapper(domain: 'caregiver'): typeof caregiverStorageMapper;
  static getStorageMapper(domain: 'weight'): typeof weightStorageMapper;
  static getStorageMapper(domain: 'stool'): typeof stoolStorageMapper;
  static getStorageMapper(domain: 'uri'): typeof uriStorageMapper;
  /**
   * @deprecated Use 'weight' or 'stool' domains instead.
   * See issue PROG-001 for migration details.
   */
  //static getStorageMapper(domain: 'progress'): typeof progressStorageMapper;
  static getStorageMapper(domain: string) {
    switch (domain) {
      case 'patient':
        return patientStorageMapper;
      case 'caregiver':
        return caregiverStorageMapper;
      case 'weight':
        return weightStorageMapper;
      case 'stool':
        return stoolStorageMapper;
      case 'uri':
        return uriStorageMapper;
      case 'progress':
        console.warn('Using deprecated progress mapper. Please use weight or stool mappers instead.');
        //return progressStorageMapper;
      default:
        throw new Error(`Unknown domain: ${domain}`);
    }
  }

  /**
   * Get the UI mapper for a specific domain
   */
  static getUIMapper(domain: 'patient'): typeof patientUIMapper;
  static getUIMapper(domain: 'caregiver'): typeof caregiverUIMapper;
  static getUIMapper(domain: 'weight'): typeof weightUIMapper;
  static getUIMapper(domain: 'stool'): typeof stoolUIMapper;
  static getUIMapper(domain: 'uri'): typeof uriUIMapper;
  /**
   * @deprecated Use 'weight' or 'stool' domains instead.
   * See issue PROG-001 for migration details.
   */
  static getUIMapper(domain: 'progress'): typeof progressUIMapper;
  static getUIMapper(domain: string) {
    switch (domain) {
      case 'patient':
        return patientUIMapper;
      case 'caregiver':
        return caregiverUIMapper;
      case 'weight':
        return weightUIMapper;
      case 'stool':
        return stoolUIMapper;
      case 'uri':
        return uriUIMapper;
      case 'progress':
        console.warn('Using deprecated progress mapper. Please use weight or stool mappers instead.');
        return progressUIMapper;
      default:
        throw new Error(`Unknown domain: ${domain}`);
    }
  }
}