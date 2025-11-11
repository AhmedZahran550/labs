import { MigrationInterface, QueryRunner } from "typeorm";

export class Subscription1762870010105 implements MigrationInterface {
    name = 'Subscription1762870010105'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "course_lab_questions" DROP CONSTRAINT "FK_4e702094a367b22b0c2e6b12239"`);
        await queryRunner.query(`ALTER TABLE "course_lab_questions" DROP CONSTRAINT "FK_ed3dd98b389db30462ebe89b6f3"`);
        await queryRunner.query(`CREATE TYPE "public"."subscription_type_enum" AS ENUM('free_trail', 'demo', 'freePlan', 'pro-plan')`);
        await queryRunner.query(`CREATE TYPE "public"."subscription_status_enum" AS ENUM('active', 'expired')`);
        await queryRunner.query(`CREATE TABLE "subscription" ("created_by" character varying NOT NULL, "created_at" TIMESTAMP NOT NULL DEFAULT now(), "updated_at" TIMESTAMP DEFAULT now(), "deleted_at" TIMESTAMP, "id" character varying NOT NULL, "type" "public"."subscription_type_enum" NOT NULL, "status" "public"."subscription_status_enum" NOT NULL DEFAULT 'active', "start_date" TIMESTAMP NOT NULL, "end_date" TIMESTAMP NOT NULL, "customerId" character varying, CONSTRAINT "PK_8c3e00ebd02103caa1174cd5d9d" PRIMARY KEY ("id"))`);
        await queryRunner.query(`ALTER TYPE "public"."customer_type_enum" RENAME TO "customer_type_enum_old"`);
        await queryRunner.query(`CREATE TYPE "public"."customer_type_enum" AS ENUM('UNIVERSITY', 'SCHOOL', 'GOVERNMENT', 'TEACHER', 'STUDENT', 'OTHER')`);
        await queryRunner.query(`ALTER TABLE "customer" ALTER COLUMN "type" TYPE "public"."customer_type_enum" USING "type"::"text"::"public"."customer_type_enum"`);
        await queryRunner.query(`DROP TYPE "public"."customer_type_enum_old"`);
        await queryRunner.query(`ALTER TABLE "subscription" ADD CONSTRAINT "FK_e4543f99d629cf2c04fe9332e30" FOREIGN KEY ("customerId") REFERENCES "customer"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "course_lab_questions" ADD CONSTRAINT "FK_ed3dd98b389db30462ebe89b6f3" FOREIGN KEY ("questionsId") REFERENCES "questions"("id") ON DELETE CASCADE ON UPDATE CASCADE`);
        await queryRunner.query(`ALTER TABLE "course_lab_questions" ADD CONSTRAINT "FK_4e702094a367b22b0c2e6b12239" FOREIGN KEY ("courseLabId") REFERENCES "course_lab"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "course_lab_questions" DROP CONSTRAINT "FK_4e702094a367b22b0c2e6b12239"`);
        await queryRunner.query(`ALTER TABLE "course_lab_questions" DROP CONSTRAINT "FK_ed3dd98b389db30462ebe89b6f3"`);
        await queryRunner.query(`ALTER TABLE "subscription" DROP CONSTRAINT "FK_e4543f99d629cf2c04fe9332e30"`);
        await queryRunner.query(`CREATE TYPE "public"."customer_type_enum_old" AS ENUM('UNIVERSITY', 'SCHOOL', 'GOVERNMENT', 'TEACHER', 'STUDENT', 'OTHER', 'demo')`);
        await queryRunner.query(`ALTER TABLE "customer" ALTER COLUMN "type" TYPE "public"."customer_type_enum_old" USING "type"::"text"::"public"."customer_type_enum_old"`);
        await queryRunner.query(`DROP TYPE "public"."customer_type_enum"`);
        await queryRunner.query(`ALTER TYPE "public"."customer_type_enum_old" RENAME TO "customer_type_enum"`);
        await queryRunner.query(`DROP TABLE "subscription"`);
        await queryRunner.query(`DROP TYPE "public"."subscription_status_enum"`);
        await queryRunner.query(`DROP TYPE "public"."subscription_type_enum"`);
        await queryRunner.query(`ALTER TABLE "course_lab_questions" ADD CONSTRAINT "FK_ed3dd98b389db30462ebe89b6f3" FOREIGN KEY ("questionsId") REFERENCES "questions"("id") ON DELETE CASCADE ON UPDATE CASCADE`);
        await queryRunner.query(`ALTER TABLE "course_lab_questions" ADD CONSTRAINT "FK_4e702094a367b22b0c2e6b12239" FOREIGN KEY ("courseLabId") REFERENCES "course_lab"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
    }

}
