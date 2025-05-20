import { MigrationInterface, QueryRunner } from "typeorm";

export class As1747744991463 implements MigrationInterface {
    name = 'As1747744991463'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "course_lab_questions" DROP CONSTRAINT "FK_4e702094a367b22b0c2e6b12239"`);
        await queryRunner.query(`ALTER TABLE "course_lab_questions" DROP CONSTRAINT "FK_ed3dd98b389db30462ebe89b6f3"`);
        await queryRunner.query(`CREATE INDEX "CLASS_CUSTOMER_IDX" ON "class" ("customer_id") `);
        await queryRunner.query(`CREATE INDEX "MESSAGE_TICKET_IDX" ON "tickets_message" ("ticket_id") `);
        await queryRunner.query(`CREATE INDEX "MESSAGE_USER_IDX" ON "tickets_message" ("user_id") `);
        await queryRunner.query(`CREATE INDEX "TICKET_USER_IDX" ON "tickets" ("user_id") `);
        await queryRunner.query(`CREATE INDEX "TICKET_COURSE_IDX" ON "tickets" ("course_id") `);
        await queryRunner.query(`CREATE INDEX "Course_SKILL_COURSE_IDX" ON "course_skill" ("course_id") `);
        await queryRunner.query(`CREATE INDEX "Course_SKILL_SKILL_IDX" ON "course_skill" ("skill_id") `);
        await queryRunner.query(`CREATE INDEX "COURSE_CLASS_IDX" ON "course" ("classId") `);
        await queryRunner.query(`CREATE INDEX "QUESTION_LAB_IDX" ON "questions" ("lab_id") `);
        await queryRunner.query(`CREATE INDEX "QUESTION_CUSTOMER_IDX" ON "questions" ("customer_id") `);
        await queryRunner.query(`CREATE INDEX "STEPS_LAB_IDX" ON "steps" ("lab_id") `);
        await queryRunner.query(`CREATE INDEX "SURVEY_USER_IDX" ON "survey" ("user_id") `);
        await queryRunner.query(`CREATE INDEX "SURVEY_EXPERIMENT_IDX" ON "survey" ("lab_id") `);
        await queryRunner.query(`CREATE INDEX "FEEDBACK_EXPERIMENT_IDX" ON "feedback" ("lab_id") `);
        await queryRunner.query(`CREATE INDEX "FEEDBACK_USER_IDX" ON "feedback" ("user_id") `);
        await queryRunner.query(`CREATE INDEX "KIT_ACTIVATION_USER_KIT_IDX" ON "kit_activations" ("user_id", "kit_id") `);
        await queryRunner.query(`CREATE INDEX "KIT_CUSTOMER_IDX" ON "kit" ("customer_id") `);
        await queryRunner.query(`CREATE INDEX "NOTIFICATION_USER_IDX" ON "notification" ("user_id") `);
        await queryRunner.query(`CREATE INDEX "LOG_USER_IDX" ON "log" ("user_id") `);
        await queryRunner.query(`CREATE INDEX "SESSION_USER_IDX" ON "session" ("user_id") `);
        await queryRunner.query(`CREATE INDEX "USER_CUSTOMER_IDX" ON "user" ("customer_id") `);
        await queryRunner.query(`CREATE INDEX "student_course_user_class_idx" ON "student_course" ("user_class_id") `);
        await queryRunner.query(`CREATE INDEX "MISSION_ACTION_MISSION_IDX" ON "mission_action" ("mission_id") `);
        await queryRunner.query(`ALTER TABLE "course_lab_questions" ADD CONSTRAINT "FK_ed3dd98b389db30462ebe89b6f3" FOREIGN KEY ("questionsId") REFERENCES "questions"("id") ON DELETE CASCADE ON UPDATE CASCADE`);
        await queryRunner.query(`ALTER TABLE "course_lab_questions" ADD CONSTRAINT "FK_4e702094a367b22b0c2e6b12239" FOREIGN KEY ("courseLabId") REFERENCES "course_lab"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "course_lab_questions" DROP CONSTRAINT "FK_4e702094a367b22b0c2e6b12239"`);
        await queryRunner.query(`ALTER TABLE "course_lab_questions" DROP CONSTRAINT "FK_ed3dd98b389db30462ebe89b6f3"`);
        await queryRunner.query(`DROP INDEX "public"."MISSION_ACTION_MISSION_IDX"`);
        await queryRunner.query(`DROP INDEX "public"."student_course_user_class_idx"`);
        await queryRunner.query(`DROP INDEX "public"."USER_CUSTOMER_IDX"`);
        await queryRunner.query(`DROP INDEX "public"."SESSION_USER_IDX"`);
        await queryRunner.query(`DROP INDEX "public"."LOG_USER_IDX"`);
        await queryRunner.query(`DROP INDEX "public"."NOTIFICATION_USER_IDX"`);
        await queryRunner.query(`DROP INDEX "public"."KIT_CUSTOMER_IDX"`);
        await queryRunner.query(`DROP INDEX "public"."KIT_ACTIVATION_USER_KIT_IDX"`);
        await queryRunner.query(`DROP INDEX "public"."FEEDBACK_USER_IDX"`);
        await queryRunner.query(`DROP INDEX "public"."FEEDBACK_EXPERIMENT_IDX"`);
        await queryRunner.query(`DROP INDEX "public"."SURVEY_EXPERIMENT_IDX"`);
        await queryRunner.query(`DROP INDEX "public"."SURVEY_USER_IDX"`);
        await queryRunner.query(`DROP INDEX "public"."STEPS_LAB_IDX"`);
        await queryRunner.query(`DROP INDEX "public"."QUESTION_CUSTOMER_IDX"`);
        await queryRunner.query(`DROP INDEX "public"."QUESTION_LAB_IDX"`);
        await queryRunner.query(`DROP INDEX "public"."COURSE_CLASS_IDX"`);
        await queryRunner.query(`DROP INDEX "public"."Course_SKILL_SKILL_IDX"`);
        await queryRunner.query(`DROP INDEX "public"."Course_SKILL_COURSE_IDX"`);
        await queryRunner.query(`DROP INDEX "public"."TICKET_COURSE_IDX"`);
        await queryRunner.query(`DROP INDEX "public"."TICKET_USER_IDX"`);
        await queryRunner.query(`DROP INDEX "public"."MESSAGE_USER_IDX"`);
        await queryRunner.query(`DROP INDEX "public"."MESSAGE_TICKET_IDX"`);
        await queryRunner.query(`DROP INDEX "public"."CLASS_CUSTOMER_IDX"`);
        await queryRunner.query(`ALTER TABLE "course_lab_questions" ADD CONSTRAINT "FK_ed3dd98b389db30462ebe89b6f3" FOREIGN KEY ("questionsId") REFERENCES "questions"("id") ON DELETE CASCADE ON UPDATE CASCADE`);
        await queryRunner.query(`ALTER TABLE "course_lab_questions" ADD CONSTRAINT "FK_4e702094a367b22b0c2e6b12239" FOREIGN KEY ("courseLabId") REFERENCES "course_lab"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
    }

}
