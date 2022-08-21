export class ApiUtil {
  static filterFields<T>(resource: any, fields: string) {
    const fieldsArray = fields.split(',');
    const data: any = {};
    if (fieldsArray) {
      fieldsArray.forEach((element) => {
        data[element] = resource[element];
      });
    }
    return data as Partial<T>;
  }
}
