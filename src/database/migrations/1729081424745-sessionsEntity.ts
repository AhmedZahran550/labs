import { MigrationInterface, QueryRunner, Table, TableForeignKey } from "typeorm";

export class SessionsEntity1729081424745 implements MigrationInterface {

    public async up(queryRunner: QueryRunner): Promise<void> {
        // Create 'session' table
        await queryRunner.createTable(
          new Table({
            name: 'session',
            columns: [
              {
                name: 'id',
                type: 'varchar', // Assuming id is a UUID, update this to 'varchar' if necessary
                isPrimary: true,
              },
              {
                name: 'created_by',
                type: 'varchar',
              },
              {
                name: 'created_at',
                type: 'timestamp',
                default: 'now()',
              },
              {
                name: 'updated_at',
                type: 'timestamp',
                default: 'now()',
    
              },
              {
                name: 'deleted_at',
                type: 'timestamp',
                isNullable: true,
              },
              {
                name: 'sign_in_ip',
                type: 'varchar',
              },
              {
                name: 'user_agent',
                type: 'varchar',
              },
              {
                name: 'user_id',
                type: 'varchar',
                isNullable: true, // Update if the user relation is mandatory
              },
            ],
          }),
          false
        );
    
        // Create foreign key relationship between session.user_id and user.id
        await queryRunner.createForeignKey(
          'session',
          new TableForeignKey({
            columnNames: ['user_id'],
            referencedColumnNames: ['id'],
            referencedTableName: 'user', // Assuming your User entity is mapped to a table named 'user'
            onDelete: 'CASCADE', // If a user is deleted, their sessions will also be deleted
          })
        );
      }
    
      public async down(queryRunner: QueryRunner): Promise<void> {
        // Drop foreign key first
        await queryRunner.dropForeignKey('session', 'FK_session_user');
    
        // Drop 'session' table
        await queryRunner.dropTable('session');
      }
}
