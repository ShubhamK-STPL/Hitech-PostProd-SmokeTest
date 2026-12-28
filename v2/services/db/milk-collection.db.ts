import { getDbPool } from './db-client';
import { expect } from '@playwright/test';

export class MilkCollectionDbService {
    // Cross-layer validation to ensure the API accurately saved to the database!
    async validateCollectionExists(farmerId: string): Promise<void> {
        const pool = getDbPool();
        const result = await pool.query('SELECT * FROM milk_collections WHERE farmer_id = $1', [farmerId]);
        expect(result.rows, 'Milk collection not found in DB').toHaveLength(1);
    }
}
