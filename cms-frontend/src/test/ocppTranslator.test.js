import { describe, it, expect } from 'vitest';
import { translateMeasurand, translateContext } from '../utils/ocppTranslator';

describe('ocppTranslator', () => {
    describe('translateMeasurand', () => {
        it('should return null for null, undefined, or empty string', () => {
            expect(translateMeasurand(null)).toBeNull();
            expect(translateMeasurand(undefined)).toBeNull();
            expect(translateMeasurand('')).toBeNull();
        });

        it('should translate known measurands correctly', () => {
            expect(translateMeasurand('Energy.Active.Import.Register')).toBe('Total Energy Delivered (Wh)');
            expect(translateMeasurand('Power.Active.Import')).toBe('Live Charging Speed (Power)');
            expect(translateMeasurand('Current.Import')).toBe('Amperage Draw (Current)');
            expect(translateMeasurand('Voltage')).toBe('Grid Voltage');
            expect(translateMeasurand('SoC')).toBe('Battery Percentage (SoC)');
            expect(translateMeasurand('Temperature')).toBe('Connector Temperature');
            expect(translateMeasurand('Energy.Active.Export.Register')).toBe('Energy Exported to Grid');
            expect(translateMeasurand('Power.Offered')).toBe('Max Power Offered by Hardware');
            expect(translateMeasurand('Power.Derived')).toBe('Calculated Power Estimate');
        });

        it('should return the original string if the measurand is unknown', () => {
            expect(translateMeasurand('Unknown.Measurand')).toBe('Unknown.Measurand');
            expect(translateMeasurand('CustomMeasurand')).toBe('CustomMeasurand');
        });
    });

    describe('translateContext', () => {
        it('should return null for null, undefined, or empty string', () => {
            expect(translateContext(null)).toBeNull();
            expect(translateContext(undefined)).toBeNull();
            expect(translateContext('')).toBeNull();
        });

        it('should translate known contexts correctly', () => {
            expect(translateContext('Sample.Periodic')).toBe('Routine Heartbeat');
            expect(translateContext('Transaction.Begin')).toBe('Session Started');
            expect(translateContext('Transaction.End')).toBe('Session Stopped');
            expect(translateContext('Trigger')).toBe('Manual Trigger');
            expect(translateContext('Sample.Clock')).toBe('Clock Sync');
        });

        it('should return the original string if the context is unknown', () => {
            expect(translateContext('Unknown.Context')).toBe('Unknown.Context');
            expect(translateContext('CustomContext')).toBe('CustomContext');
        });
    });
});
