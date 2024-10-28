import { MigrationInterface, QueryRunner } from 'typeorm';

export class CompleteEntityMigration1729149937547 implements MigrationInterface {
  name = 'CompleteEntityMigration1729149937547';

  public async up(queryRunner: QueryRunner): Promise<void> {
    // Create 'mission_action' table
    await queryRunner.query(`
      CREATE TABLE "mission_action" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "code" character varying NOT NULL,
        "description" character varying NOT NULL,
        "mission_id" character varying,
        CONSTRAINT "PK_5248288614a761db8c7bd16c2d7" PRIMARY KEY ("id"),
        CONSTRAINT "UQ_54ae310c3a61432ec4290dcdc83" UNIQUE ("code")
      )
    `);

    // Add foreign key constraint from 'mission_action' to 'mission'
    await queryRunner.query(`
      ALTER TABLE "mission_action"
      ADD CONSTRAINT "FK_39aa76109ee70f736d1236bede3"
      FOREIGN KEY ("mission_id") REFERENCES "mission"("id")
      ON DELETE CASCADE
    `);

    // Create 'action_skill' table
    await queryRunner.query(`
      CREATE TABLE "action_skill" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "weight" float NOT NULL DEFAULT 1,
        "missionAction_id" uuid,
        "skill_id" character varying,
        CONSTRAINT "PK_eb1059cbd1f6d3ebd63f767a8c8" PRIMARY KEY ("id")
      )
    `);

    // Add foreign key constraints to 'action_skill'
    await queryRunner.query(`
      ALTER TABLE "action_skill"
      ADD CONSTRAINT "FK_ae84a5b9de4cbd2281f6b5d47a0"
      FOREIGN KEY ("missionAction_id") REFERENCES "mission_action"("id")
      ON DELETE CASCADE
    `);

    await queryRunner.query(`
      ALTER TABLE "action_skill"
      ADD CONSTRAINT "FK_1824fd430e02b489a83d3b355da"
      FOREIGN KEY ("skill_id") REFERENCES "skill"("id")
      ON DELETE CASCADE
    `);

    // Create 'exercise_action' table with BaseIDEntity fields
    await queryRunner.query(`
      CREATE TABLE "exercise_action" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "created_by" character varying NOT NULL,
        "created_at" TIMESTAMP NOT NULL DEFAULT now(),
        "updated_at" TIMESTAMP DEFAULT now(),
        "deleted_at" TIMESTAMP,
        "status" character varying NOT NULL,
        "exercise_id" character varying,
        "missionAction_id" uuid,
        "mission_id" character varying,
        CONSTRAINT "PK_d9246d23715fed09e7f999a914c" PRIMARY KEY ("id")
      )
    `);

    // Add foreign key constraints to 'exercise_action'
    await queryRunner.query(`
      ALTER TABLE "exercise_action"
      ADD CONSTRAINT "FK_55f01ada1c1254d1da06f6e8a15"
      FOREIGN KEY ("exercise_id") REFERENCES "exercise"("id")
      ON DELETE CASCADE
    `);

    await queryRunner.query(`
      ALTER TABLE "exercise_action"
      ADD CONSTRAINT "FK_0b44a5ce6fe36081e57f9184036"
      FOREIGN KEY ("missionAction_id") REFERENCES "mission_action"("id")
      ON DELETE CASCADE
    `);

    await queryRunner.query(`
      ALTER TABLE "exercise_action"
      ADD CONSTRAINT "FK_ec3ff5bf57d3ea443536b536813"
      FOREIGN KEY ("mission_id") REFERENCES "mission"("id")
      ON DELETE CASCADE
    `);

    // Create 'course_skill' table with BaseIDEntity fields
    await queryRunner.query(`
      CREATE TABLE "course_skill" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "created_by" character varying NOT NULL,
        "created_at" TIMESTAMP NOT NULL DEFAULT now(),
        "updated_at" TIMESTAMP DEFAULT now(),
        "deleted_at" TIMESTAMP,
        "course_id" character varying,
        "skill_id" character varying,
        CONSTRAINT "PK_7ba289f3a9c0d9c2303de381f2d" PRIMARY KEY ("id")
      )
    `);

    // Add foreign key constraints to 'course_skill'
    await queryRunner.query(`
      ALTER TABLE "course_skill"
      ADD CONSTRAINT "FK_fc716ec22d754eadaf1b01d044c"
      FOREIGN KEY ("course_id") REFERENCES "course"("id")
      ON DELETE CASCADE
    `);

    await queryRunner.query(`
      ALTER TABLE "course_skill"
      ADD CONSTRAINT "FK_22dc1cfd6fe00a3353f7a52c3bc"
      FOREIGN KEY ("skill_id") REFERENCES "skill"("id")
      ON DELETE CASCADE
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // Drop foreign key constraints first
    await queryRunner.query(`ALTER TABLE "course_skill" DROP CONSTRAINT "FK_22dc1cfd6fe00a3353f7a52c3bc"`);
    await queryRunner.query(`ALTER TABLE "course_skill" DROP CONSTRAINT "FK_fc716ec22d754eadaf1b01d044c"`);
    await queryRunner.query(`ALTER TABLE "exercise_action" DROP CONSTRAINT "FK_ec3ff5bf57d3ea443536b536813"`);
    await queryRunner.query(`ALTER TABLE "exercise_action" DROP CONSTRAINT "FK_0b44a5ce6fe36081e57f9184036"`);
    await queryRunner.query(`ALTER TABLE "exercise_action" DROP CONSTRAINT "FK_55f01ada1c1254d1da06f6e8a15"`);
    await queryRunner.query(`ALTER TABLE "action_skill" DROP CONSTRAINT "FK_1824fd430e02b489a83d3b355da"`);
    await queryRunner.query(`ALTER TABLE "action_skill" DROP CONSTRAINT "FK_ae84a5b9de4cbd2281f6b5d47a0"`);
    await queryRunner.query(`ALTER TABLE "mission_action" DROP CONSTRAINT "FK_39aa76109ee70f736d1236bede3"`);

    // Drop all tables
    await queryRunner.query(`DROP TABLE "course_skill"`);
    await queryRunner.query(`DROP TABLE "exercise_action"`);
    await queryRunner.query(`DROP TABLE "action_skill"`);
    await queryRunner.query(`DROP TABLE "mission_action"`);
  }
}
