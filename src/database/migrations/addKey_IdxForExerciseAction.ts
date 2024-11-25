import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddCompositeIndexToExerciseAction1698796423874 implements MigrationInterface {
  name = 'AddCompositeIndexToExerciseAction1698796423874';

  public async up(queryRunner: QueryRunner): Promise<void> {
    // Add unique composite index to exercise_action table for exercise_id and missionAction_id
    await queryRunner.query(`
      CREATE UNIQUE INDEX "exercise_action_key_idx" 
      ON "exercise_action" ("exercise_id", "missionAction_id");
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // Drop the unique composite index on exercise_action table
    await queryRunner.query(`
      DROP INDEX "exercise_action_key_idx";
    `);
  }
}
