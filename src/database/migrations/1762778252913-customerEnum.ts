import { MigrationInterface, QueryRunner } from "typeorm";

export class CustomerEnum1762778252913 implements MigrationInterface {
    name = 'CustomerEnum1762778252913'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "session" DROP CONSTRAINT "FK_30e98e8746699fb9af235410aff"`);
        await queryRunner.query(`ALTER TABLE "action_skill" DROP CONSTRAINT "FK_1824fd430e02b489a83d3b355da"`);
        await queryRunner.query(`ALTER TABLE "course_lab_questions" DROP CONSTRAINT "FK_4e702094a367b22b0c2e6b12239"`);
        await queryRunner.query(`ALTER TABLE "course_lab_questions" DROP CONSTRAINT "FK_ed3dd98b389db30462ebe89b6f3"`);
        await queryRunner.query(`ALTER TYPE "public"."customer_type_enum" RENAME TO "customer_type_enum_old"`);
        await queryRunner.query(`CREATE TYPE "public"."customer_type_enum" AS ENUM('UNIVERSITY', 'SCHOOL', 'GOVERNMENT', 'TEACHER', 'STUDENT', 'OTHER', 'demo')`);
        await queryRunner.query(`ALTER TABLE "customer" ALTER COLUMN "type" TYPE "public"."customer_type_enum" USING "type"::"text"::"public"."customer_type_enum"`);
        await queryRunner.query(`DROP TYPE "public"."customer_type_enum_old"`);
        await queryRunner.query(`ALTER TABLE "mission_action" DROP CONSTRAINT "FK_39aa76109ee70f736d1236bede3"`);
        await queryRunner.query(`ALTER TABLE "mission_action" ALTER COLUMN "mission_id" SET NOT NULL`);
        await queryRunner.query(`ALTER TABLE "exercise_action" DROP CONSTRAINT "FK_55f01ada1c1254d1da06f6e8a15"`);
        await queryRunner.query(`DROP INDEX "public"."exercise_action_key_idx"`);
        await queryRunner.query(`ALTER TABLE "exercise_action" ALTER COLUMN "exercise_id" SET NOT NULL`);
        await queryRunner.query(`ALTER TABLE "action_skill" DROP CONSTRAINT "FK_ae84a5b9de4cbd2281f6b5d47a0"`);
        await queryRunner.query(`DROP INDEX "public"."action_skill_key_idx"`);
        await queryRunner.query(`ALTER TABLE "action_skill" ALTER COLUMN "missionAction_id" SET NOT NULL`);
        await queryRunner.query(`ALTER TABLE "action_skill" ALTER COLUMN "skill_id" SET NOT NULL`);
        await queryRunner.query(`CREATE INDEX " EXERCISE_STUDENT_COURSE_COURSE_LAB_CREATED_AT_IDX" ON "exercise" ("courseLab_id", "studentCourse_id", "created_at") `);
        await queryRunner.query(`CREATE UNIQUE INDEX "exercise_action_key_idx" ON "exercise_action" ("exercise_id", "missionAction_id") `);
        await queryRunner.query(`CREATE UNIQUE INDEX "action_skill_key_idx" ON "action_skill" ("missionAction_id", "skill_id") `);
        await queryRunner.query(`ALTER TABLE "session" ADD CONSTRAINT "FK_30e98e8746699fb9af235410aff" FOREIGN KEY ("user_id") REFERENCES "user"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "mission_action" ADD CONSTRAINT "FK_39aa76109ee70f736d1236bede3" FOREIGN KEY ("mission_id") REFERENCES "mission"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "exercise_action" ADD CONSTRAINT "FK_55f01ada1c1254d1da06f6e8a15" FOREIGN KEY ("exercise_id") REFERENCES "exercise"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "action_skill" ADD CONSTRAINT "FK_ae84a5b9de4cbd2281f6b5d47a0" FOREIGN KEY ("missionAction_id") REFERENCES "mission_action"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "action_skill" ADD CONSTRAINT "FK_1824fd430e02b489a83d3b355da" FOREIGN KEY ("skill_id") REFERENCES "skill"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "course_lab_questions" ADD CONSTRAINT "FK_ed3dd98b389db30462ebe89b6f3" FOREIGN KEY ("questionsId") REFERENCES "questions"("id") ON DELETE CASCADE ON UPDATE CASCADE`);
        await queryRunner.query(`ALTER TABLE "course_lab_questions" ADD CONSTRAINT "FK_4e702094a367b22b0c2e6b12239" FOREIGN KEY ("courseLabId") REFERENCES "course_lab"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "course_lab_questions" DROP CONSTRAINT "FK_4e702094a367b22b0c2e6b12239"`);
        await queryRunner.query(`ALTER TABLE "course_lab_questions" DROP CONSTRAINT "FK_ed3dd98b389db30462ebe89b6f3"`);
        await queryRunner.query(`ALTER TABLE "action_skill" DROP CONSTRAINT "FK_1824fd430e02b489a83d3b355da"`);
        await queryRunner.query(`ALTER TABLE "action_skill" DROP CONSTRAINT "FK_ae84a5b9de4cbd2281f6b5d47a0"`);
        await queryRunner.query(`ALTER TABLE "exercise_action" DROP CONSTRAINT "FK_55f01ada1c1254d1da06f6e8a15"`);
        await queryRunner.query(`ALTER TABLE "mission_action" DROP CONSTRAINT "FK_39aa76109ee70f736d1236bede3"`);
        await queryRunner.query(`ALTER TABLE "session" DROP CONSTRAINT "FK_30e98e8746699fb9af235410aff"`);
        await queryRunner.query(`DROP INDEX "public"."action_skill_key_idx"`);
        await queryRunner.query(`DROP INDEX "public"."exercise_action_key_idx"`);
        await queryRunner.query(`DROP INDEX "public"." EXERCISE_STUDENT_COURSE_COURSE_LAB_CREATED_AT_IDX"`);
        await queryRunner.query(`ALTER TABLE "action_skill" ALTER COLUMN "skill_id" DROP NOT NULL`);
        await queryRunner.query(`ALTER TABLE "action_skill" ALTER COLUMN "missionAction_id" DROP NOT NULL`);
        await queryRunner.query(`CREATE UNIQUE INDEX "action_skill_key_idx" ON "action_skill" ("missionAction_id", "skill_id") `);
        await queryRunner.query(`ALTER TABLE "action_skill" ADD CONSTRAINT "FK_ae84a5b9de4cbd2281f6b5d47a0" FOREIGN KEY ("missionAction_id") REFERENCES "mission_action"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "exercise_action" ALTER COLUMN "exercise_id" DROP NOT NULL`);
        await queryRunner.query(`CREATE UNIQUE INDEX "exercise_action_key_idx" ON "exercise_action" ("exercise_id", "missionAction_id") `);
        await queryRunner.query(`ALTER TABLE "exercise_action" ADD CONSTRAINT "FK_55f01ada1c1254d1da06f6e8a15" FOREIGN KEY ("exercise_id") REFERENCES "exercise"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "mission_action" ALTER COLUMN "mission_id" DROP NOT NULL`);
        await queryRunner.query(`ALTER TABLE "mission_action" ADD CONSTRAINT "FK_39aa76109ee70f736d1236bede3" FOREIGN KEY ("mission_id") REFERENCES "mission"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`CREATE TYPE "public"."customer_type_enum_old" AS ENUM('demo')`);
        await queryRunner.query(`ALTER TABLE "customer" ALTER COLUMN "type" TYPE "public"."customer_type_enum_old" USING "type"::"text"::"public"."customer_type_enum_old"`);
        await queryRunner.query(`DROP TYPE "public"."customer_type_enum"`);
        await queryRunner.query(`ALTER TYPE "public"."customer_type_enum_old" RENAME TO "customer_type_enum"`);
        await queryRunner.query(`ALTER TABLE "course_lab_questions" ADD CONSTRAINT "FK_ed3dd98b389db30462ebe89b6f3" FOREIGN KEY ("questionsId") REFERENCES "questions"("id") ON DELETE CASCADE ON UPDATE CASCADE`);
        await queryRunner.query(`ALTER TABLE "course_lab_questions" ADD CONSTRAINT "FK_4e702094a367b22b0c2e6b12239" FOREIGN KEY ("courseLabId") REFERENCES "course_lab"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "action_skill" ADD CONSTRAINT "FK_1824fd430e02b489a83d3b355da" FOREIGN KEY ("skill_id") REFERENCES "skill"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "session" ADD CONSTRAINT "FK_30e98e8746699fb9af235410aff" FOREIGN KEY ("user_id") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
    }

}
