import { MigrationInterface, QueryRunner } from "typeorm";

export class Idexes1747303870247 implements MigrationInterface {
    name = 'Idexes1747303870247'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "course_lab_questions" DROP CONSTRAINT "FK_4e702094a367b22b0c2e6b12239"`);
        await queryRunner.query(`ALTER TABLE "course_lab_questions" DROP CONSTRAINT "FK_ed3dd98b389db30462ebe89b6f3"`);
        await queryRunner.query(`CREATE INDEX " EXERCISE_STUDENT_COURSE_COURSE_LAB_IDX" ON "exercise" ("courseLab_id", "studentCourse_id") `);
        await queryRunner.query(`ALTER TABLE "course_lab_questions" ADD CONSTRAINT "FK_ed3dd98b389db30462ebe89b6f3" FOREIGN KEY ("questionsId") REFERENCES "questions"("id") ON DELETE CASCADE ON UPDATE CASCADE`);
        await queryRunner.query(`ALTER TABLE "course_lab_questions" ADD CONSTRAINT "FK_4e702094a367b22b0c2e6b12239" FOREIGN KEY ("courseLabId") REFERENCES "course_lab"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "course_lab_questions" DROP CONSTRAINT "FK_4e702094a367b22b0c2e6b12239"`);
        await queryRunner.query(`ALTER TABLE "course_lab_questions" DROP CONSTRAINT "FK_ed3dd98b389db30462ebe89b6f3"`);
        await queryRunner.query(`DROP INDEX "public"." EXERCISE_STUDENT_COURSE_COURSE_LAB_IDX"`);
        await queryRunner.query(`ALTER TABLE "course_lab_questions" ADD CONSTRAINT "FK_ed3dd98b389db30462ebe89b6f3" FOREIGN KEY ("questionsId") REFERENCES "questions"("id") ON DELETE CASCADE ON UPDATE CASCADE`);
        await queryRunner.query(`ALTER TABLE "course_lab_questions" ADD CONSTRAINT "FK_4e702094a367b22b0c2e6b12239" FOREIGN KEY ("courseLabId") REFERENCES "course_lab"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
    }

}
