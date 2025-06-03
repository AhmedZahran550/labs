import { MigrationInterface, QueryRunner } from "typeorm";

export class As1748856893515 implements MigrationInterface {
    name = 'As1748856893515'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "course_lab_questions" DROP CONSTRAINT "FK_4e702094a367b22b0c2e6b12239"`);
        await queryRunner.query(`ALTER TABLE "course_lab_questions" DROP CONSTRAINT "FK_ed3dd98b389db30462ebe89b6f3"`);
        await queryRunner.query(`ALTER TABLE "mission_action" ADD "content" character varying`);
        await queryRunner.query(`ALTER TABLE "course_lab_questions" ADD CONSTRAINT "FK_ed3dd98b389db30462ebe89b6f3" FOREIGN KEY ("questionsId") REFERENCES "questions"("id") ON DELETE CASCADE ON UPDATE CASCADE`);
        await queryRunner.query(`ALTER TABLE "course_lab_questions" ADD CONSTRAINT "FK_4e702094a367b22b0c2e6b12239" FOREIGN KEY ("courseLabId") REFERENCES "course_lab"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "course_lab_questions" DROP CONSTRAINT "FK_4e702094a367b22b0c2e6b12239"`);
        await queryRunner.query(`ALTER TABLE "course_lab_questions" DROP CONSTRAINT "FK_ed3dd98b389db30462ebe89b6f3"`);
        await queryRunner.query(`ALTER TABLE "mission_action" DROP COLUMN "content"`);
        await queryRunner.query(`ALTER TABLE "course_lab_questions" ADD CONSTRAINT "FK_ed3dd98b389db30462ebe89b6f3" FOREIGN KEY ("questionsId") REFERENCES "questions"("id") ON DELETE CASCADE ON UPDATE CASCADE`);
        await queryRunner.query(`ALTER TABLE "course_lab_questions" ADD CONSTRAINT "FK_4e702094a367b22b0c2e6b12239" FOREIGN KEY ("courseLabId") REFERENCES "course_lab"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
    }

}
