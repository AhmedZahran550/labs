import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddCompositeIndexToActionSkill1698796423874 implements MigrationInterface {
  name = 'AddCompositeIndexToActionSkill1698796423874';

  public async up(queryRunner: QueryRunner): Promise<void> {
    // Add unique composite index to action_skill table for missionAction_id and skill_id
    await queryRunner.query(`
      CREATE UNIQUE INDEX "action_skill_key_idx" 
      ON "action_skill" ("missionAction_id", "skill_id");
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // Drop the unique composite index on action_skill table
    await queryRunner.query(`
      DROP INDEX "action_skill_key_idx";
    `);
  }
}
