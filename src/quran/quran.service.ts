import { Injectable, HttpException, HttpStatus } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { HttpService } from '@nestjs/axios';
import { first, firstValueFrom } from 'rxjs';

@Injectable()
export class QuranService {
    private accessToken: string;
    private tokenExpiry: number;

    constructor(
        private configService: ConfigService,
        private httpService: HttpService 
    ){
    }

     async getAccessToken(): Promise<string>{
        if(this.accessToken && Date.now() < this.tokenExpiry){
            return this.accessToken;
        }
        const clientId = this.configService.get('QURAN_CLIENT_ID');
        const clientSecret = this.configService.get('QURAN_CLIENT_SECRET');
        const auth = Buffer.from(`${clientId}:${clientSecret}`).toString('base64');
        const requestBody = 'grant_type=client_credentials&scope=content';
        console.log(`ClientId: ${clientId} , Client Secret: ${clientSecret} , authbuffer ${auth}`)
        try{
            const response = await firstValueFrom(
                this.httpService.post(
                    `${this.configService.get('QURAN_OAUTH_ENDPOINT')}/oauth2/token`,
                    requestBody, 
                    {
                        headers: {
                            'Authorization': `Basic ${auth}`, 
                            'Content-Type': 'application/x-www-form-urlencoded'
                        }
                    },
                )
            );
            this.accessToken = response.data.access_token;
            this.tokenExpiry = Date.now() + (response.data.expires_in - 300) * 1000;
            console.log(this.accessToken)
            return this.accessToken;
        }catch(error){
            console.log(error)
            if (error.response) {
                console.error('Quran API Token Error Status:', error.response.status);
                console.error('Quran API Token Error Data:', error.response.data);
            } else {
                console.error('Token Request Network Error:', error.message);
            }
            
            throw new HttpException(
                'Failed to Authenticate with quran foundation API',
                HttpStatus.UNAUTHORIZED
            );
        }
    }


    async getSurahList(){
        const token = await this.getAccessToken();
        try{
            const response = await firstValueFrom(
                this.httpService.get(
                    `${this.configService.get('QURAN_API_BASE')}/chapters`,
                    {
                        headers: {
                        'x-auth-token': token, 
                        'x-client-id': this.configService.get('QURAN_CLIENT_ID'),
                        }
                    }
                ),
            );
            return response.data;
        }
        catch(error){
            console.log(error);
            throw new HttpException(
                'Failed to fetch surah list',
                HttpStatus.INTERNAL_SERVER_ERROR
            );
        }
    }

    async getVersesBySurah(surahNumber: number){
        const token = await this.getAccessToken();
        try{
            const response = await firstValueFrom(
                this.httpService.get(
                    `${this.configService.get('QURAN_API_BASE')}/verses/by_chapter/${surahNumber}`
                    ,
                    {
                        headers: {
                        'x-auth-token': token, 
                        'x-client-id': this.configService.get('QURAN_CLIENT_ID'),
                        }
                    }
                )
            );
            return response.data;
        }catch(error){
            throw new HttpException(
                'Failed to fetch surah from surah number',
                HttpStatus.INTERNAL_SERVER_ERROR
            )
        }
    }


  async getVerseAudio(surahNumber: number) {
    const token = await this.getAccessToken();

    try {
      const response = await firstValueFrom(
        this.httpService.get(
          `${this.configService.get('QURAN_API_BASE')}/recitations/1/by_chapter/${surahNumber}}`,
          {
                        headers: {
                        'x-auth-token': token, 
                        'x-client-id': this.configService.get('QURAN_CLIENT_ID'),
                        }
          },
        ),
      );

      return response.data;
    } catch (error) {
      throw new HttpException(
        'Failed to fetch verse audio',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  async verifyRecitation(audioData: Buffer, expectedVerseKey: string) {
  }
}
