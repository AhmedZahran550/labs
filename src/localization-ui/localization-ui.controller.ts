import { Controller, Get, Post, Body, Patch, Param, Delete } from '@nestjs/common';
import { LocalizationUiService } from './localization-ui.service';
import { CreateLocalizationUiDto } from './dto/create-localization-ui.dto';
import { UpdateLocalizationUiDto } from './dto/update-localization-ui.dto';



@Controller('localization')
export class LocalizationUiController {
  constructor(private readonly localizationUiService: LocalizationUiService) {}

  @Get()
  findAll() {
    return this.localizationUiService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.localizationUiService.findOne(id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() updateLocalizationUiDto: UpdateLocalizationUiDto) {
    return this.localizationUiService.update(id, updateLocalizationUiDto);
  }

}
