import { MigrationInterface, QueryRunner } from "typeorm";

export class As1749028608785 implements MigrationInterface {
    name = 'As1749028608785'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "course_lab_questions" DROP CONSTRAINT "FK_4e702094a367b22b0c2e6b12239"`);
        await queryRunner.query(`ALTER TABLE "course_lab_questions" DROP CONSTRAINT "FK_ed3dd98b389db30462ebe89b6f3"`);
        await queryRunner.query(`ALTER TABLE "mission" ADD "isActive" boolean DEFAULT true`);
        await queryRunner.query(`ALTER TABLE "course_lab_questions" ADD CONSTRAINT "FK_ed3dd98b389db30462ebe89b6f3" FOREIGN KEY ("questionsId") REFERENCES "questions"("id") ON DELETE CASCADE ON UPDATE CASCADE`);
        await queryRunner.query(`ALTER TABLE "course_lab_questions" ADD CONSTRAINT "FK_4e702094a367b22b0c2e6b12239" FOREIGN KEY ("courseLabId") REFERENCES "course_lab"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "course_lab_questions" DROP CONSTRAINT "FK_4e702094a367b22b0c2e6b12239"`);
        await queryRunner.query(`ALTER TABLE "course_lab_questions" DROP CONSTRAINT "FK_ed3dd98b389db30462ebe89b6f3"`);
        await queryRunner.query(`ALTER TABLE "mission" DROP COLUMN "isActive"`);
        await queryRunner.query(`ALTER TABLE "course_lab_questions" ADD CONSTRAINT "FK_ed3dd98b389db30462ebe89b6f3" FOREIGN KEY ("questionsId") REFERENCES "questions"("id") ON DELETE CASCADE ON UPDATE CASCADE`);
        await queryRunner.query(`ALTER TABLE "course_lab_questions" ADD CONSTRAINT "FK_4e702094a367b22b0c2e6b12239" FOREIGN KEY ("courseLabId") REFERENCES "course_lab"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
    }

}
