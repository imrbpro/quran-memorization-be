import {
  Controller,
  Get,
  Post,
  Param,
  Query,
  UploadedFile,
  UseInterceptors,
  ParseIntPipe,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { QuranService } from './quran.service';

@Controller('api/quran')
export class QuranController {
  constructor(private readonly quranService: QuranService) {}

  @Get('surahs')
  async getSurahs() {
    return this.quranService.getSurahList();
  }

  @Get('surahs/:surahNumber/verses')
  async getVerses(@Param('surahNumber', ParseIntPipe) surahNumber: number) {
    return this.quranService.getVersesBySurah(surahNumber);
  }

  @Get('audio/:surahNumber/:verseNumber')
  async getAudio(
    @Param('surahNumber', ParseIntPipe) surahNumber: number,
    @Param('verseNumber', ParseIntPipe) verseNumber: number,
    @Query('reciter') reciter?: string,
  ) {
    return this.quranService.getVerseAudio(surahNumber);
  }

//   @Post('verify')
//   @UseInterceptors(FileInterceptor('audio'))
//   async verifyRecitation(
//     @UploadedFile() file: Express.Multer.File,
//     @Query('verse_key') verseKey: string,
//   ) {
//     return this.quranService.verifyRecitation(file.buffer, verseKey);
//   }
}