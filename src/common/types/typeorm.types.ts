import { FindOptionsWhere, FindOneOptions as TOOptions } from "typeorm";

export type FindOneOptions<T> = TOOptions<T> & {
    findOrFail?: boolean;
    where?: FindOptionsWhere<T>;
};