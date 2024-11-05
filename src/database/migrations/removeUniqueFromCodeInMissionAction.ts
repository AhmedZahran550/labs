import { MigrationInterface, QueryRunner } from 'typeorm';

export class RemoveUniqueCodeFromMissionAction1698796500001 implements MigrationInterface {
  name = 'RemoveUniqueCodeFromMissionAction1698796500001';

  public async up(queryRunner: QueryRunner): Promise<void> {
    // Remove the unique constraint from 'code' in 'mission_action'
    await queryRunner.query(`ALTER TABLE "mission_action" DROP CONSTRAINT IF EXISTS "UQ_54ae310c3a61432ec4290dcdc83"`);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // Re-add the unique constraint to 'code' in 'mission_action'
    await queryRunner.query(
      `ALTER TABLE "mission_action" ADD CONSTRAINT "UQ_54ae310c3a61432ec4290dcdc83" UNIQUE ("code")`,
    );
  }
}
