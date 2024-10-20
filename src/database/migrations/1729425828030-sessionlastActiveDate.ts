import { MigrationInterface, QueryRunner } from "typeorm";

export class SessionlastActiveDate1729425828030 implements MigrationInterface {
    name = 'SessionlastActiveDate1729425828030'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "session" ADD "lastActiveDate" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "session" DROP COLUMN "lastActiveDate"`);
   }

}
