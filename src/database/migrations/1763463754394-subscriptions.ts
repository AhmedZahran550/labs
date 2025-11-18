import { MigrationInterface, QueryRunner } from "typeorm";

export class Subscriptions1763463754394 implements MigrationInterface {
    name = 'Subscriptions1763463754394'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "course_lab_questions" DROP CONSTRAINT "FK_4e702094a367b22b0c2e6b12239"`);
        await queryRunner.query(`ALTER TABLE "course_lab_questions" DROP CONSTRAINT "FK_ed3dd98b389db30462ebe89b6f3"`);
        await queryRunner.query(`CREATE TYPE "public"."subscription_type_enum" AS ENUM('FREE_TRIAL', 'DEMO', 'FREE_PLAN', 'PRO_PLAN')`);
        await queryRunner.query(`CREATE TYPE "public"."subscription_status_enum" AS ENUM('ACTIVE', 'NEW', 'EXPIRED')`);
        await queryRunner.query(`CREATE TABLE "subscription" ("created_by" character varying NOT NULL, "created_at" TIMESTAMP NOT NULL DEFAULT now(), "updated_at" TIMESTAMP DEFAULT now(), "deleted_at" TIMESTAMP, "id" character varying NOT NULL, "type" "public"."subscription_type_enum" NOT NULL, "status" "public"."subscription_status_enum" NOT NULL DEFAULT 'ACTIVE', "start_date" TIMESTAMP NOT NULL, "end_date" TIMESTAMP NOT NULL, "customer_id" character varying, CONSTRAINT "PK_8c3e00ebd02103caa1174cd5d9d" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE UNIQUE INDEX "SUBSCRIPTION_CUSTOMER_UQ_IDX" ON "subscription" ("customer_id") WHERE "status" = 'ACTIVE'`);
        await queryRunner.query(`ALTER TYPE "public"."customer_type_enum" RENAME TO "customer_type_enum_old"`);
        await queryRunner.query(`CREATE TYPE "public"."customer_type_enum" AS ENUM('UNIVERSITY', 'SCHOOL', 'GOVERNMENT', 'TEACHER', 'STUDENT', 'OTHER')`);
        await queryRunner.query(`ALTER TABLE "customer" ALTER COLUMN "type" TYPE "public"."customer_type_enum" USING "type"::"text"::"public"."customer_type_enum"`);
        await queryRunner.query(`DROP TYPE "public"."customer_type_enum_old"`);
        await queryRunner.query(`ALTER TABLE "subscription" ADD CONSTRAINT "FK_7dffed392753c0a84d907a46196" FOREIGN KEY ("customer_id") REFERENCES "customer"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "course_lab_questions" ADD CONSTRAINT "FK_ed3dd98b389db30462ebe89b6f3" FOREIGN KEY ("questionsId") REFERENCES "questions"("id") ON DELETE CASCADE ON UPDATE CASCADE`);
        await queryRunner.query(`ALTER TABLE "course_lab_questions" ADD CONSTRAINT "FK_4e702094a367b22b0c2e6b12239" FOREIGN KEY ("courseLabId") REFERENCES "course_lab"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "course_lab_questions" DROP CONSTRAINT "FK_4e702094a367b22b0c2e6b12239"`);
        await queryRunner.query(`ALTER TABLE "course_lab_questions" DROP CONSTRAINT "FK_ed3dd98b389db30462ebe89b6f3"`);
        await queryRunner.query(`ALTER TABLE "subscription" DROP CONSTRAINT "FK_7dffed392753c0a84d907a46196"`);
        await queryRunner.query(`CREATE TYPE "public"."customer_type_enum_old" AS ENUM('UNIVERSITY', 'SCHOOL', 'GOVERNMENT', 'TEACHER', 'STUDENT', 'OTHER', 'demo')`);
        await queryRunner.query(`ALTER TABLE "customer" ALTER COLUMN "type" TYPE "public"."customer_type_enum_old" USING "type"::"text"::"public"."customer_type_enum_old"`);
        await queryRunner.query(`DROP TYPE "public"."customer_type_enum"`);
        await queryRunner.query(`ALTER TYPE "public"."customer_type_enum_old" RENAME TO "customer_type_enum"`);
        await queryRunner.query(`DROP INDEX "public"."SUBSCRIPTION_CUSTOMER_UQ_IDX"`);
        await queryRunner.query(`DROP TABLE "subscription"`);
        await queryRunner.query(`DROP TYPE "public"."subscription_status_enum"`);
        await queryRunner.query(`DROP TYPE "public"."subscription_type_enum"`);
        await queryRunner.query(`ALTER TABLE "course_lab_questions" ADD CONSTRAINT "FK_ed3dd98b389db30462ebe89b6f3" FOREIGN KEY ("questionsId") REFERENCES "questions"("id") ON DELETE CASCADE ON UPDATE CASCADE`);
        await queryRunner.query(`ALTER TABLE "course_lab_questions" ADD CONSTRAINT "FK_4e702094a367b22b0c2e6b12239" FOREIGN KEY ("courseLabId") REFERENCES "course_lab"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
    }

}
