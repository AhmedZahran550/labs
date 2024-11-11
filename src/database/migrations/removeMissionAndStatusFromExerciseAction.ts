import { MigrationInterface, QueryRunner } from 'typeorm';

export class UpdateExerciseActionTable1698796500003 implements MigrationInterface {
  name = 'UpdateExerciseActionTable1698796500003';

  public async up(queryRunner: QueryRunner): Promise<void> {
    // Step 1: Remove the foreign key constraint on "mission_id" and drop the column
    await queryRunner.query(`ALTER TABLE "exercise_action" DROP CONSTRAINT IF EXISTS "FK_ec3ff5bf57d3ea443536b536813"`);
    await queryRunner.query(`ALTER TABLE "exercise_action" DROP COLUMN "mission_id"`);

    // Step 2: Drop the "status" column
    await queryRunner.query(`ALTER TABLE "exercise_action" DROP COLUMN "status"`);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // Step 1: Re-add the "mission_id" column and its foreign key constraint
    await queryRunner.query(`ALTER TABLE "exercise_action" ADD "mission_id" uuid`);
    await queryRunner.query(`
      ALTER TABLE "exercise_action"
      ADD CONSTRAINT "FK_ec3ff5bf57d3ea443536b536813" FOREIGN KEY ("mission_id") REFERENCES "mission"("id") ON DELETE CASCADE
    `);

    // Step 2: Re-add the "status" column as an ENUM with the original values
    await queryRunner.query(`
      ALTER TABLE "exercise_action" 
      ADD "status" ENUM('start_mission', 'end_mission', 'add_action') NOT NULL
    `);
  }
}
