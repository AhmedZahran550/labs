import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddExperimentsToMissionTable1729151234567 implements MigrationInterface {
  name = 'AddExperimentsToMissionTable1729151234567';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE "mission"
      ADD COLUMN "experiments" text[]
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE "mission"
      DROP COLUMN "experiments"
    `);
  }
}
