import { Global, Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { User } from 'src/database/entities/user.entity';
import { BigQueryService } from './big-query.service';
import { Customer } from 'src/database/entities/customer.entity';
import { Course } from './entities/course.entity';
import { Lab } from './entities/lab.entity';
import { Class } from './entities/class.entity';
import { CourseLab } from './entities/courseLab.entity';
import { Ticket } from './entities/tickets.entity';
import { Steps } from './entities/steps.entity';
import { Message } from './entities/ticketMessage.entity';
import { Question } from './entities/questions.entity';
import { Surveys } from './entities/surveys.entity';
import { Feedback } from './entities/feedback.entity';
import { Kit } from './entities/kit.entity';
import { Notification } from './entities/notification.entity';
import { KitActivation } from './entities/kit_activations.entity';
import { Component } from './entities/component.entity';
import { Content } from './entities/content.entity';
import { QueryEntity } from './entities/query.entity';
import { Client } from 'src/database/entities/clients.entity';
import { StudentCourse } from './entities/studentCourse.entity';
import { Exercise } from './entities/exercise.entity';
import { Log } from './entities/log.entity';
import { Session } from './entities/sessions.entity';
import { Subscription } from './entities/subscription.entity';

@Global()
@Module({
  imports: [
    TypeOrmModule.forRootAsync({
      useFactory: (configService: ConfigService) => {
        console.log(configService.get('database'));
        return {
          ...configService.get('database'),
        };
      },
      inject: [ConfigService],
    }),
    TypeOrmModule.forFeature([
      User,
      Customer,
      CourseLab,
      Course,
      Lab,
      Class,
      Ticket,
      Steps,
      Exercise,
      Message,
      Question,
      Surveys,
      Feedback,
      Kit,
      Notification,
      KitActivation,
      Component,
      Content,
      Client,
      QueryEntity,
      StudentCourse,
      Log,
      Session,
      Subscription,
    ]),
  ],
  providers: [BigQueryService],
  exports: [TypeOrmModule],
})
export class DatabaseModule {}
