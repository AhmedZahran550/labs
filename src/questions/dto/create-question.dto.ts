import { Type } from 'class-transformer';
import { IsArray, IsObject, IsString, ValidateNested } from 'class-validator';
import { CreateCustomerDto } from 'src/customers/dto/create-customer.dto';
import { Experiment, PostAnswer, Localize } from 'src/experiments/entities/experiment.entity';

export class CreateQuestionDto {
  
  @IsString()
  phase: string;

  @IsString()
  type: string;

  @IsObject()
  @ValidateNested()
  @Type(() => Localize)
  question: Localize;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => PostAnswer)
  answers: PostAnswer[];

  @IsString()
  expId:string

  customer?: CreateCustomerDto;

  lab?: Experiment;
}
